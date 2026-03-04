import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ReferenceLine, ResponsiveContainer } from 'recharts';

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-slate-200 rounded-lg shadow p-3 text-xs">
      <p className="font-semibold text-slate-700 mb-1">{label}</p>
      {payload.map(p => (
        <p key={p.dataKey} style={{ color: p.color }}>
          {p.name}: <span className="font-bold">{p.value}%</span>
        </p>
      ))}
      <p className="text-slate-400 mt-1">{payload[0]?.payload?.total} transactions</p>
    </div>
  );
}

export default function TrendChart({ dailyTrend }) {
  if (!dailyTrend || dailyTrend.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide mb-4">Daily Trend</h2>
        <p className="text-xs text-slate-400 text-center py-8">No data for selected period.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide">Daily Trend</h2>
          <p className="text-xs text-slate-400 mt-0.5">Auth rate &amp; challenge rate over time</p>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={dailyTrend} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
          <XAxis
            dataKey="day"
            tick={{ fontSize: 10, fill: '#94a3b8' }}
            interval="preserveStartEnd"
          />
          <YAxis
            domain={[0, 100]}
            tickFormatter={v => `${v}%`}
            tick={{ fontSize: 11, fill: '#94a3b8' }}
            width={36}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend iconType="circle" iconSize={9} wrapperStyle={{ fontSize: 11 }} />
          <ReferenceLine y={80} stroke="#ef4444" strokeDasharray="5 4" strokeWidth={1.5} />
          <Line
            type="monotone"
            dataKey="authRate"
            name="Auth Rate %"
            stroke="#3b82f6"
            strokeWidth={2}
            dot={{ r: 3, fill: '#3b82f6' }}
            activeDot={{ r: 5 }}
          />
          <Line
            type="monotone"
            dataKey="challengeRate"
            name="Challenge Rate %"
            stroke="#f59e0b"
            strokeWidth={2}
            dot={{ r: 3, fill: '#f59e0b' }}
            activeDot={{ r: 5 }}
            strokeDasharray="5 3"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
