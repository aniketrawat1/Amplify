import { Link, NavLink } from "react-router-dom";
import { useCart, useAuth } from "./context/hooks";
import { auth } from "../firebase/firebase";
import Icon from "./Icon";

export default function Header() {
  const { count, saved } = useCart();
  const { user, logout, loading } = useAuth();
  return (
    <header>
      <div className="wrap bar">
        <Link className="brand" to="/">
          <img src="/wave.svg" alt="" />
          Sonora
        </Link>
        <nav aria-label="Main">
          <NavLink to="/">Shop</NavLink>
          <NavLink to="/saved" aria-label={`Saved items (${saved.length})`}>
            <Icon name="heart" filled={saved.length > 0} />
            <span>Saved</span>
          </NavLink>
          {auth &&
            !loading &&
            (user ? (
              <button onClick={logout}>Sign out</button>
            ) : (
              <NavLink to="/login" aria-label="Sign in">
                <Icon name="user" />
                <span>Sign in</span>
              </NavLink>
            ))}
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
