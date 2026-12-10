import { computePriceStats, formatPrice } from '../lib/compareHelpers';

export default function PriceHistoryChart({ history, currentPriceCents }) {
  const stats = computePriceStats(history, currentPriceCents);
  if (!stats) return null;

  const pointsData =
    history?.length >= 2
      ? history
      : [
          { price_cents: stats.max, recorded_at: new Date(Date.now() - 86400000 * 60).toISOString() },
          { price_cents: stats.current, recorded_at: new Date().toISOString() },
        ];

  const width = 480;
  const height = 160;
  const padX = 18;
  const padY = 18;

  const minVal = Math.min(...pointsData.map((p) => p.price_cents)) * 0.95;
  const maxVal = Math.max(...pointsData.map((p) => p.price_cents)) * 1.03;
  const span = Math.max(1, maxVal - minVal);

  const coords = pointsData.map((pt, i) => {
    const x =
      padX +
      (pointsData.length === 1
        ? (width - padX * 2) / 2
        : (i / (pointsData.length - 1)) * (width - padX * 2));
    const y = padY + (1 - (pt.price_cents - minVal) / span) * (height - padY * 2);
    return { x, y, pt };
  });

  const linePath = coords
    .map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(' ');
  const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${
    height - padY
  } L ${coords[0].x.toFixed(1)} ${height - padY} Z`;

  return (
    <div className="chart-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <h3 style={{ margin: 0, fontSize: '1.05rem' }}>90-Day Price History</h3>
        <span className="pill" style={{ background: 'var(--winner-bg)', color: 'var(--winner-text)' }}>
          {stats.verdict}
        </span>
      </div>

      <div className="chart-stats">
        <div className="chart-stat-pill">Low: {formatPrice(stats.min)}</div>
        <div className="chart-stat-pill">Avg: {formatPrice(stats.avg)}</div>
        <div className="chart-stat-pill">High: {formatPrice(stats.max)}</div>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="price-chart-svg" role="img" aria-label="90-day price trend">
        <line x1={padX} y1={padY} x2={width - padX} y2={padY} className="chart-grid-line" />
        <line
          x1={padX}
          y1={height / 2}
          x2={width - padX}
          y2={height / 2}
          className="chart-grid-line"
        />
        <line
          x1={padX}
          y1={height - padY}
          x2={width - padX}
          y2={height - padY}
          className="chart-grid-line"
        />
        <path d={areaPath} className="chart-area" />
        <path d={linePath} className="chart-line" />
        {coords.map((c, idx) => (
          <g key={idx}>
            <circle cx={c.x} cy={c.y} r="4.5" className="chart-dot" />
            <text x={c.x} y={c.y - 9} textAnchor="middle" className="chart-axis-text">
              {formatPrice(c.pt.price_cents)}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
