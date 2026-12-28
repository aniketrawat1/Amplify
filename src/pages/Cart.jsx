import { useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart, useAuth } from "../components/context/hooks";
import { auth } from "../firebase/firebase";
import CartItem from "../components/CartItem";
import Icon from "../components/Icon";
import { money } from "../data/products";
import { startTestPayment } from "../data/checkout";

const key = import.meta.env.VITE_RAZORPAY_KEY_ID;
const testPayment = Boolean(auth && key?.startsWith("rzp_test_"));

export default function Cart() {
  const { cart, total, count, clearCart } = useCart();
  const { user, loading } = useAuth();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState(null);
  const dialog = useRef(null);
  const navigate = useNavigate();

  function complete() {
    setReceipt({ count, total });
    clearCart();
  }

  async function proceed() {
    if (auth && !user) return navigate("/login", { state: { from: "/cart" } });
    if (!testPayment) return dialog.current.showModal();
    setError("");
    setPending(true);
    try {
      if (await startTestPayment(key, user.email, total)) complete();
      else setError("Checkout cancelled. Your items are still here.");
    } catch {
      setError("Could not open Razorpay. Check your connection and try again.");
    } finally {
      setPending(false);
    }
  }

  if (receipt || !count)
    return (
      <section className="wrap empty">
        <Icon name={receipt ? "check" : "bag"} />
        <h1>{receipt ? "Demo order complete" : "Your cart is empty"}</h1>
        <p>
          {receipt
            ? `${receipt.count} item${receipt.count === 1 ? "" : "s"} · ${money(receipt.total)}. No payment was collected.`
            : "Explore the collection to add your first item."}
        </p>
        <Link className="btn" to="/">
          Continue shopping
        </Link>
      </section>
    );

  return (
    <section className="wrap collection">
      <div className="toolbar">
        <h1>Your cart ({count})</h1>
        <button className="link" disabled={pending} onClick={clearCart}>
          Clear cart
        </button>
      </div>
      <div className="cart-layout">
        <div>
          {cart.map((row) => (
            <CartItem key={row.id} item={row} locked={pending} />
          ))}
          <Link className="link" to="/">
            Continue shopping
          </Link>
        </div>
        <aside className="panel">
          <h2>Order summary</h2>
          <p>
            Subtotal <span>{money(total)}</span>
          </p>
          <p>
            Delivery <span>Free</span>
          </p>
          <strong>
            Total <span>{money(total)}</span>
          </strong>
          <button
            className="btn gold"
            disabled={pending || loading}
            onClick={proceed}
          >
            {pending
              ? "Opening checkout…"
              : auth && !user
                ? "Sign in to check out"
                : testPayment
                  ? "Razorpay test checkout"
                  : "Demo checkout"}
          </button>
          <small>
            {testPayment ? "Razorpay test mode" : "Simulated order"} · No real
            charges
          </small>
          {error && <p role="alert">{error}</p>}
        </aside>
      </div>
      <dialog ref={dialog} aria-label="Confirm demo order">
        <div className="panel confirm">
          <h2>Confirm demo order</h2>
          <p>
            {count} {count === 1 ? "item" : "items"} · {money(total)}
          </p>
          <p>
            This is a simulation. No money will be charged and nothing will be
            shipped.
          </p>
          <button className="btn" onClick={complete}>
            Place demo order
          </button>
          <button className="link" onClick={() => dialog.current.close()}>
            Cancel
          </button>
        </div>
      </dialog>
    </section>
  );
}
