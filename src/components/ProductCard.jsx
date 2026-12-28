import { useCart } from "./context/hooks";
import { money } from "../data/products";
import Icon from "./Icon";

export default function ProductCard({ product, onView, onAdd }) {
  const { saved, toggleSaved, cart } = useCart();
  const { id, title, image, price, finish } = product;
  const liked = saved.includes(id);
  const full = cart.some((row) => row.id === id && row.quantity >= 99);
  return (
    <article className="card">
      <button
        className="photo"
        aria-label={`View ${title}`}
        onClick={() => onView(product)}
      >
        <img className={`item-${id}`} src={image} alt={title} />
      </button>
      <button
        className="circle favorite"
        aria-pressed={liked}
        aria-label={`Save ${title}`}
        onClick={() => toggleSaved(id)}
      >
        <Icon name="heart" filled={liked} />
      </button>
      <div className="product-line">
        <div>
          <h3>
            <button onClick={() => onView(product)}>{title}</button>
          </h3>
          <p>{finish}</p>
        </div>
        <strong>{money(price)}</strong>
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
