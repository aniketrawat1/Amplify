import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../components/context/hooks";
import ProductCard from "../components/ProductCard";
import Icon from "../components/Icon";
import products, { money } from "../data/products";

export default function Home({ savedOnly = false }) {
  const { cart, change, saved } = useCart();
  const [filter, setFilter] = useState("All");
  const [sort, setSort] = useState("featured");
  const [detail, setDetail] = useState(null);
  const [notice, setNotice] = useState("");
  const dialog = useRef(null);
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);

  const items = products.filter((p) =>
    savedOnly
      ? saved.includes(p.id)
      : filter === "All" || filter === p.category,
  );
  if (sort !== "featured")
    items.sort((a, b) => (a.price - b.price) * (sort === "low" ? 1 : -1));

  function view(product) {
    setDetail(product);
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
  return (
    <>
      {!savedOnly && (
        <section className="hero">
          <div className="wrap">
            <div className="eyebrow">Wireless headphones</div>
            <h1>
              Sound in <em>focus.</em>
            </h1>
            <div className="actions">
              <button className="btn gold" onClick={() => view(products[0])}>
                Shop headphones
              </button>
              <strong>{money(products[0].price)}</strong>
            </div>
          </div>
        </section>
      )}
      <section className="wrap collection">
        <div className="toolbar">
          {savedOnly ? <h1>Saved items</h1> : <h2>The collection</h2>}
          {!savedOnly && (
            <div className="filters">
              {["All", "Audio", "Wearables"].map((value) => (
                <button
                  key={value}
                  aria-pressed={filter === value}
                  onClick={() => setFilter(value)}
                >
                  {value}
                </button>
              ))}
            </div>
          )}
          <label className="sort">
            <select
              aria-label="Sort products"
              value={sort}
              onChange={(event) => setSort(event.target.value)}
            >
              <option value="featured">Featured</option>
              <option value="low">Price · low to high</option>
              <option value="high">Price · high to low</option>
            </select>
            <Icon name="down" />
          </label>
        </div>
        <div className="grid">
          {items.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onView={view}
              onAdd={add}
            />
          ))}
        </div>
        {!items.length && (
          <div className="empty">
            <Icon name="heart" />
            <p>Tap the heart on a product to save it here.</p>
            <Link className="btn" to="/">
              Explore the collection
            </Link>
          </div>
        )}
      </section>
      <dialog
        ref={dialog}
        aria-label="Product details"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <div className="detail">
          <button
            className="circle close"
            aria-label="Close details"
            onClick={() => dialog.current.close()}
          >
            <Icon name="close" />
          </button>
          {detail && (
            <>
              <div className="photo">
                <img
                  className={`item-${detail.id}`}
                  src={detail.image}
                  alt={detail.title}
                />
              </div>
              <div className="detail-copy">
                <p>
                  {detail.category} · {detail.finish}
                </p>
                <h2>{detail.title}</h2>
                <p>{detail.description}</p>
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
            </>
          )}
        </div>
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
