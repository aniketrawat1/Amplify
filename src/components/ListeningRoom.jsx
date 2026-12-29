import { useEffect, useRef } from "react";
import { money } from "../data/products";
import { useCart } from "./context/hooks";
import Icon from "./Icon";
import "./ListeningRoom.css";

const ticks = Array.from({ length: 120 }, (_, i) => i);
const time = (seconds) => "0:" + String(Math.floor(seconds)).padStart(2, "0");

function Dial({ record, player, sound, playing }) {
  const bars = useRef(null);
  const progress = useRef(null);
  const elapsed = useRef(null);

  useEffect(() => {
    const audio = player.current;
    const lines = bars.current.children;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    function clock() {
      const duration = audio.duration || record.seconds;
      const position = audio.ended ? 0 : audio.currentTime;
      elapsed.current.textContent = time(position);
      progress.current.style.strokeDashoffset = 1 - position / duration;
    }
    clock();
    audio.addEventListener("timeupdate", clock);
    const analyser = sound.current?.analyser;
    let frame;
    if (playing && analyser) {
      const bins = new Uint8Array(analyser.frequencyBinCount);
      function draw() {
        if (!motion.matches) {
          analyser.getByteFrequencyData(bins);
          ticks.forEach((i) => {
            const bin = Math.round(1.09 ** Math.abs(60 - i));
            lines[i].setAttribute("y2", 32 - 27 * (bins[bin] / 255) ** 2);
          });
        }
        frame = requestAnimationFrame(draw);
      }
      draw();
    }
    return () => {
      audio.removeEventListener("timeupdate", clock);
      cancelAnimationFrame(frame);
      ticks.forEach((i) => lines[i].setAttribute("y2", i % 5 ? 33 : 25));
    };
  }, [playing, record, player, sound]);

  return (
    <div className="platter" aria-hidden="true">
      <div className="wax" style={{ "--wax": record.colour }}>
        <div
          className="label-art"
          key={record.id}
          style={{ backgroundImage: "url(" + record.image + ")" }}
        />
      </div>
      <svg viewBox="0 0 500 500" fill="none" stroke="currentColor">
        <circle cx="250" cy="250" r="202" opacity=".3" />
        <circle
          ref={progress}
          cx="250"
          cy="250"
          r="202"
          pathLength="1"
          strokeDasharray="1"
          strokeDashoffset="1"
          strokeWidth="3"
          transform="rotate(-90 250 250)"
        />
        <g ref={bars}>
          {ticks.map((i) => (
            <line
              key={i}
              x1="250"
              x2="250"
              y1="40"
              y2={i % 5 ? 33 : 25}
              transform={`rotate(${i * 3} 250 250)`}
            />
          ))}
        </g>
      </svg>
      <div className="readout">
        <span ref={elapsed}>0:00</span> / {time(record.seconds)}
      </div>
    </div>
  );
}

export default function ListeningRoom({
  records,
  record,
  playing,
  player,
  sound,
  error,
  onPlay,
  onSelect,
  onView,
  onAdd,
}) {
  const { saved, toggleSaved, cart } = useCart();
  const start = useRef(null);
  const index = records.indexOf(record);
  const full = cart.some((row) => row.id === record.id && row.quantity >= 99);
  const favorite = saved.includes(record.id);
  function step(by) {
    onSelect(records[(index + by + records.length) % records.length]);
  }
  function release(event) {
    const origin = start.current;
    start.current = null;
    if (!origin || origin.id !== event.pointerId) return;
    const dx = event.clientX - origin.x;
    if (
      Math.abs(dx) > 30 &&
      Math.abs(dx) > Math.abs(event.clientY - origin.y)
    ) {
      step(dx < 0 ? 1 : -1);
    } else if (Math.hypot(dx, event.clientY - origin.y) < 8) {
      const cover = event.currentTarget
        .querySelector(".front")
        .getBoundingClientRect();
      if (origin.x < cover.left) step(-1);
      else if (origin.x > cover.right) step(1);
      else onView(record);
    }
  }
  return (
    <section
      id="listening-room"
      aria-labelledby="room-heading"
      style={{ "--tint": record.tint }}
      data-playing={playing}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") step(-1);
        if (event.key === "ArrowRight") step(1);
      }}
    >
      <div className="wrap">
        <div className="room-head">
          <h2 id="room-heading">
            The listening <em>room</em>
          </h2>
          <div className="room-count">
            <span>Swipe sleeves</span>0{index + 1} / 0{records.length}
          </div>
        </div>
        <div className="studio">
          <div className="deck">
            <Dial
              record={record}
              player={player}
              sound={sound}
              playing={playing}
            />
            <div className="transport">
              <button aria-label="Previous record" onClick={() => step(-1)}>
                <svg viewBox="0 0 24 24">
                  <path d="M4 4h2v16H4zM20 4 7 12l13 8Z" />
                </svg>
              </button>
              <button
                className="spin"
                onClick={() => onPlay(record)}
                aria-label={(playing ? "Pause " : "Play ") + record.title}
              >
                <Icon name={playing ? "pause" : "play"} filled />
              </button>
              <button aria-label="Next record" onClick={() => step(1)}>
                <svg viewBox="0 0 24 24">
                  <path d="M18 4h2v16h-2zM4 4l13 8-13 8Z" />
                </svg>
              </button>
            </div>
            {error && (
              <p role="alert">Preview unavailable. Press play to retry.</p>
            )}
          </div>
          <div
            className="crate"
            title="Swipe to change records or select a cover for details"
            onPointerDown={(e) => {
              if (!e.isPrimary || e.button !== 0) return;
              start.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerUp={release}
            onPointerCancel={() => {
              start.current = null;
            }}
          >
            {records.map((p, i) => (
              <img
                key={p.id}
                src={p.image}
                alt={record === p ? p.title + " sleeve" : ""}
                draggable="false"
                className={
                  ["front", "after", "before"][
                    (i - index + records.length) % records.length
                  ]
                }
              />
            ))}
          </div>
          <div className="room-info">
            <div aria-live="polite" aria-atomic="true">
              <h3>
                <button onClick={() => onView(record)}>{record.title}</button>
              </h3>
              <p>
                {record.artist} · {record.genre} · {record.rpm} RPM
              </p>
            </div>
            <div className="room-shop">
              <button
                className="btn"
                disabled={full}
                onClick={() => onAdd(record)}
              >
                {full
                  ? "Cart limit reached"
                  : "Add to cart · " + money(record.price)}
              </button>
              <button
                aria-label={"Save featured " + record.title}
                aria-pressed={favorite}
                onClick={() => toggleSaved(record.id)}
              >
                <Icon name="heart" filled={favorite} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
