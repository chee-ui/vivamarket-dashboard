// One-time data generation script
// Run: node generate-data.js
import { writeFileSync } from 'fs';

const issuers = [
  { bin: '491234', name: 'Banco do Brasil', brand: 'Visa', challengeRate: 0.38, authRate: { frictionless: 0.94, challenge: 0.74, none: 0.55 } },
  { bin: '543210', name: 'Itaú Unibanco', brand: 'Mastercard', challengeRate: 0.72, authRate: { frictionless: 0.93, challenge: 0.68, none: 0.50 } },
  { bin: '411111', name: 'Bradesco', brand: 'Visa', challengeRate: 0.25, authRate: { frictionless: 0.95, challenge: 0.76, none: 0.58 } },
  { bin: '516220', name: 'Nubank', brand: 'Mastercard', challengeRate: 0.18, authRate: { frictionless: 0.97, challenge: 0.80, none: 0.65 } },
  { bin: '458640', name: 'Santander BR', brand: 'Visa', challengeRate: 0.45, authRate: { frictionless: 0.92, challenge: 0.70, none: 0.52 } },
  { bin: '531413', name: 'Caixa Econômica', brand: 'Mastercard', challengeRate: 0.68, authRate: { frictionless: 0.91, challenge: 0.66, none: 0.48 } },
  { bin: '401288', name: 'C6 Bank', brand: 'Visa', challengeRate: 0.20, authRate: { frictionless: 0.96, challenge: 0.78, none: 0.62 } },
  { bin: '524231', name: 'BTG Pactual', brand: 'Mastercard', challengeRate: 0.52, authRate: { frictionless: 0.93, challenge: 0.72, none: 0.54 } },
];

const declineReasons = ['insufficient_funds', 'suspected_fraud', '3ds_authentication_failed', 'card_expired', 'issuer_declined'];

function lognormal(mu, sigma) {
  const u1 = Math.random(), u2 = Math.random();
  const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  return Math.exp(mu + sigma * z);
}

function randomAmount() {
  let amt = lognormal(5.2, 0.8);
  return Math.min(Math.max(amt, 5), 2500);
}

const transactions = [];
const startDate = new Date('2026-02-19T00:00:00Z');
const endDate = new Date('2026-03-04T23:59:59Z');
const totalMs = endDate - startDate;

for (let i = 0; i < 450; i++) {
  const issuer = issuers[Math.floor(Math.random() * issuers.length)];
  const ts = new Date(startDate.getTime() + Math.random() * totalMs);

  // Determine flow
  const flowRoll = Math.random();
  let flow;
  if (flowRoll < 0.10) {
    flow = 'none';
  } else {
    // Among 3DS transactions, split based on issuer challenge rate
    const threeDsRoll = Math.random();
    flow = threeDsRoll < issuer.challengeRate ? 'challenge' : 'frictionless';
  }

  // Determine auth result
  const authRate = issuer.authRate[flow];
  const authenticated = Math.random() < authRate;
  let threeDsResult = null;
  if (flow !== 'none') {
    if (authenticated) {
      threeDsResult = 'authenticated';
    } else {
      threeDsResult = Math.random() < 0.5 ? 'failed' : 'not_authenticated';
    }
  }

  // Final status
  let finalStatus, declineReason = null;
  if (flow === 'none') {
    finalStatus = Math.random() < 0.50 ? 'approved' : 'declined';
    if (finalStatus === 'declined') {
      declineReason = declineReasons[Math.floor(Math.random() * declineReasons.length)];
    }
  } else if (authenticated) {
    finalStatus = Math.random() < 0.97 ? 'approved' : 'declined';
    if (finalStatus === 'declined') {
      declineReason = Math.random() < 0.5 ? 'insufficient_funds' : 'issuer_declined';
    }
  } else {
    finalStatus = 'declined';
    if (flow === 'challenge') {
      declineReason = Math.random() < 0.6 ? '3ds_authentication_failed' : declineReasons[Math.floor(Math.random() * declineReasons.length)];
    } else {
      declineReason = declineReasons[Math.floor(Math.random() * declineReasons.length)];
    }
  }

  const amount = parseFloat(randomAmount().toFixed(2));

  transactions.push({
    id: `txn_${String(i + 1).padStart(3, '0')}`,
    timestamp: ts.toISOString(),
    amount,
    currency: 'BRL',
    card_brand: issuer.brand,
    bin: issuer.bin,
    issuer_name: issuer.name,
    three_ds_flow: flow,
    three_ds_result: threeDsResult,
    final_status: finalStatus,
    decline_reason: declineReason,
  });
}

// Sort by timestamp
transactions.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

writeFileSync('./src/data/transactions.json', JSON.stringify(transactions, null, 2));
console.log(`Generated ${transactions.length} transactions`);
const approved = transactions.filter(t => t.final_status === 'approved').length;
console.log(`Auth rate: ${(approved / transactions.length * 100).toFixed(1)}%`);
const frictionless = transactions.filter(t => t.three_ds_flow === 'frictionless').length;
console.log(`Frictionless: ${(frictionless / transactions.length * 100).toFixed(1)}%`);
const challenge = transactions.filter(t => t.three_ds_flow === 'challenge').length;
console.log(`Challenge: ${(challenge / transactions.length * 100).toFixed(1)}%`);
