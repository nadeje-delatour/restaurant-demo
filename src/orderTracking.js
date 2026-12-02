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
