import { useEffect } from "react";
import { formatCountdown } from "../orderTracking";
import { useOrderTracking } from "../useOrderTracking";

/** Header pill shown while an order is in progress and the tracking modal is closed. */
export default function TrackingBadge({ order, onOpen, onDelivered }) {
  const { stage, remainingMs, isDelivered } = useOrderTracking(order);

  useEffect(() => {
    if (isDelivered) onDelivered();
  }, [isDelivered, onDelivered]);

  if (isDelivered) return null;

  return (
    <button
      type="button"
      className="delivery-eta tracking-badge"
      onClick={onOpen}
      aria-label={`Track your order: ${stage.label}, ${formatCountdown(remainingMs)} remaining`}
    >
      <span className="eta-dot" />
      <span className="eta-icon">🛵</span>
      {stage.label} · <span className="tracking-badge-time">{formatCountdown(remainingMs)}</span>
    </button>
  );
}
