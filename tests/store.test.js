import test from "node:test";
import assert from "node:assert/strict";
import products, {
  genres,
  linkedRecord,
  selectRecords,
} from "../src/data/products.js";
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

const [amber, blue] = products;

test("repeated adds update one row and the total item count", () => {
  let cart = changeQuantity([], amber, 1);
  cart = changeQuantity(cart, amber, 1);
  cart = changeQuantity(cart, blue, 1);
  assert.equal(cart.length, 2);
  assert.deepEqual(totals(cart), { count: 3, total: 6497 });
  cart = changeQuantity(cart, blue, -1);
  assert.equal(cart.length, 1);
  assert.deepEqual(totals(cart), { count: 2, total: 3998 });
});

test("legacy names and cached prices are replaced from the catalogue", () => {
  const rows = restoreCart([
    { id: 101, name: "Old name", quantity: 3, price: 1 },
  ]);
  assert.deepEqual(rows, [{ ...amber, quantity: 3 }]);
});

test("unknown, malformed and duplicate items do not corrupt totals", () => {
  const rows = restoreCart([
    null,
    { id: 102, quantity: -1 },
    { id: 101, quantity: 2 },
    { id: 101, quantity: 1 },
    { id: 103, quantity: 0.5 },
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
  const cart = restoreCart([{ id: 102, quantity: 101 }]);
  assert.equal(changeQuantity(cart, blue, 1)[0].quantity, 99);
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
      "card",
      "netbanking",
      "upi",
      "wallet",
      "emi",
      "cardless_emi",
      "paylater",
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
  const guest = {
    cart: restoreCart([{ id: 101, quantity: 4 }]),
    saved: [101, 102],
  };
  const account = {
    cart: restoreCart([
      { id: 101, quantity: 3 },
      { id: 102, quantity: 1 },
    ]),
    saved: [102, 103],
  };
  const merged = mergeLists(account, guest);
  assert.deepEqual(merged.saved, [101, 102, 103]);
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
    storeLists("one", { cart: [{ ...blue, quantity: 2 }], saved: [101] });
    assert.equal(loadLists("one").cart[0].quantity, 2);
    assert.deepEqual(loadLists(null), { cart: [], saved: [] });
    assert.deepEqual(loadLists("two"), { cart: [], saved: [] });
    assert.equal(data.get("cart:one"), '[{"id":102,"quantity":2}]');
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

test("only vinyl releases are available and old electronics are never substituted", () => {
  assert.equal(products.length, 9);
  assert.equal(new Set(products.map((row) => row.id)).size, 9);
  assert.ok(
    products.every(
      (p) => p.artist && p.genre && p.finish && p.format.includes("″") && p.rpm,
    ),
  );
  assert.deepEqual(
    restoreCart([1, 2, 3].map((id) => ({ id, quantity: 1 }))),
    [],
  );
});

test("artist search, genre and sort work together without modifying the catalogue", () => {
  assert.deepEqual(selectRecords({ query: "meRCer" }), [blue]);
  assert.deepEqual(selectRecords({ genre: "Jazz", query: "amber" }), []);
  assert.deepEqual(
    selectRecords({ genre: "Jazz", sort: "low" }).map((p) => p.id),
    [106, 102],
  );
  assert.equal(selectRecords({ sort: "new" })[0].year, 2026);
  assert.equal(genres.length, 6);
  assert.equal(products[0], amber);
});

test("For you promotes other records in saved and cart genres", () => {
  assert.equal(
    selectRecords({ saved: [101], sort: "personal" })[0].title,
    "Velvet Sun",
  );
  assert.equal(
    selectRecords({ cart: [blue], sort: "personal" })[0].title,
    "Still Water",
  );
  assert.deepEqual(selectRecords({ saved: [101], savedOnly: true }), [amber]);
});

test("all record covers and preview files are present", async () => {
  const { existsSync } = await import("node:fs");
  for (const record of products) {
    for (const url of [record.image, record.preview].filter(Boolean)) {
      assert.ok(existsSync(new URL("../public" + url, import.meta.url)), url);
    }
  }
});

test("the listening room has three distinct previews with a dial colour and timer", () => {
  const picks = products.filter((record) => record.preview);
  assert.equal(picks[0], amber);
  assert.equal(picks.length, 3);
  assert.equal(
    new Set(picks.map((record) => record.preview)).size,
    picks.length,
  );
  for (const record of picks) {
    assert.match(record.tint, /^#[a-f0-9]{6}$/i);
    assert.ok(record.seconds > 0 && record.seconds < 60);
  }
});

test("each album has a unique link and invalid links leave the shop open", () => {
  for (const record of products) {
    assert.equal(linkedRecord("?record=" + record.slug), record);
  }
  assert.equal(linkedRecord("?record=unknown"), undefined);
  assert.equal(linkedRecord("?x=0&record=blue-room"), blue);
  assert.equal(linkedRecord(""), undefined);
});

test("adding multiple copies updates quantity and subtotal up to the per-record limit", () => {
  assert.equal(changeQuantity([], amber, 105)[0].quantity, 99);
  assert.deepEqual(changeQuantity([], amber, 1.5), []);
  let cart = changeQuantity([], amber, 3);
  assert.deepEqual(totals(cart), { count: 3, total: 5997 });
  cart = changeQuantity(cart, amber, 96);
  assert.equal(changeQuantity(cart, amber, 1)[0].quantity, 99);
});
