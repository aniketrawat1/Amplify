import { useState } from "react";
import { auth } from "../firebase/firebase";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
} from "firebase/auth";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../components/context/hooks";

const messages = {
  "auth/email-already-in-use": "That email is registered. Try signing in.",
  "auth/invalid-credential": "Check your email and password and try again.",
  "auth/invalid-email": "Enter a valid email address.",
  "auth/weak-password": "Please choose a stronger password.",
  "auth/popup-closed-by-user": "Google sign-in was cancelled.",
  "auth/popup-blocked": "Allow pop-ups to continue with Google.",
  "auth/unauthorized-domain":
    "Google sign-in is unavailable on this domain. Use email and password instead.",
  "auth/operation-not-allowed": "This sign-in method is disabled in Firebase.",
  "auth/too-many-requests": "Too many attempts. Please try again later.",
  "auth/network-request-failed":
    "Unable to reach Firebase. Check your connection and try again.",
};

export default function Login() {
  const [register, setRegister] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const { user, loading } = useAuth();
  const destination = useLocation().state?.from === "/cart" ? "/cart" : "/";
  // The auth observer owns the redirect so the cart receives the signed-in user first.
  if (user) return <Navigate to={destination} replace />;
  if (!auth)
    return (
      <section className="panel login">
        <h1>Sign in</h1>
        <p role="alert">
          Firebase sign-in is unavailable on this build. The store owner needs
          to configure Firebase.
        </p>
        <Link className="link" to={destination}>
          Go back
        </Link>
      </section>
    );

  async function login(event) {
    event?.preventDefault();
    if (pending || loading) return;
    setPending(true);
    setError("");
    try {
      if (event) {
        const values = new FormData(event.currentTarget);
        const action = register
          ? createUserWithEmailAndPassword
          : signInWithEmailAndPassword;
        await action(auth, values.get("email").trim(), values.get("password"));
      } else {
        await signInWithPopup(auth, new GoogleAuthProvider());
      }
    } catch (err) {
      setError(messages[err.code] || "Unable to continue. Please try again.");
      setPending(false);
    }
  }

  return (
    <section className="panel login">
      <h1>{register ? "Create account" : "Sign in"}</h1>
      <p>
        {destination === "/cart"
          ? "Return to your cart for Razorpay test checkout."
          : "Welcome to Amplify."}
      </p>
      <form onSubmit={login}>
        <label>
          Email
          <input name="email" type="email" autoComplete="email" required />
        </label>
        <label>
          Password
          <input
            name="password"
            type="password"
            autoComplete={register ? "new-password" : "current-password"}
            required
            minLength={6}
          />
        </label>
        {register && (
          <p className="help">
            Use at least six characters. This creates a Firebase account for the
            store.
          </p>
        )}
        {error && (
          <p className="help" role="alert">
            {error}
          </p>
        )}
        <button className="btn" disabled={loading || pending}>
          {pending ? "Please wait…" : register ? "Create account" : "Sign in"}
        </button>
      </form>
      <button
        className="btn outline google"
        disabled={loading || pending}
        onClick={() => login()}
      >
        Continue with Google
      </button>
      <button
        className="link"
        disabled={pending}
        onClick={() => {
          setRegister(!register);
          setError("");
        }}
      >
        {register ? "Already registered? Sign in" : "Create a new account"}
      </button>
    </section>
  );
}
