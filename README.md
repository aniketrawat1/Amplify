# Sonora · React e-commerce cart

A small electronics shop built with React, Vite, React Router and plain CSS. I used this project to explore how product browsing, saved items, sign-in and checkout fit together.

![Sonora wireless headphones](public/images/hero.webp)

## Run the store

Use Node.js 22.12+ or Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. The default demo works without an account, API keys or a payment service. Filter by category, sort by price, select a product for details or tap the heart to save it.

Try adding two headphones and a watch. The header should show three items and the cart should total ₹6,997. Cancel a demo checkout to keep the items, or confirm it to see the receipt and clear the cart.

## How the cart works

- The catalogue in `src/data/products.js` supplies the names, prices in rupees and local images for each view.
- Cart and saved items are local to the current browser. The cart stores IDs and quantities, so it can rebuild older carts that used a different name field. Unavailable storage falls back to memory.
- The quantity limit is 99 per product. Decreasing from one removes that item.
- The demo creates no backend order and collects no real money. The receipt lasts until you leave the page.

## Optional sign-in and test payments

Copy `.env.example` to `.env.local` and restart Vite after changing settings. For a hosted build, configure the same variables in the hosting dashboard before building.

1. Fill in all four Firebase web app values. Enable Email/Password and Google in Firebase Authentication and authorize the host domain. With Firebase configured, checkout requires sign-in and returns to the cart.
2. Add a Razorpay **test key ID** starting with `rzp_test_` to enable the test popup after login. Without both services configured, checkout remains a simulation.
3. Use only public web configuration. Vite embeds `VITE_` values in the browser bundle. Keep key secrets and service account files out of the frontend and Git.

This is a portfolio demo. Real fulfillment would require a backend that verifies identity, calculates prices, creates orders and verifies payment signatures. The client callback only drives the test interface.

## Checks and deployment

```sh
npm test
npm run lint
npm run build
npm run preview
```

The Node tests cover cart quantities, totals, restored data, invalid payment settings and a Razorpay test double. They do not contact a payment provider.

Deploy the contents of `dist` at the site root. The build creates direct entries for the cart, saved items and login routes. A Netlify redirect rule is included.

Built by [Aniket Rawat](https://github.com/aniketrawat1). The hero, watch and speaker are AI-generated illustrations for the demo.
