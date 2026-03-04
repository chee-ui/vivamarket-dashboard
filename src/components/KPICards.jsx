export default function KPICards({ metrics }) {
  const { total, authRate, frictionlessPct, challengePct } = metrics;

  const authColor =
    authRate >= 0.85 ? 'text-green-600' :
    authRate >= 0.75 ? 'text-yellow-600' :
    'text-red-600';

  const authBg =
    authRate >= 0.85 ? 'bg-green-50 border-green-200' :
    authRate >= 0.75 ? 'bg-yellow-50 border-yellow-200' :
    'bg-red-50 border-red-200';

  const cards = [
    {
      label: 'Total Transactions',
      value: total.toLocaleString(),
      sub: 'in selected period',
      color: 'text-blue-600',
      bg: 'bg-blue-50 border-blue-200',
    },
    {
      label: 'Auth Rate',
      value: `${(authRate * 100).toFixed(1)}%`,
      sub: authRate >= 0.85 ? 'Healthy' : authRate >= 0.75 ? 'Monitor closely' : 'Below target',
      color: authColor,
      bg: authBg,
    },
    {
      label: 'Frictionless',
      value: `${(frictionlessPct * 100).toFixed(1)}%`,
      sub: 'of 3DS transactions',
      color: 'text-blue-600',
      bg: 'bg-blue-50 border-blue-200',
    },
    {
      label: 'Challenge',
      value: `${(challengePct * 100).toFixed(1)}%`,
      sub: 'triggered challenge flow',
      color: challengePct > 0.5 ? 'text-red-600' : challengePct > 0.35 ? 'text-yellow-600' : 'text-green-600',
      bg: challengePct > 0.5 ? 'bg-red-50 border-red-200' : challengePct > 0.35 ? 'bg-yellow-50 border-yellow-200' : 'bg-green-50 border-green-200',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map(card => (
        <div key={card.label} className={`rounded-xl border p-4 ${card.bg}`}>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">{card.label}</p>
          <p className={`text-3xl font-bold ${card.color}`}>{card.value}</p>
          <p className="text-xs text-slate-500 mt-1">{card.sub}</p>
        </div>
      ))}
    </div>
  );
}
