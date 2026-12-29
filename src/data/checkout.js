// Prioritise cards and banks without excluding any other eligible method.
// Razorpay applies the merchant's activation status and the order's eligibility.
export const paymentMethods = [
  { code: "card", label: "Credit or debit card" },
  { code: "netbanking", label: "Netbanking" },
  { code: "upi", label: "UPI" },
  { code: "wallet", label: "Wallets" },
  { code: "emi", label: "EMI" },
  { code: "cardless_emi", label: "Cardless EMI" },
  { code: "paylater", label: "Pay Later" },
];

export function isTestKey(key) {
  return /^rzp_test_[A-Za-z0-9]+$/.test(key);
}

export function startTestPayment(key, email, total) {
  const amount = total * 100;
  if (
    !isTestKey(key) ||
    !email ||
    !Number.isSafeInteger(amount) ||
    amount <= 0
  ) {
    throw new Error("Test checkout is unavailable.");
  }
  return new Promise((resolve, reject) => {
    function open() {
      try {
        const payment = new window.Razorpay({
          key,
          amount,
          currency: "INR",
          name: "Amplify",
          description: "Test checkout",
          config: {
            display: {
              sequence: paymentMethods.map(({ code }) => code),
              preferences: { show_default_blocks: true },
            },
          },
          prefill: { email },
          theme: { color: "#1c1b19" },
          handler: (response) => {
            if (response?.razorpay_payment_id)
              resolve(response.razorpay_payment_id);
            else reject(new Error("Missing payment reference."));
          },
          modal: { ondismiss: () => resolve(null) },
        });
        payment.open();
      } catch (error) {
        reject(error);
      }
    }
    if (window.Razorpay) return open();
    const script = document.createElement("script");
    const timeout = setTimeout(() => {
      script.onload = null;
      script.remove();
      reject(new Error("Checkout timed out."));
    }, 15000);
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => {
      clearTimeout(timeout);
      open();
    };
    script.onerror = () => {
      clearTimeout(timeout);
      script.remove();
      reject(new Error("Checkout failed to load."));
    };
    document.head.appendChild(script);
  });
}
