import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../components/context/hooks";
import ProductCard from "../components/ProductCard";
import Comparison from "../components/Comparison";
import ListeningRoom from "../components/ListeningRoom";
import Sleeve from "../components/Sleeve";
import Icon from "../components/Icon";
import products, { genres, money, selectRecords } from "../data/products";

const picks = products.filter((p) => p.preview);

export default function Home({ savedOnly = false }) {
  const { cart, change, saved } = useCart();
  const [genre, setGenre] = useState("All");
  const [sort, setSort] = useState("featured");
  const [query, setQuery] = useState("");
  const [detail, setDetail] = useState(null);
  const [compare, setCompare] = useState(false);
  const [notice, setNotice] = useState("");
  const [playing, setPlaying] = useState(false);
  const [audioError, setAudioError] = useState(false);
  const player = useRef(null);
  const dialog = useRef(null);
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);
  const [record, setRecord] = useState(picks[0]);
  const sound = useRef(null);
  useEffect(
    () => () => {
      sound.current?.context.close();
    },
    [],
  );
  const items = selectRecords({ genre, query, sort, cart, saved, savedOnly });

  function selectRecord(next) {
    if (record === next) return;
    const audio = player.current;
    audio.pause();
    setPlaying(false);
    audio.src = next.preview;
    setAudioError(false);
    setRecord(next);
  }

  async function togglePlay(next) {
    const audio = player.current;
    if (next === record && !audio.paused) return audio.pause();
    selectRecord(next);
    // Only create the audio graph in response to a user gesture.
    if (!sound.current && window.AudioContext) {
      try {
        const context = new AudioContext();
        const analyser = context.createAnalyser();
        analyser.fftSize = 512;
        context.createMediaElementSource(audio).connect(analyser);
        analyser.connect(context.destination);
        sound.current = { context, analyser };
      } catch {
        // The native audio player also works without a visualizer.
      }
    }
    sound.current?.context.resume().catch(() => {});
    try {
      setAudioError(false);
      await audio.play();
    } catch (error) {
      if (error.name !== "AbortError") setAudioError(true);
    }
  }
  function view(product, compareMode = false) {
    if (record !== product || compareMode) player.current.pause();
    setDetail(product);
    setCompare(compareMode);
    dialog.current.showModal();
  }
  function add(product) {
    change(product, 1);
    dialog.current.close();
    setNotice(product.title + " added");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setNotice(""), 3500);
  }
  const full = cart.some((row) => row.id === detail?.id && row.quantity >= 99);
  const preview = (product, hero = false) => (
    <button
      type="button"
      className="listen"
      onClick={() => {
        togglePlay(product);
        if (hero)
          document.getElementById("listening-room")?.scrollIntoView({
            behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
              .matches
              ? "instant"
              : "smooth",
            block: "center",
          });
      }}
    >
      <span>
        <Icon name={playing && product === record ? "pause" : "play"} filled />
      </span>
      {audioError && product === record
        ? "Retry preview"
        : playing && product === record
          ? "Pause preview"
          : "Preview " + product.title}
    </button>
  );
  return (
    <>
      <audio
        ref={player}
        src={picks[0].preview}
        preload="none"
        onPlaying={() => setPlaying(true)}
        onError={() => {
          setPlaying(false);
          setAudioError(true);
        }}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
      />
      {!savedOnly && (
        <section className="hero">
          <div className="wrap">
            <div className="eyebrow">Independent vinyl store</div>
            <h1>
              Find your <em>sound.</em>
            </h1>
            <div className="actions">
              <a className="btn gold" href="#records">
                Browse records
              </a>
              {preview(record, true)}
            </div>
          </div>
        </section>
      )}
      {!savedOnly && (
        <ListeningRoom
          records={picks}
          record={record}
          playing={playing}
          sound={sound}
          player={player}
          error={audioError}
          onPlay={togglePlay}
          onSelect={selectRecord}
          onAdd={add}
          onView={view}
        />
      )}
      <section id="records" className="wrap collection">
        <div className="toolbar">
          {savedOnly ? <h1>Saved records</h1> : <h2>The collection</h2>}
          <label className="search">
            <Icon name="search" />
            <input
              type="search"
              placeholder="Search artist or album"
              aria-label="Search records"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <label className="sort">
            <select
              aria-label="Sort records"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="featured">Featured</option>
              {!savedOnly && <option value="personal">For you</option>}
              <option value="new">Newest</option>
              <option value="low">Price · low to high</option>
              <option value="high">Price · high to low</option>
            </select>
            <Icon name="down" />
          </label>
        </div>
        {!savedOnly && (
          <div className="filters" role="group" aria-label="Genre">
            {genres.map((g) => (
              <button
                key={g}
                aria-pressed={genre === g}
                onClick={() => setGenre(g)}
              >
                {g}
              </button>
            ))}
          </div>
        )}
        {sort === "personal" && (
          <p className="personal">
            {saved.length || cart.length
              ? "Similar records come first, based on genres you’ve saved or added to your cart."
              : "Save a record or add one to your cart to see similar releases first."}
          </p>
        )}
        <div className="grid">
          {items.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onView={view}
              onAdd={add}
              onCompare={(p) => view(p, true)}
            />
          ))}
        </div>
        {!items.length && (
          <div className="empty">
            {savedOnly && !saved.length ? (
              <>
                <Icon name="heart" />
                <p>Tap a heart to save a record here.</p>
                <Link className="btn" to="/">
                  Explore the collection
                </Link>
              </>
            ) : (
              <>
                <p>No records match this search.</p>
                <button
                  className="btn"
                  onClick={() => {
                    setQuery("");
                    setGenre("All");
                  }}
                >
                  Clear filters
                </button>
              </>
            )}
          </div>
        )}
      </section>
      <dialog
        ref={dialog}
        aria-label={compare ? "Compare records" : "Record details"}
        onClose={() => {
          setDetail(null);
          if (savedOnly) player.current?.pause();
        }}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <button
          className="circle close"
          aria-label="Close dialog"
          onClick={() => dialog.current.close()}
        >
          <Icon name="close" />
        </button>
        {detail &&
          (compare ? (
            <Comparison first={detail} onAdd={add} />
          ) : (
            <div className="detail">
              <div className="photo">
                <Sleeve record={detail} />
              </div>
              <div className="detail-copy">
                <p>
                  {detail.genre} · {detail.year}
                </p>
                <h2>{detail.title}</h2>
                <h3>{detail.artist}</h3>
                <p>{detail.description}</p>
                <p className="pressing">
                  {detail.format} · {detail.rpm} RPM · {detail.finish}
                </p>
                {detail.preview && preview(detail)}
                <button
                  className="btn"
                  disabled={full}
                  onClick={() => add(detail)}
                >
                  {full
                    ? "Cart limit reached"
                    : "Add to cart · " + money(detail.price)}
                </button>
              </div>
            </div>
          ))}
      </dialog>
      {notice && (
        <div className="notice" role="status">
          <Icon name="check" />
          {notice}
          <Link to="/cart">View cart</Link>
        </div>
      )}
    </>
  );
}
