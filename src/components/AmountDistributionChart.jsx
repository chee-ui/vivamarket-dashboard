import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Line, ComposedChart } from 'recharts';

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const d = payload[0]?.payload;
  return (
    <div className="bg-white border border-slate-200 rounded-lg shadow p-3 text-xs">
      <p className="font-semibold text-slate-700 mb-1">{label}</p>
      <p className="text-slate-500">{d?.total} transactions</p>
      <div className="mt-1 space-y-0.5">
        <p className="text-blue-600">Frictionless: {d?.frictionless}</p>
        <p className="text-yellow-600">Challenge: {d?.challenge}</p>
        <p className="text-slate-400">No 3DS: {d?.none}</p>
      </div>
      <p className="mt-1 font-semibold text-slate-700">Challenge rate: {d?.challengeRate}%</p>
    </div>
  );
}

export default function AmountDistributionChart({ amountDistribution }) {
  if (!amountDistribution || amountDistribution.every(b => b.total === 0)) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide mb-4">Amount vs Challenge Rate</h2>
        <p className="text-xs text-slate-400 text-center py-8">No data available.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5">
      <div className="mb-4">
        <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide">Amount vs Challenge Rate</h2>
        <p className="text-xs text-slate-400 mt-0.5">Transaction volume by amount bucket, with challenge rate overlay</p>
      </div>
      <ResponsiveContainer width="100%" height={220}>
        <ComposedChart data={amountDistribution} margin={{ top: 8, right: 40, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
          <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#94a3b8' }} />
          <YAxis yAxisId="left" tick={{ fontSize: 11, fill: '#94a3b8' }} width={32} />
          <YAxis
            yAxisId="right"
            orientation="right"
            domain={[0, 100]}
            tickFormatter={v => `${v}%`}
            tick={{ fontSize: 11, fill: '#f59e0b' }}
            width={36}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend iconType="circle" iconSize={9} wrapperStyle={{ fontSize: 11 }} />
          <Bar yAxisId="left" dataKey="frictionless" name="Frictionless" stackId="a" fill="#3b82f6" radius={[0, 0, 0, 0]} maxBarSize={50} />
          <Bar yAxisId="left" dataKey="challenge" name="Challenge" stackId="a" fill="#f59e0b" radius={[0, 0, 0, 0]} maxBarSize={50} />
          <Bar yAxisId="left" dataKey="none" name="No 3DS" stackId="a" fill="#94a3b8" radius={[4, 4, 0, 0]} maxBarSize={50} />
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="challengeRate"
            name="Challenge Rate %"
            stroke="#ef4444"
            strokeWidth={2}
            dot={{ r: 4, fill: '#ef4444' }}
            activeDot={{ r: 5 }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
