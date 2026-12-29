import products from "./products.js";

export function readList(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

export function saveList(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage may be blocked. The current session still works in memory.
  }
}

// Accept legacy rows with name or title, but never rely on a cached price.
export function restoreCart(rows) {
  return products.flatMap((product) => {
    const quantity = rows.find((row) => row?.id === product.id)?.quantity;
    return Number.isSafeInteger(quantity) && quantity > 0
      ? [{ ...product, quantity: Math.min(99, quantity) }]
      : [];
  });
}

export function changeQuantity(cart, product, delta) {
  if (!Number.isSafeInteger(delta) || delta === 0) return cart;
  if (!cart.some((row) => row.id === product.id)) {
    return delta > 0
      ? [...cart, { ...product, quantity: Math.min(99, delta) }]
      : cart;
  }
  return cart
    .map((row) =>
      row.id === product.id
        ? { ...row, quantity: Math.min(99, row.quantity + delta) }
        : row,
    )
    .filter((row) => row.quantity > 0);
}

export function totals(cart) {
  return cart.reduce(
    (result, row) => ({
      count: result.count + row.quantity,
      total: result.total + row.price * row.quantity,
    }),
    { count: 0, total: 0 },
  );
}

// Merge the visitor's basket once when they sign in on this browser.
export function mergeLists(account, guest) {
  const rows = [...account.cart, ...guest.cart];
  const ids = new Set([...account.saved, ...guest.saved]);
  return {
    cart: restoreCart(rows).map((product) => ({
      ...product,
      quantity: Math.min(
        99,
        rows
          .filter((item) => item.id === product.id)
          .reduce((sum, item) => sum + item.quantity, 0),
      ),
    })),
    saved: products.filter((p) => ids.has(p.id)).map((p) => p.id),
  };
}

export function loadLists(uid) {
  const suffix = uid ? ":" + uid : "";
  return {
    cart: restoreCart(readList("cart" + suffix)),
    saved: readList("saved").filter((id) => products.some((p) => p.id === id)),
  };
}

export function storeLists(uid, { cart, saved }) {
  const suffix = uid ? ":" + uid : "";
  saveList(
    "cart" + suffix,
    cart.map(({ id, quantity }) => ({ id, quantity })),
  );
  saveList("saved" + suffix, saved);
}
