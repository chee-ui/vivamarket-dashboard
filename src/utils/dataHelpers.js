// Aggregation helpers for dashboard metrics
import { format } from 'date-fns';

export function computeMetrics(transactions) {
  const total = transactions.length;
  if (total === 0) return { total: 0, authRate: 0, frictionlessPct: 0, challengePct: 0, nonePct: 0 };

  const approved = transactions.filter(t => t.final_status === 'approved').length;
  const frictionless = transactions.filter(t => t.three_ds_flow === 'frictionless').length;
  const challenge = transactions.filter(t => t.three_ds_flow === 'challenge').length;
  const none = transactions.filter(t => t.three_ds_flow === 'none').length;

  return {
    total,
    authRate: approved / total,
    frictionlessPct: frictionless / total,
    challengePct: challenge / total,
    nonePct: none / total,
  };
}

export function computeFunnelData(transactions) {
  const total = transactions.length;
  const threeDsAttempted = transactions.filter(t => t.three_ds_flow !== 'none').length;
  const authenticated = transactions.filter(
    t => t.three_ds_result === 'authenticated' || (t.three_ds_flow === 'none' && t.final_status === 'approved')
  ).length;
  const approved = transactions.filter(t => t.final_status === 'approved').length;

  return [
    { label: 'Total Initiated', count: total, pct: 1 },
    { label: '3DS Attempted', count: threeDsAttempted, pct: total > 0 ? threeDsAttempted / total : 0 },
    { label: 'Authenticated', count: authenticated, pct: threeDsAttempted > 0 ? authenticated / threeDsAttempted : 0 },
    { label: 'Approved', count: approved, pct: authenticated > 0 ? approved / authenticated : 0 },
  ];
}

export function computeFlowBreakdown(transactions) {
  const total = transactions.length;
  if (total === 0) return [];

  const counts = { frictionless: 0, challenge: 0, none: 0 };
  for (const t of transactions) counts[t.three_ds_flow]++;

  return [
    { name: 'Frictionless', value: counts.frictionless, color: '#3b82f6' },
    { name: 'Challenge', value: counts.challenge, color: '#f59e0b' },
    { name: 'No 3DS', value: counts.none, color: '#6b7280' },
  ];
}

export function computeAuthRateByFlow(transactions) {
  const flows = ['frictionless', 'challenge', 'none'];
  return flows.map(flow => {
    const subset = transactions.filter(t => t.three_ds_flow === flow);
    const approved = subset.filter(t => t.final_status === 'approved').length;
    return {
      flow: flow === 'none' ? 'No 3DS' : flow.charAt(0).toUpperCase() + flow.slice(1),
      authRate: subset.length > 0 ? Math.round((approved / subset.length) * 100) : 0,
      count: subset.length,
    };
  });
}

export function computeIssuerStats(transactions) {
  const issuerMap = {};
  for (const t of transactions) {
    if (!issuerMap[t.issuer_name]) {
      issuerMap[t.issuer_name] = { name: t.issuer_name, total: 0, challenged: 0, approved: 0, totalAmount: 0 };
    }
    const s = issuerMap[t.issuer_name];
    s.total++;
    if (t.three_ds_flow === 'challenge') s.challenged++;
    if (t.final_status === 'approved') s.approved++;
    s.totalAmount += t.amount;
  }

  return Object.values(issuerMap)
    .map(s => ({
      ...s,
      challengeRate: s.total > 0 ? Math.round((s.challenged / s.total) * 100) : 0,
      authRate: s.total > 0 ? Math.round((s.approved / s.total) * 100) : 0,
      avgAmount: s.total > 0 ? Math.round(s.totalAmount / s.total) : 0,
    }))
    .sort((a, b) => b.total - a.total);
}

export function computeDailyTrend(transactions) {
  const dayMap = {};
  for (const t of transactions) {
    const day = format(new Date(t.timestamp), 'MMM d');
    if (!dayMap[day]) dayMap[day] = { day, total: 0, challenged: 0, approved: 0, _ts: new Date(t.timestamp) };
    dayMap[day].total++;
    if (t.three_ds_flow === 'challenge') dayMap[day].challenged++;
    if (t.final_status === 'approved') dayMap[day].approved++;
  }
  return Object.values(dayMap)
    .sort((a, b) => a._ts - b._ts)
    .map(d => ({
      day: d.day,
      challengeRate: d.total > 0 ? Math.round((d.challenged / d.total) * 100) : 0,
      authRate: d.total > 0 ? Math.round((d.approved / d.total) * 100) : 0,
      total: d.total,
    }));
}

const AMOUNT_BUCKETS = [
  { label: 'R$0–50', min: 0, max: 50 },
  { label: 'R$50–150', min: 50, max: 150 },
  { label: 'R$150–300', min: 150, max: 300 },
  { label: 'R$300–600', min: 300, max: 600 },
  { label: 'R$600–1200', min: 600, max: 1200 },
  { label: 'R$1200+', min: 1200, max: Infinity },
];

export function computeAmountDistribution(transactions) {
  return AMOUNT_BUCKETS.map(({ label, min, max }) => {
    const subset = transactions.filter(t => t.amount >= min && t.amount < max);
    const challenged = subset.filter(t => t.three_ds_flow === 'challenge').length;
    const frictionless = subset.filter(t => t.three_ds_flow === 'frictionless').length;
    const none = subset.filter(t => t.three_ds_flow === 'none').length;
    return {
      label,
      total: subset.length,
      frictionless,
      challenge: challenged,
      none,
      challengeRate: subset.length > 0 ? Math.round((challenged / subset.length) * 100) : 0,
    };
  });
}

const REASON_LABELS = {
  insufficient_funds: 'Insufficient Funds',
  suspected_fraud: 'Suspected Fraud',
  '3ds_authentication_failed': '3DS Failed',
  card_expired: 'Card Expired',
  issuer_declined: 'Issuer Declined',
};

export function computeDeclineReasons(transactions) {
  const declined = transactions.filter(t => t.final_status === 'declined' && t.decline_reason);
  const byReason = {};
  for (const t of declined) {
    const r = t.decline_reason;
    if (!byReason[r]) byReason[r] = { reason: REASON_LABELS[r] || r, frictionless: 0, challenge: 0, none: 0, total: 0 };
    byReason[r][t.three_ds_flow]++;
    byReason[r].total++;
  }
  return Object.values(byReason).sort((a, b) => b.total - a.total);
}
