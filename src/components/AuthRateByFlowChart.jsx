import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, Cell, ResponsiveContainer } from 'recharts';

const FLOW_COLORS = { Frictionless: '#3b82f6', Challenge: '#f59e0b', 'No 3DS': '#6b7280' };

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="bg-white border border-slate-200 rounded-lg shadow p-3 text-xs">
      <p className="font-semibold text-slate-700 mb-1">{label}</p>
      <p className="text-slate-600">Auth Rate: <span className="font-bold text-slate-900">{d.authRate}%</span></p>
      <p className="text-slate-500">{d.count.toLocaleString()} transactions</p>
    </div>
  );
}

export default function AuthRateByFlowChart({ authRateByFlow }) {
  if (!authRateByFlow || authRateByFlow.length === 0) return null;

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5">
      <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide mb-4">Auth Rate by Flow Type</h2>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={authRateByFlow} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
          <XAxis dataKey="flow" tick={{ fontSize: 12, fill: '#64748b' }} />
          <YAxis domain={[0, 100]} tickFormatter={v => `${v}%`} tick={{ fontSize: 11, fill: '#94a3b8' }} width={40} />
          <Tooltip content={<CustomTooltip />} />
          <ReferenceLine y={80} stroke="#ef4444" strokeDasharray="5 4" strokeWidth={1.5} label={{ value: '80% target', position: 'right', fontSize: 10, fill: '#ef4444' }} />
          <Bar dataKey="authRate" radius={[6, 6, 0, 0]} maxBarSize={60}>
            {authRateByFlow.map(entry => (
              <Cell key={entry.flow} fill={FLOW_COLORS[entry.flow] || '#6b7280'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
