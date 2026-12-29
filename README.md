# Amplify · Vinyl record store

A record shop built with React, Vite, React Router and plain CSS. All nine releases, artists, pressing details and prices are fictional demo listings. Search by artist or album, filter by genre, compare pressings, and save records. The For you sort recommends similar genres based on cart and saved items in this browser. Firebase Authentication handles accounts. Checkout uses Razorpay test mode.

![Amplify record player](public/images/hero.webp)

## Record details

Open a cover to switch between the sleeve and vinyl, save a record or select multiple copies. The button shows the total for the copies being added. Each record has a direct link such as `/?record=blue-room`. Opening one skips the intro. Back from a record opened in the shop restores the collection with the active filters.

## Opening animation

On a fresh homepage visit, a WebGL fragment shader turns a pool of liquid gold into a grooved record. The pointer changes the reflections. The gold label spins at 33⅓ RPM. The page glides into the shop after about four seconds, or sooner on tap or scroll. Skip intro and Escape go straight to the store. The intro stays silent.

The animation has a CSS fallback using a still rendered from the shader. Reduced motion, direct section links, and visits to other routes bypass the opening. Returning from the cart keeps the store in view.

## Run locally

Use Node.js 22.12+ or Node.js 24 and npm.

1. Run `npm ci`.
2. Copy `.env.example` to `.env.local`. Supply the four Firebase web app values from Project settings and the **test key ID** from Razorpay. Use the same values as the hosted build to share its Firebase project and Razorpay test account.
3. In Firebase Authentication, enable Email/Password and Google. Add the local and deployed hostnames under Settings → Authorized domains for Google sign-in.
4. Run `npm run dev` and use the URL printed by Vite.

Vite embeds all `VITE_` values in the browser. Only use public configuration. Never put a Razorpay key secret, private credential or service account file in this app. Set the same build variables on a new host before building. The catalogue remains accessible when configuration is missing. Checkout stays disabled and reports missing configuration.

## Try the checkout

Add two copies of Amber Hours and one of Blue Room. The header should show three items and the cart should total ₹6,497. Choose **Sign in to check out** and sign in or register. The app returns to the cart. Choose **Pay ₹6,497 with Razorpay**. Use only test details. Dismissing Checkout preserves the cart. A test success callback shows the payment reference and clears the cart.

Checkout requests cards, netbanking, UPI, wallets, EMI, cardless EMI and Pay Later. Other eligible Razorpay methods remain visible. The display sequence cannot activate payment methods. Check **Account & Settings → Payment Methods** in the Razorpay dashboard if your account only offers UPI. Run `npm run payments:check` to inspect the configured test account without starting a payment.

This is a frontend demonstration. No real money is collected. The reference is a client-side test result. There is no merchant order database, order creation on a server, signature verification or fulfillment. A production checkout would need to authenticate the buyer, recalculate prices, create Razorpay orders and verify payments on a trusted server before recording paid orders.

## Where data lives

- Firebase Authentication stores user accounts. The Firebase SDK manages sign-in persistence. The store does not save passwords in its own storage.
- Product details and prices come from `src/data/products.js`. The product images ship with the app.
- Cart quantities and saved product IDs use browser local storage. Guest items merge into the current account at sign-in. Account lists are kept separately by Firebase UID for this browser and origin. They do not sync between devices. Clearing site data removes them. Anyone with local access to the browser can inspect these lists.
- Razorpay Checkout receives the test amount in paise and the signed-in email for prefill. Test payment activity is available through Razorpay's test dashboard. The store keeps the returned reference only in the current cart page's React state.

## Checks and deployment

```sh
npm test
npm run lint
npm run build
npm run preview
```

The Node tests cover cart quantities, account separation, restored data and a Razorpay test double. They do not contact a payment provider.

Deploy `dist` at the site root. The build creates direct entries for the cart, saved items and login pages. A Netlify redirect rule is included.

Built by [Aniket Rawat](https://github.com/aniketrawat1). Album covers and the turntable image were AI-generated for the demo. The Listening Room features original AI-generated instrumental excerpts for Amber Hours, Blue Room and Soft Static. Swipe the sleeves or use the previous and next controls to switch records. Playback starts on request.
