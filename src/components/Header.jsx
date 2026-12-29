import { Link, NavLink } from "react-router-dom";
import { useCart, useAuth } from "./context/hooks";
import Icon from "./Icon";

export default function Header() {
  const { count, saved } = useCart();
  const { user, logout, loading } = useAuth();
  return (
    <header>
      <div className="wrap bar">
        <Link className="brand" to="/">
          <img src="/wave.svg" alt="" />
          Amplify
        </Link>
        <nav aria-label="Main">
          <NavLink to="/">Shop</NavLink>
          <NavLink to="/saved" aria-label={`Saved items (${saved.length})`}>
            <Icon name="heart" filled={saved.length > 0} />
            <span>Saved</span>
          </NavLink>
          {user ? (
            <button className="account" onClick={logout} title={user.email}>
              <Icon name="user" />
              Sign out
            </button>
          ) : (
            <NavLink className="account" to="/login" aria-label="Sign in">
              <Icon name="user" />
              {loading ? "Checking…" : "Sign in"}
            </NavLink>
          )}
          <NavLink className="bag" to="/cart" aria-label={`Cart (${count})`}>
            <Icon name="bag" />
            <span>Cart</span>
            <b aria-live="polite">{count}</b>
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
