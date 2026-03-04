const COLORS = ['#3b82f6', '#6366f1', '#10b981', '#22c55e'];
const DECLINE_COLORS = ['#3b82f6', '#f59e0b', '#ef4444', '#dc2626'];

export default function TransactionFunnel({ funnelData }) {
  if (!funnelData || funnelData.length === 0) return null;

  const maxCount = funnelData[0].count;
  const svgWidth = 600;
  const svgHeight = 260;
  const stageH = 52;
  const gap = 8;
  const totalH = funnelData.length * stageH + (funnelData.length - 1) * gap;
  const startY = (svgHeight - totalH) / 2;
  const maxWidth = svgWidth * 0.85;
  const minWidth = svgWidth * 0.28;

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5">
      <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide mb-4">Transaction Funnel</h2>
      <div className="overflow-x-auto">
        <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full max-w-2xl mx-auto" style={{ minWidth: 320 }}>
          {funnelData.map((stage, i) => {
            const ratio = maxCount > 0 ? stage.count / maxCount : 0;
            const barW = minWidth + (maxWidth - minWidth) * ratio;
            const x = (svgWidth - barW) / 2;
            const y = startY + i * (stageH + gap);
            const isHealthy = i === 0 || stage.pct >= 0.85;
            const color = isHealthy ? COLORS[i] : DECLINE_COLORS[i];

            return (
              <g key={stage.label}>
                {/* Connector line */}
                {i > 0 && (
                  <line
                    x1={svgWidth / 2}
                    y1={startY + (i - 1) * (stageH + gap) + stageH}
                    x2={svgWidth / 2}
                    y2={y}
                    stroke="#e2e8f0"
                    strokeWidth="2"
                    strokeDasharray="4,3"
                  />
                )}
                {/* Bar */}
                <rect x={x} y={y} width={barW} height={stageH} rx="8" fill={color} opacity="0.15" />
                <rect x={x} y={y} width={barW} height={stageH} rx="8" fill="none" stroke={color} strokeWidth="1.5" />

                {/* Stage label */}
                <text x={svgWidth / 2} y={y + stageH / 2 - 8} textAnchor="middle" fontSize="12" fontWeight="600" fill="#1e293b">
                  {stage.label}
                </text>
                {/* Count */}
                <text x={svgWidth / 2} y={y + stageH / 2 + 10} textAnchor="middle" fontSize="14" fontWeight="700" fill={color}>
                  {stage.count.toLocaleString()}
                </text>

                {/* Percentage badge (not for first stage) */}
                {i > 0 && (
                  <text
                    x={x + barW + 10}
                    y={y + stageH / 2 + 5}
                    fontSize="11"
                    fontWeight="600"
                    fill={stage.pct >= 0.85 ? '#16a34a' : stage.pct >= 0.70 ? '#ca8a04' : '#dc2626'}
                  >
                    {(stage.pct * 100).toFixed(0)}%
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
