import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useCart } from "../components/context/hooks";
import ProductCard from "../components/ProductCard";
import Comparison from "../components/Comparison";
import ListeningRoom from "../components/ListeningRoom";
import RecordDetail from "../components/RecordDetail";
import Icon from "../components/Icon";
import products, {
  genres,
  linkedRecord,
  selectRecords,
} from "../data/products";

const picks = products.filter((p) => p.preview);

export default function Home({ savedOnly = false }) {
  const { cart, change, saved } = useCart();
  const [genre, setGenre] = useState("All");
  const [sort, setSort] = useState("featured");
  const [query, setQuery] = useState("");
  const location = useLocation();
  const navigate = useNavigate();
  const [compare, setCompare] = useState(null);
  const detail = compare || linkedRecord(location.search);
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
  useLayoutEffect(() => {
    if (!detail) return;
    const modal = dialog.current;
    modal.showModal();
    modal.scrollTop = 0;
    return () => modal.close();
  }, [detail]);

  useEffect(() => {
    if ((detail && (compare || record !== detail)) || (!detail && savedOnly)) {
      player.current.pause();
    }
  }, [detail, record, compare, savedOnly]);

  // Keep the collection mounted so its search, sorting and scroll position survive Back.
  function view(product) {
    const params = new URLSearchParams(location.search);
    params.set("record", product.slug);
    navigate(
      { search: params.toString(), hash: location.hash },
      { state: { fromCollection: true } },
    );
  }

  function dismiss() {
    if (compare) {
      setCompare(null);
    } else if (location.state?.fromCollection) {
      navigate(-1);
    } else {
      const params = new URLSearchParams(location.search);
      params.delete("record");
      navigate(
        { search: params.toString(), hash: location.hash },
        { replace: true },
      );
    }
  }

  function add(product, quantity = 1) {
    change(product, quantity);
    if (detail) dismiss();
    setNotice(
      (quantity > 1 ? quantity + " × " : "") + product.title + " added",
    );
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setNotice(""), 3500);
  }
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
              onCompare={setCompare}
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
        aria-label={compare ? "Compare records" : detail?.title}
        onCancel={(event) => {
          event.preventDefault();
          dismiss();
        }}
        onClick={(event) => {
          if (event.target === dialog.current) dismiss();
        }}
      >
        <button
          className="circle close"
          aria-label="Close dialog"
          onClick={dismiss}
        >
          <Icon name="close" />
        </button>
        {detail &&
          (compare ? (
            <Comparison first={detail} onAdd={add} />
          ) : (
            <RecordDetail
              key={detail.id}
              product={detail}
              playing={playing && record === detail}
              preview={detail.preview && preview(detail)}
              onAdd={add}
            />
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
