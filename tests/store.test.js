import test from "node:test";
import assert from "node:assert/strict";
import products from "../src/data/products.js";
import {
  changeQuantity,
  readList,
  restoreCart,
  totals,
  loadLists,
  mergeLists,
  storeLists,
} from "../src/data/cart.js";
import { startTestPayment } from "../src/data/checkout.js";

const [headphones, watch] = products;

test("repeated adds update one row and the total item count", () => {
  let cart = changeQuantity([], headphones, 1);
  cart = changeQuantity(cart, headphones, 1);
  cart = changeQuantity(cart, watch, 1);
  assert.equal(cart.length, 2);
  assert.deepEqual(totals(cart), { count: 3, total: 6997 });
  cart = changeQuantity(cart, watch, -1);
  assert.equal(cart.length, 1);
  assert.deepEqual(totals(cart), { count: 2, total: 3998 });
});

test("legacy names and cached prices are replaced from the catalogue", () => {
  const rows = restoreCart([
    { id: 1, name: "Old name", quantity: 3, price: 1 },
  ]);
  assert.deepEqual(rows, [{ ...headphones, quantity: 3 }]);
});

test("unknown, malformed and duplicate items do not corrupt totals", () => {
  const rows = restoreCart([
    null,
    { id: 2, quantity: -1 },
    { id: 1, quantity: 2 },
    { id: 1, quantity: 1 },
    { id: 3, quantity: 0.5 },
    { id: 88, quantity: 3 },
  ]);
  assert.deepEqual(totals(rows), { count: 2, total: 3998 });
});

test("damaged storage falls back to an empty cart", () => {
  const prior = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: { getItem: () => "{" },
  });
  try {
    assert.deepEqual(readList("cart"), []);
  } finally {
    if (prior) Object.defineProperty(globalThis, "localStorage", prior);
    else delete globalThis.localStorage;
  }
});

test("quantity limit applies to restored and updated carts", () => {
  const cart = restoreCart([{ id: 2, quantity: 101 }]);
  assert.equal(changeQuantity(cart, watch, 1)[0].quantity, 99);
});

test("checkout refuses live keys and missing identity", () => {
  assert.throws(() =>
    startTestPayment("rzp_live_example", "demo@example.com", 100),
  );
  assert.throws(() => startTestPayment("rzp_test_example", "", 100));
});

test("Razorpay stub receives paise and distinguishes dismissal from success", async () => {
  let options;
  globalThis.window = {
    Razorpay: class {
      constructor(config) {
        options = config;
      }
      open() {}
    },
  };
  try {
    const start = () =>
      startTestPayment("rzp_test_example", "demo@example.com", 1999);
    const cancelled = start();
    assert.equal(options.amount, 199900);
    assert.equal(options.currency, "INR");
    assert.equal(options.name, "Amplify");
    assert.deepEqual(options.config.display.sequence, [
      "card", "netbanking", "upi", "wallet", "emi", "cardless_emi", "paylater",
    ]);
    assert.equal(options.config.display.preferences.show_default_blocks, true);
    assert.equal(options.config.display.hide, undefined);
    assert.equal(options.prefill.method, undefined);
    options.modal.ondismiss();
    assert.equal(await cancelled, null);
    const paid = start();
    options.handler({ razorpay_payment_id: "pay_example" });
    assert.equal(await paid, "pay_example");
    const invalid = start();
    options.handler({});
    await assert.rejects(invalid, /Missing payment reference/);
  } finally {
    delete globalThis.window;
  }
});

test("login merges guest quantities and deduplicates saved products", () => {
  const guest = { cart: restoreCart([{ id: 1, quantity: 4 }]), saved: [1, 2] };
  const account = {
    cart: restoreCart([
      { id: 1, quantity: 3 },
      { id: 2, quantity: 1 },
    ]),
    saved: [2, 3],
  };
  const merged = mergeLists(account, guest);
  assert.deepEqual(merged.saved, [1, 2, 3]);
  assert.equal(merged.cart[0].quantity, 7);
  assert.equal(merged.cart[1].quantity, 1);
  assert.equal(guest.cart[0].quantity, 4);
});

test("account data stays separate from guest and other local carts", () => {
  const prior = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  const data = new Map();
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      setItem: (key, value) => data.set(key, value),
      getItem: (key) => data.get(key),
    },
  });
  try {
    storeLists("one", { cart: [{ ...watch, quantity: 2 }], saved: [1] });
    assert.equal(loadLists("one").cart[0].quantity, 2);
    assert.deepEqual(loadLists(null), { cart: [], saved: [] });
    assert.deepEqual(loadLists("two"), { cart: [], saved: [] });
    assert.equal(data.get("cart:one"), '[{"id":2,"quantity":2}]');
  } finally {
    if (prior) Object.defineProperty(globalThis, "localStorage", prior);
    else delete globalThis.localStorage;
  }
});

test("Razorpay is not opened with a malformed amount or key", () => {
  for (const total of [0, -1, NaN, Infinity]) {
    assert.throws(() =>
      startTestPayment("rzp_test_example", "demo@example.com", total),
    );
  }
  assert.throws(() => startTestPayment("rzp_test_", "demo@example.com", 100));
});
