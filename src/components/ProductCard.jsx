import { useCart } from "./context/hooks";
import { money } from "../data/products";
import Icon from "./Icon";
import Sleeve from "./Sleeve";

export default function ProductCard({ product, onView, onAdd, onCompare }) {
  const { saved, toggleSaved, cart } = useCart();
  const { id, title, price, artist, format, genre } = product;
  const full = cart.some((row) => row.id === id && row.quantity >= 99);
  return (
    <article className="card">
      <button
        className="photo"
        aria-label={"View " + title}
        onClick={() => onView(product)}
      >
        <Sleeve record={product} />
      </button>
      <button
        className="circle favorite"
        aria-pressed={saved.includes(id)}
        aria-label={"Save " + title}
        onClick={() => toggleSaved(id)}
      >
        <Icon name="heart" filled={saved.includes(id)} />
      </button>
      <div className="product-line">
        <div>
          <h3>
            <button onClick={() => onView(product)}>{title}</button>
          </h3>
          <p>{artist}</p>
        </div>
        <strong>{money(price)}</strong>
      </div>
      <div className="record-meta">
        <span>
          {genre} · {format}
        </span>
        <button
          className="compare-link"
          aria-label={"Compare " + title}
          onClick={() => onCompare(product)}
        >
          <Icon name="compare" /> Compare
        </button>
      </div>
      <button
        className="btn outline"
        disabled={full}
        onClick={() => onAdd(product)}
      >
        <Icon name="plus" />
        {full ? "Cart limit reached" : "Add to cart"}
      </button>
    </article>
  );
}
