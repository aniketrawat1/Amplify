import { useState } from "react";
import { auth } from "../firebase/firebase";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
} from "firebase/auth";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../components/context/hooks";

export default function Login() {
  const [register, setRegister] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();
  const destination = useLocation().state?.from === "/cart" ? "/cart" : "/";
  if (!auth || user) return <Navigate to={destination} replace />;

  async function login(event) {
    event?.preventDefault();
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
      navigate(destination, { replace: true });
    } catch (err) {
      setError(
        {
          "auth/email-already-in-use":
            "That email is registered. Try signing in.",
          "auth/invalid-credential":
            "Check your email and password and try again.",
          "auth/popup-closed-by-user": "Google sign-in was cancelled.",
        }[err.code] ||
          "Unable to continue. Check your connection or try another sign-in method.",
      );
    } finally {
      setPending(false);
    }
  }
  return (
    <section className="panel login">
      <h1>{register ? "Create account" : "Sign in"}</h1>
      <p>
        {destination === "/cart"
          ? "Continue to your cart for test checkout."
          : "Welcome to Sonora."}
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
        <button className="btn" disabled={pending}>
          {register ? "Create account" : "Sign in"}
        </button>
      </form>
      <button
        className="btn outline"
        disabled={pending}
        onClick={() => login()}
      >
        Continue with Google
      </button>
      {error && <p role="alert">{error}</p>}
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
