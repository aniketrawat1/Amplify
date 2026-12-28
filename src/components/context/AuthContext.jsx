import { useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "../../firebase/firebase";
import { AuthContext } from "./hooks";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(auth));

  useEffect(() => {
    if (!auth) return;
    return onAuthStateChanged(
      auth,
      (next) => {
        setUser(next);
        setLoading(false);
      },
      () => setLoading(false),
    );
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, loading, logout: () => signOut(auth) }}
    >
      {children}
    </AuthContext.Provider>
  );
}
