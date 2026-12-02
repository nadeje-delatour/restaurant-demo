import { useEffect, useState } from "react";
import { getTrackingState } from "./orderTracking";

const TICK_MS = 250;

/** Re-renders every TICK_MS until the order is delivered, then stops. */
export function useOrderTracking(order) {
  const [now, setNow] = useState(() => Date.now());
  const state = getTrackingState(order.placedAt, now);

  useEffect(() => {
    if (state.isDelivered) return;
    const id = setInterval(() => setNow(Date.now()), TICK_MS);
    return () => clearInterval(id);
  }, [state.isDelivered, order.placedAt]);

  return state;
}
