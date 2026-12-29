import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../components/context/hooks";
import ProductCard from "../components/ProductCard";
import Comparison from "../components/Comparison";
import Sleeve from "../components/Sleeve";
import Icon from "../components/Icon";
import products, { genres, money, selectRecords } from "../data/products";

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
  const featured = products.find((p) => p.preview);
  const items = selectRecords({ genre, query, sort, cart, saved, savedOnly });

  async function togglePlay() {
    if (!player.current.paused) return player.current.pause();
    try {
      setAudioError(false);
      await player.current.play();
    } catch {
      setAudioError(true);
    }
  }
  function view(product, compareMode = false) {
    if (!product.preview || compareMode) player.current.pause();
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
  const preview = (
    <button type="button" className="listen" onClick={togglePlay}>
      <span>
        <Icon name={playing ? "pause" : "play"} filled />
      </span>
      {audioError
        ? "Retry preview"
        : playing
          ? "Pause preview"
          : "Preview Amber Hours"}
    </button>
  );
  return (
    <>
      <audio
        ref={player}
        src={featured.preview}
        preload="none"
        onPlay={() => setPlaying(true)}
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
              {preview}
            </div>
          </div>
        </section>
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
                {detail.preview && preview}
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
