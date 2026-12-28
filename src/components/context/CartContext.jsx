import { useEffect, useState } from "react";
import { CartContext } from "./hooks";
import {
  changeQuantity,
  readList,
  restoreCart,
  saveList,
  totals,
} from "../../data/cart";
import products from "../../data/products";

export function CartProvider({ children }) {
  const [cart, setCart] = useState(() => restoreCart(readList("cart")));
  const [saved, setSaved] = useState(() => {
    const ids = readList("saved");
    return products.filter((p) => ids.includes(p.id)).map((p) => p.id);
  });

  useEffect(
    () =>
      saveList(
        "cart",
        cart.map(({ id, quantity }) => ({ id, quantity })),
      ),
    [cart],
  );
  useEffect(() => saveList("saved", saved), [saved]);

  function toggleSaved(id) {
    setSaved((ids) =>
      ids.includes(id) ? ids.filter((i) => i !== id) : [...ids, id],
    );
  }

  const value = {
    cart,
    ...totals(cart),
    saved,
    toggleSaved,
    change: (product, delta) =>
      setCart((rows) => changeQuantity(rows, product, delta)),
    remove: (id) => setCart((rows) => rows.filter((row) => row.id !== id)),
    clearCart: () => setCart([]),
  };
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
