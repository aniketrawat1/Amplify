import { loadEnv } from "vite";
import { isTestKey, paymentMethods } from "../src/data/checkout.js";

const key = loadEnv("production", process.cwd()).VITE_RAZORPAY_KEY_ID;
if (!isTestKey(key)) throw new Error("Set VITE_RAZORPAY_KEY_ID to a test key ID.");

const response = await fetch("https://api.razorpay.com/v1/methods", {
  headers: { Authorization: "Basic " + Buffer.from(key + ":").toString("base64") },
  signal: AbortSignal.timeout(15000),
});
if (!response.ok) throw new Error("Razorpay method check failed (HTTP " + response.status + ").");
const methods = await response.json();
console.log("Razorpay test account · final eligibility depends on the order");
for (const { code, label } of paymentMethods) {
  const value = methods[code];
  const status = value === undefined ? "Not reported" :
    value === true || (value && typeof value === "object" && Object.keys(value).length > 0)
      ? "Enabled" : "Unavailable";
  console.log(label.padEnd(24), status);
}
