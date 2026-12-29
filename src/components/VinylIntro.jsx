import { useEffect, useRef } from "react";
import { createPress } from "./press";
import { introMotion } from "./introMotion";
import "./VinylIntro.css";

export default function VinylIntro({ onEnter }) {
  const stage = useRef(null);
  const canvas = useRef(null);
  const enter = useRef(null);

  useEffect(() => {
    const intro = stage.current;
    const surface = canvas.current;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) {
      onEnter();
      return;
    }
    let press;
    try {
      press = createPress(surface);
    } catch {
      // Some browsers block canvas access entirely. Keep the CSS version.
      press = null;
    }
    function fallback() {
      surface.style.visibility = "hidden";
      press = null;
    }
    const start = performance.now();
    let frame,
      exit,
      last = -100;
    let x = 0,
      y = 0,
      targetX = 0,
      targetY = 0;
    function move(e) {
      targetX = e.clientX / window.innerWidth - 0.5;
      targetY = 0.5 - e.clientY / window.innerHeight;
    }
    function scrollIn() {
      if (exit) return;
      exit = { at: performance.now(), from: window.scrollY };
      intro.classList.add("departing");
    }
    enter.current = scrollIn;
    function key(e) {
      if (e.key === "Escape") onEnter();
      if (e.key === "Enter" && e.target === document.body) scrollIn();
    }
    function tick(now) {
      const elapsed = Math.max(0, now - start);
      const height = intro.offsetHeight;
      if (motion.matches || window.scrollY >= height - 1) {
        onEnter();
        return;
      }
      if (elapsed > 4150 || window.scrollY > 2) scrollIn();
      let seconds = elapsed / 1000;
      if (exit) {
        const motion = introMotion(exit, height, window.scrollY, now);
        if (motion.top > window.scrollY) window.scrollTo(0, motion.top);
        if (motion.complete) {
          onEnter();
          return;
        }
        seconds = Math.max(seconds, motion.pressTime);
      }
      x += (targetX - x) * 0.1;
      y += (targetY - y) * 0.1;
      const progress = Math.min(1, Math.max(0, window.scrollY / height));
      intro.style.setProperty("--travel", progress);
      intro.style.setProperty("--lean", x * 17 + "deg");
      intro.style.setProperty("--pitch", y * 17 + "deg");
      if (press && now - last >= 1000 / 48) {
        press.draw(seconds, x, y);
        last = now;
      }
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    surface.addEventListener("webglcontextlost", fallback);
    window.addEventListener("pointermove", move);
    window.addEventListener("keydown", key);
    return () => {
      cancelAnimationFrame(frame);
      surface.removeEventListener("webglcontextlost", fallback);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("keydown", key);
      press?.dispose();
    };
  }, [onEnter]);

  return (
    <div
      className="opening"
      ref={stage}
      aria-label="Amplify opening"
      role="region"
    >
      <div className="opening-top">
        <span className="brand">
          <img src="/wave.svg" alt="" />
          Amplify
        </span>
        <button className="skip" onClick={onEnter}>
          Skip intro
        </button>
      </div>
      <button
        className="press-stage"
        onClick={() => enter.current?.()}
        aria-label="Enter the record store"
      >
        <span className="press-float" aria-hidden="true">
          <span className="press-surface">
            <span className="press-fallback" />
            <canvas ref={canvas} />
            <svg className="press-label" viewBox="0 0 200 200">
              <circle
                cx="100"
                cy="100"
                r="99"
                fill="#e9bf81"
                stroke="#111"
                strokeWidth="2"
              />
              <circle
                cx="100"
                cy="100"
                r="92"
                stroke="#3e301e"
                strokeWidth="1"
                fill="none"
              />
              <path
                d="M82 36v8m7-14v20m7-24v28m7-19v10m7-16v22m7-15v8"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <text
                x="100"
                y="79"
                textAnchor="middle"
                fontSize="20"
                letterSpacing="4"
                fontWeight="bold"
              >
                AMPLIFY
              </text>
              <g textAnchor="middle" fontSize="11" fontFamily="monospace">
                <text x="47" y="104">
                  SIDE A
                </text>
                <text x="152" y="104">
                  33⅓ RPM
                </text>
                <text x="100" y="158" letterSpacing="2">
                  STEREO
                </text>
              </g>
              <text
                x="100"
                y="136"
                textAnchor="middle"
                fontFamily="Georgia,serif"
                fontStyle="italic"
                fontSize="18"
              >
                Amber Hours
              </text>
              <circle
                cx="100"
                cy="100"
                r="6"
                fill="#fff"
                stroke="#352811"
                strokeWidth="1.5"
              />
            </svg>
          </span>
        </span>
        <span className="scroll-cue">Scroll to enter</span>
      </button>
      <div className="opening-notes" aria-hidden="true">
        <span>AMP–001 &nbsp; / &nbsp; Side A</span>
        <span>12″ LP &nbsp; / &nbsp; 33⅓ RPM</span>
      </div>
    </div>
  );
}
