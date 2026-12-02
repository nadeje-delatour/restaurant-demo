import { useState, useEffect, useCallback } from "react";
import { dishes, deliveryInfo } from "./data";
import Menu from "./components/Menu";
import Cart from "./components/Cart";
import PaymentModal from "./components/PaymentModal";
import OrderTracking from "./components/OrderTracking";
import TrackingBadge from "./components/TrackingBadge";
import "./App.css";

export default function App() {
  const [cart, setCart] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [showPayment, setShowPayment] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [activeOrder, setActiveOrder] = useState(null);
  const [trackingOpen, setTrackingOpen] = useState(false);

  useEffect(() => {
    if (!cartOpen) return;
    const onKeyDown = (e) => { if (e.key === "Escape") setCartOpen(false); };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [cartOpen]);

  useEffect(() => {
    if (!trackingOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setTrackingOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [trackingOpen]);

  const handlePaid = useCallback((order) => {
    setActiveOrder(order);
    setCart([]);
    setShowPayment(false);
    setTrackingOpen(true);
  }, []);

  // Closing keeps the order going: it can be reopened from the header badge.
  function closeTracking() {
    setTrackingOpen(false);
  }

  const clearActiveOrder = useCallback(() => setActiveOrder(null), []);

  function startNewOrder() {
    setTrackingOpen(false);
    setActiveOrder(null);
  }

  function addToCart(dish) {
    setCart((current) => {
      const existing = current.find((item) => item.id === dish.id);
      if (!existing) return [...current, { ...dish, quantity: 1 }];
      return current.map((item) =>
        item.id === dish.id ? { ...item, quantity: item.quantity + 1 } : item
      );
    });
  }

  function removeFromCart(index) {
    setCart(cart.filter((_, i) => i !== index));
  }

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="app">
      <header className="app-header">
        <div style={{display:"flex",alignItems:"center",gap:"12px"}}>
          <img src={`${import.meta.env.BASE_URL}deliveroo-logo.png`} alt="Deliveroo" height="36" />
          <h1>roo<span style={{color:"#1a271f"}}>food</span></h1>
          {activeOrder && !trackingOpen ? (
            <TrackingBadge
              order={activeOrder}
              onOpen={() => setTrackingOpen(true)}
              onDelivered={clearActiveOrder}
            />
          ) : (
            <span className="delivery-eta">
              <span className="eta-dot" />
              <span className="eta-icon">🛵</span>
              Delivery in {deliveryInfo.etaMin}–{deliveryInfo.etaMax} min
            </span>
          )}
        </div>
        <button
          type="button"
          className="cart-badge-wrapper"
          aria-label="Your order"
          aria-expanded={cartOpen}
          aria-controls="cart-panel"
          onClick={() => setCartOpen((open) => !open)}
        >
          <span className="cart-icon">🛒</span>
          {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
        </button>
      </header>

      <main className="app-main">
        <Menu
          dishes={dishes}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          onAddToCart={addToCart}
        />
      </main>
      <div
        className={`cart-backdrop ${cartOpen ? "cart-backdrop--visible" : ""}`}
        aria-hidden="true"
        onClick={() => setCartOpen(false)}
      />
      <Cart
        cart={cart}
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        onRemove={removeFromCart}
        onCheckout={() => { setCartOpen(false); setShowPayment(true); }}
      />
      {showPayment && (
        <PaymentModal
          cart={cart}
          onClose={() => setShowPayment(false)}
          onPaid={handlePaid}
        />
      )}
      {trackingOpen && activeOrder && (
        <OrderTracking
          order={activeOrder}
          onClose={closeTracking}
          onStartNewOrder={startNewOrder}
        />
      )}
    </div>
  );
}
