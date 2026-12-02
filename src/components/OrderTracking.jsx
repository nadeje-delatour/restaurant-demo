import { trackingStages } from "../data";
import { formatClock, formatCountdown } from "../orderTracking";
import { useOrderTracking } from "../useOrderTracking";
import TrackingMap from "./TrackingMap";

export default function OrderTracking({ order, onClose, onStartNewOrder }) {
  const tracking = useOrderTracking(order);
  const { stageIndex, stage, stageProgress, remainingMs, stageStartTimes, deliveredAt, isDelivered } = tracking;

  function handleOverlayClick() {
    if (isDelivered) onStartNewOrder();
    else onClose();
  }

  return (
    <div className="modal-overlay" onClick={handleOverlayClick}>
      <div
        className="modal tracking"
        role="dialog"
        aria-modal="true"
        aria-labelledby="tracking-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="tracking-header">
          <div className="success-icon tracking-check">✓</div>
          <p className="tracking-meta">
            Payment successful · Order {order.number} · {formatClock(order.placedAt)}
          </p>
          <h2 id="tracking-title" className="tracking-title">{stage.label}</h2>
        </div>

        <p className="visually-hidden" aria-live="polite">
          {isDelivered ? "Your order has been delivered" : `Order status: ${stage.label}`}
        </p>

        <div className="tracking-eta">
          {isDelivered ? (
            <span className="tracking-eta-done">Delivered at {formatClock(deliveredAt)}</span>
          ) : (
            <>
              <span className="tracking-countdown">{formatCountdown(remainingMs)}</span>
              <span className="tracking-eta-label">
                Estimated arrival {formatClock(deliveredAt)}
              </span>
            </>
          )}
        </div>

        <TrackingMap stageKey={stage.key} stageProgress={stageProgress} />

        <ol className="tracking-timeline">
          {trackingStages.map((s, i) => {
            const status = i < stageIndex || isDelivered ? "done" : i === stageIndex ? "current" : "upcoming";
            return (
              <li
                key={s.key}
                className={`tracking-step tracking-step--${status}`}
                aria-current={status === "current" ? "step" : undefined}
              >
                <span className="tracking-step-dot" aria-hidden="true">
                  {status === "done" ? "✓" : ""}
                </span>
                <span className="tracking-step-label">{s.label}</span>
                {status !== "upcoming" && (
                  <span className="tracking-step-time">{formatClock(stageStartTimes[i])}</span>
                )}
              </li>
            );
          })}
        </ol>

        <details className="tracking-details">
          <summary>Order details</summary>
          <ul className="modal-item-list modal-item-list--receipt">
            {order.items.map((item) => (
              <li key={item.id} className="modal-item-row">
                <span className="modal-item-emoji">{item.emoji}</span>
                <span className="modal-item-name">{item.name}</span>
                <span className="modal-item-qty">x{item.quantity}</span>
                <span className="modal-item-price">€{(item.price * item.quantity).toFixed(2)}</span>
              </li>
            ))}
          </ul>
          <div className="modal-totals">
            <div className="modal-totals-row modal-totals-total">
              <span>Total paid</span><span>€{order.total.toFixed(2)}</span>
            </div>
          </div>
        </details>

        {isDelivered ? (
          <div className="tracking-done">
            <p className="tracking-enjoy">Enjoy your meal! 🍽️</p>
            <button className="modal-btn-primary modal-btn-full" onClick={onStartNewOrder}>
              Start New Order
            </button>
          </div>
        ) : (
          <div className="modal-actions">
            <button className="modal-btn-secondary" onClick={onClose}>Close</button>
          </div>
        )}
      </div>
    </div>
  );
}
