import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart, useAuth } from "../components/context/hooks";
import { auth } from "../firebase/firebase";
import CartItem from "../components/CartItem";
import Icon from "../components/Icon";
import { money } from "../data/products";
import { isTestKey, paymentMethods, startTestPayment } from "../data/checkout";

const key = import.meta.env.VITE_RAZORPAY_KEY_ID;
const testPayment = Boolean(auth && isTestKey(key));

export default function Cart() {
  const { user } = useAuth();
  return <CartPage key={user?.uid ?? "visitor"} />;
}

function CartPage() {
  const { cart, total, count, clearCart } = useCart();
  const { user, loading } = useAuth();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState(null);

  const navigate = useNavigate();

  async function proceed() {
    if (pending || loading) return;
    if (!user) return navigate("/login", { state: { from: "/cart" } });
    if (!testPayment) return;
    setError("");
    setPending(true);
    try {
      const reference = await startTestPayment(key, user.email, total);
      if (reference) {
        setReceipt({ count, total, reference });
        clearCart();
      } else {
        setError("Checkout cancelled. Your items are still here.");
      }
    } catch {
      setError(
        "Razorpay could not confirm the test payment. Your cart has been kept.",
      );
    } finally {
      setPending(false);
    }
  }

  if (receipt || !count)
    return (
      <section className="wrap empty">
        <Icon name={receipt ? "check" : "bag"} />
        <h1>{receipt ? "Test checkout complete" : "Your cart is empty"}</h1>
        <p>
          {receipt
            ? `${receipt.count} item${receipt.count === 1 ? "" : "s"} · ${money(receipt.total)}. No payment was collected.`
            : "Explore the collection to add your first item."}
        </p>
        {receipt && (
          <p className="help">Razorpay test reference · {receipt.reference}</p>
        )}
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
            disabled={pending || loading || !testPayment}
            onClick={proceed}
          >
            {pending
              ? "Opening Razorpay…"
              : loading
                ? "Checking sign-in…"
                : !testPayment
                  ? "Checkout unavailable"
                  : !user
                    ? "Sign in to check out"
                    : "Pay " + money(total) + " with Razorpay"}
          </button>
          <small>
            {testPayment
              ? "Razorpay test mode · No real charges"
              : "Firebase and a Razorpay test key ID are required."}
          </small>
          {error && <p role="alert">{error}</p>}
          {testPayment && (
            <details className="payment-info">
              <summary>Payment methods</summary>
              <p>Only eligible options appear in Razorpay. The store supports the following methods when enabled for the test account.</p>
              <ul>
                {paymentMethods.map(({ code, label }) => (
                  <li key={code}>{label}</li>
                ))}
              </ul>
            </details>
          )}
        </aside>
      </div>
    </section>
  );
}
