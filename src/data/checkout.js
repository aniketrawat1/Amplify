export function startTestPayment(key, email, total) {
  if (!key?.startsWith("rzp_test_") || !email || total <= 0) {
    throw new Error("Test checkout is unavailable.");
  }
  return new Promise((resolve, reject) => {
    function open() {
      try {
        const payment = new window.Razorpay({
          key,
          amount: total * 100,
          currency: "INR",
          name: "Sonora",
          description: "Test order",
          prefill: { email },
          handler: () => resolve(true),
          modal: { ondismiss: () => resolve(false) },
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
