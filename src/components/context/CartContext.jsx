import { useEffect, useState } from "react";
import { CartContext, useAuth } from "./hooks";
import {
  changeQuantity,
  loadLists,
  mergeLists,
  storeLists,
  totals,
} from "../../data/cart";

export function CartProvider({ children }) {
  const { user } = useAuth();
  const uid = user?.uid || null;
  const [state, setState] = useState(() => ({ uid: null, ...loadLists(null) }));

  // Switch lists before rendering children so no prior account's cart is shown.
  if (state.uid !== uid) {
    const lists = loadLists(uid);
    const next = uid && !state.uid ? mergeLists(lists, state) : lists;
    setState({ uid, ...next });
  }

  useEffect(() => {
    storeLists(state.uid, state);
    if (state.uid) storeLists(null, { cart: [], saved: [] });
  }, [state]);

  const { cart, saved } = state;
  function toggleSaved(id) {
    setState((prev) => ({
      ...prev,
      saved: prev.saved.includes(id)
        ? prev.saved.filter((i) => i !== id)
        : [...prev.saved, id],
    }));
  }

  function updateCart(update) {
    setState((prev) =>
      prev.uid === uid ? { ...prev, cart: update(prev.cart) } : prev,
    );
  }

  const value = {
    cart,
    ...totals(cart),
    saved,
    toggleSaved,
    change: (product, delta) =>
      updateCart((rows) => changeQuantity(rows, product, delta)),
    remove: (id) => updateCart((rows) => rows.filter((row) => row.id !== id)),
    clearCart: () => updateCart(() => []),
  };
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
