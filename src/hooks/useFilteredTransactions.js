import { useMemo } from 'react';
import { computeMetrics, computeFunnelData, computeFlowBreakdown, computeAuthRateByFlow, computeIssuerStats, computeDailyTrend, computeAmountDistribution, computeDeclineReasons } from '../utils/dataHelpers';

export function useFilteredTransactions(transactions, filters) {
  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      const ts = new Date(t.timestamp);

      if (filters.startDate && ts < new Date(filters.startDate + 'T00:00:00Z')) return false;
      if (filters.endDate && ts > new Date(filters.endDate + 'T23:59:59Z')) return false;

      if (t.amount < filters.amountMin || t.amount > filters.amountMax) return false;

      if (filters.issuers.length > 0 && !filters.issuers.includes(t.issuer_name)) return false;

      if (filters.cardBrand !== 'Both' && t.card_brand !== filters.cardBrand) return false;

      if (filters.status !== 'All' && t.final_status !== filters.status.toLowerCase()) return false;

      if (filters.flow !== 'All') {
        const flowMap = { Frictionless: 'frictionless', Challenge: 'challenge', 'No 3DS': 'none' };
        if (t.three_ds_flow !== flowMap[filters.flow]) return false;
      }

      return true;
    });
  }, [transactions, filters]);

  const metrics = useMemo(() => computeMetrics(filteredTransactions), [filteredTransactions]);
  const funnelData = useMemo(() => computeFunnelData(filteredTransactions), [filteredTransactions]);
  const flowBreakdown = useMemo(() => computeFlowBreakdown(filteredTransactions), [filteredTransactions]);
  const authRateByFlow = useMemo(() => computeAuthRateByFlow(filteredTransactions), [filteredTransactions]);
  const issuerStats = useMemo(() => computeIssuerStats(filteredTransactions), [filteredTransactions]);
  const dailyTrend = useMemo(() => computeDailyTrend(filteredTransactions), [filteredTransactions]);
  const amountDistribution = useMemo(() => computeAmountDistribution(filteredTransactions), [filteredTransactions]);
  const declineReasons = useMemo(() => computeDeclineReasons(filteredTransactions), [filteredTransactions]);

  return { filteredTransactions, metrics, funnelData, flowBreakdown, authRateByFlow, issuerStats, dailyTrend, amountDistribution, declineReasons };
}
