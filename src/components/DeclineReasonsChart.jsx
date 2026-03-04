import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const total = payload.reduce((s, p) => s + (p.value || 0), 0);
  return (
    <div className="bg-white border border-slate-200 rounded-lg shadow p-3 text-xs">
      <p className="font-semibold text-slate-700 mb-1">{label}</p>
      {payload.map(p => p.value > 0 && (
        <p key={p.dataKey} style={{ color: p.color }}>
          {p.name}: <span className="font-bold">{p.value}</span>
        </p>
      ))}
      <p className="text-slate-500 mt-1 border-t border-slate-100 pt-1">Total: {total}</p>
    </div>
  );
}

export default function DeclineReasonsChart({ declineReasons }) {
  if (!declineReasons || declineReasons.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide mb-4">Decline Reasons</h2>
        <p className="text-xs text-slate-400 text-center py-8">No declined transactions in selection.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5">
      <div className="mb-4">
        <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide">Decline Reasons by Flow</h2>
        <p className="text-xs text-slate-400 mt-0.5">Distribution of decline reasons across 3DS flow types</p>
      </div>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart
          data={declineReasons}
          layout="vertical"
          margin={{ top: 0, right: 16, left: 110, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
          <XAxis type="number" tick={{ fontSize: 11, fill: '#94a3b8' }} allowDecimals={false} />
          <YAxis
            type="category"
            dataKey="reason"
            tick={{ fontSize: 10, fill: '#64748b' }}
            width={110}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend iconType="circle" iconSize={9} wrapperStyle={{ fontSize: 11 }} />
          <Bar dataKey="frictionless" name="Frictionless" stackId="a" fill="#3b82f6" radius={[0, 0, 0, 0]} maxBarSize={18} />
          <Bar dataKey="challenge" name="Challenge" stackId="a" fill="#f59e0b" radius={[0, 0, 0, 0]} maxBarSize={18} />
          <Bar dataKey="none" name="No 3DS" stackId="a" fill="#94a3b8" radius={[0, 4, 4, 0]} maxBarSize={18} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
