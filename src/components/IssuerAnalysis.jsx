import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-slate-200 rounded-lg shadow p-3 text-xs">
      <p className="font-semibold text-slate-700 mb-1">{label}</p>
      {payload.map(p => (
        <p key={p.dataKey} style={{ color: p.color }}>{p.name}: <span className="font-bold">{p.value}%</span></p>
      ))}
    </div>
  );
}

export default function IssuerAnalysis({ issuerStats }) {
  if (!issuerStats || issuerStats.length === 0) return null;

  const chartData = issuerStats.map(s => ({
    name: s.name.replace('Banco do Brasil', 'BB').replace('Itaú Unibanco', 'Itaú').replace('Santander BR', 'Santander').replace('Caixa Econômica', 'Caixa').replace('BTG Pactual', 'BTG'),
    fullName: s.name,
    challengeRate: s.challengeRate,
    authRate: s.authRate,
  }));

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5">
      <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide mb-4">Issuer Analysis</h2>

      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={chartData} layout="vertical" margin={{ top: 0, right: 24, left: 60, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
          <XAxis type="number" domain={[0, 100]} tickFormatter={v => `${v}%`} tick={{ fontSize: 11, fill: '#94a3b8' }} />
          <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} width={60} />
          <Tooltip content={<CustomTooltip />} />
          <Legend iconType="circle" iconSize={9} wrapperStyle={{ fontSize: 11 }} />
          <Bar dataKey="challengeRate" name="Challenge Rate %" fill="#f59e0b" radius={[0, 4, 4, 0]} maxBarSize={14} />
          <Bar dataKey="authRate" name="Auth Rate %" fill="#3b82f6" radius={[0, 4, 4, 0]} maxBarSize={14} />
        </BarChart>
      </ResponsiveContainer>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-slate-100">
              <th className="text-left py-2 px-2 font-semibold text-slate-500">Issuer</th>
              <th className="text-right py-2 px-2 font-semibold text-slate-500">Total</th>
              <th className="text-right py-2 px-2 font-semibold text-slate-500">Challenged</th>
              <th className="text-right py-2 px-2 font-semibold text-slate-500">Challenge %</th>
              <th className="text-right py-2 px-2 font-semibold text-slate-500">Auth Rate</th>
              <th className="text-right py-2 px-2 font-semibold text-slate-500">Avg Amount</th>
            </tr>
          </thead>
          <tbody>
            {issuerStats.map(s => (
              <tr key={s.name} className="border-b border-slate-50 hover:bg-slate-50">
                <td className="py-2 px-2 font-medium text-slate-700">{s.name}</td>
                <td className="py-2 px-2 text-right text-slate-600">{s.total}</td>
                <td className="py-2 px-2 text-right text-slate-600">{s.challenged}</td>
                <td className="py-2 px-2 text-right">
                  <span className={`font-semibold ${s.challengeRate >= 60 ? 'text-red-600' : s.challengeRate >= 40 ? 'text-yellow-600' : 'text-green-600'}`}>
                    {s.challengeRate}%
                  </span>
                </td>
                <td className="py-2 px-2 text-right">
                  <span className={`font-semibold ${s.authRate >= 85 ? 'text-green-600' : s.authRate >= 75 ? 'text-yellow-600' : 'text-red-600'}`}>
                    {s.authRate}%
                  </span>
                </td>
                <td className="py-2 px-2 text-right text-slate-600">R$ {s.avgAmount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
