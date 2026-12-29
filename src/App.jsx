import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { linkedRecord } from "./data/products";
import VinylIntro from "./components/VinylIntro";
import Header from "./components/Header";
import Home from "./pages/Home";
import Cart from "./pages/Cart";
import Login from "./pages/Login";

export default function App() {
  const { pathname, hash, search } = useLocation();
  const [intro, setIntro] = useState(
    () =>
      pathname === "/" &&
      !hash &&
      !linkedRecord(search) &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const store = useRef(null);
  const afterIntro = useRef(null);
  const enter = useCallback(() => {
    afterIntro.current = Math.max(
      0,
      -store.current.getBoundingClientRect().top,
    );
    setIntro(false);
  }, []);

  useLayoutEffect(() => {
    if (intro || afterIntro.current === null) return;
    window.scrollTo(0, afterIntro.current);
    afterIntro.current = null;
    store.current.focus({ preventScroll: true });
  }, [intro]);

  useEffect(() => {
    if (window.location.hash) {
      document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname]);
  return (
    <>
      {intro && <VinylIntro onEnter={enter} />}
      <div ref={store} tabIndex={-1} className="store-start" inert={intro}>
        <Header />
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/saved" element={<Home key="saved" savedOnly />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/login" element={<Login />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <footer className="wrap">
          <span>Amplify · Vinyl demo</span>
          <span>Built by Aniket Rawat</span>
        </footer>
      </div>
    </>
  );
}
