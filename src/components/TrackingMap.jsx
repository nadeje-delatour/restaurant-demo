import { ROUTE_POINTS, pointAlongRoute } from "../orderTracking";

const BLOCKS = [
  [8, 8, 108, 56], [148, 8, 66, 20], [248, 8, 64, 76],
  [56, 96, 58, 56], [148, 58, 66, 94], [248, 116, 64, 36], [8, 96, 16, 56],
];

export default function TrackingMap({ stageKey, stageProgress }) {
  const t = stageKey === "delivering" ? stageProgress : stageKey === "delivered" ? 1 : 0;
  const [x, y] = pointAlongRoute(ROUTE_POINTS, t);
  const start = ROUTE_POINTS[0];
  const end = ROUTE_POINTS[ROUTE_POINTS.length - 1];
  const route = ROUTE_POINTS.map((p) => p.join(",")).join(" ");

  return (
    <div className={`tracking-map tracking-map--${stageKey}`} aria-hidden="true">
      <svg viewBox="0 0 320 160" preserveAspectRatio="xMidYMid slice">
        <rect width="320" height="160" fill="#f1ece5" />
        {BLOCKS.map(([bx, by, bw, bh], i) => (
          <rect key={i} x={bx} y={by} width={bw} height={bh} rx="4" fill="#e4ded5" />
        ))}
        <polyline points={route} fill="none" stroke="#b8ebe5" strokeWidth="4" strokeDasharray="2 6" strokeLinecap="round" />
        {t > 0 && (
          <polyline
            points={routeUpTo(t)}
            fill="none" stroke="#00c1b2" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"
          />
        )}
        <g transform={`translate(${start[0]} ${start[1]})`}>
          <circle r="13" fill="white" stroke="#1a271f" strokeWidth="2" />
          <text className={stageKey === "preparing" ? "tracking-map-cooking" : undefined} textAnchor="middle" dominantBaseline="central" fontSize="13">🍽️</text>
        </g>
        <g transform={`translate(${end[0]} ${end[1]})`}>
          <circle className="tracking-map-home-ring" r="13" fill="white" stroke="#00c1b2" strokeWidth="2" />
          <text textAnchor="middle" dominantBaseline="central" fontSize="13">🏠</text>
        </g>
        <g className="tracking-map-rider" style={{ transform: `translate(${x}px, ${y - 16}px)` }}>
          <text textAnchor="middle" dominantBaseline="central" fontSize="20">🛵</text>
        </g>
      </svg>
    </div>
  );
}

// Polyline of the part of the route already travelled, sampled along its length.
function routeUpTo(t) {
  const steps = 60;
  return Array.from({ length: steps + 1 }, (_, i) =>
    pointAlongRoute(ROUTE_POINTS, (t * i) / steps).join(",")
  ).join(" ");
}
