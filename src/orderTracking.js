import { trackingStages } from "./data";

/**
 * Derives the whole tracking state from the time elapsed since payment.
 * Nothing is stored between ticks, so the result is always consistent with
 * the real clock (tab switches, sleep, close/reopen all "catch up").
 */
export function getTrackingState(placedAt, now, stages = trackingStages) {
  const elapsed = Math.max(0, now - placedAt);
  const lastIndex = stages.length - 1;

  let stageIndex = 0;
  for (let i = 0; i < stages.length; i++) {
    if (elapsed >= stages[i].startsAtMs) stageIndex = i;
  }

  const stage = stages[stageIndex];
  const nextStart = stageIndex < lastIndex ? stages[stageIndex + 1].startsAtMs : null;
  const stageProgress =
    nextStart === null
      ? 1
      : Math.min(1, (elapsed - stage.startsAtMs) / (nextStart - stage.startsAtMs));

  const totalMs = stages[lastIndex].startsAtMs;

  return {
    stageIndex,
    stage,
    stageProgress,
    remainingMs: Math.max(0, totalMs - elapsed),
    stageStartTimes: stages.map((s) => placedAt + s.startsAtMs),
    deliveredAt: placedAt + totalMs,
    isDelivered: stageIndex === lastIndex,
  };
}

/** Remaining time as m:ss, rounded up to the next second, never negative. */
export function formatCountdown(ms) {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

/** Local time as 24h HH:MM. */
export function formatClock(timestamp) {
  return new Date(timestamp).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

// Route drawn on the fake map (SVG viewBox 0 0 320 160), restaurant -> home.
export const ROUTE_POINTS = [
  [40, 120],
  [40, 80],
  [130, 80],
  [130, 40],
  [230, 40],
  [230, 100],
  [280, 100],
];

/** Point at fraction t (0–1) of the route length, by linear interpolation. */
export function pointAlongRoute(points, t) {
  const clamped = Math.min(1, Math.max(0, t));
  const lengths = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1]));
  let distance = clamped * lengths.reduce((a, b) => a + b, 0);

  for (let i = 0; i < lengths.length; i++) {
    if (distance <= lengths[i] || i === lengths.length - 1) {
      const ratio = lengths[i] === 0 ? 0 : Math.min(1, distance / lengths[i]);
      const [x1, y1] = points[i];
      const [x2, y2] = points[i + 1];
      return [x1 + (x2 - x1) * ratio, y1 + (y2 - y1) * ratio];
    }
    distance -= lengths[i];
  }
  return points[points.length - 1];
}
