import { useState } from "react";
import { useCart } from "./context/hooks";
import Icon from "./Icon";
import { money } from "../data/products";
import "./RecordDetail.css";

export default function RecordDetail({ product, onAdd, preview, playing }) {
  const { saved, toggleSaved, cart } = useCart();
  const [vinyl, setVinyl] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const { id, title, artist, price, finish, rpm, format, image } = product;
  const inCart = cart.find((row) => row.id === id)?.quantity ?? 0;
  const available = 99 - inCart;
  const count = Math.min(quantity, available);
  const favorite = saved.includes(id);

  return (
    <article className="record-detail">
      <div
        className="record-display"
        style={{
          "--wax": product.colour,
          "--glow":
            product.tint ||
            (finish === "Black vinyl" ? "var(--gold)" : product.colour),
        }}
      >
        <button
          className="record-art"
          data-vinyl={vinyl}
          aria-label={vinyl ? "Show sleeve" : "Show vinyl"}
          onClick={() => setVinyl(!vinyl)}
        >
          <span className="disc" aria-hidden="true">
            <span
              className="record-sticker"
              data-playing={playing}
              style={{ backgroundImage: "url(" + image + ")" }}
            />
          </span>
          <img src={image} alt={title + " cover"} width="418" height="418" />
        </button>
        <div role="group" aria-label="Record view" className="record-switch">
          <button aria-pressed={!vinyl} onClick={() => setVinyl(false)}>
            Sleeve
          </button>
          <button aria-pressed={vinyl} onClick={() => setVinyl(true)}>
            Vinyl
          </button>
        </div>
      </div>
      <div className="detail-copy">
        <div className="edition">
          {product.genre} · {product.year}
        </div>
        <h2 id="release-title">{title}</h2>
        <div className="credit">{artist}</div>
        <p>{product.description}</p>
        <dl className="specs">
          <div>
            <dt>Format</dt>
            <dd>{format}</dd>
          </div>
          <div>
            <dt>Speed</dt>
            <dd>{rpm} RPM</dd>
          </div>
          <div>
            <dt>Pressing</dt>
            <dd>
              <span
                className="sample"
                style={{ backgroundColor: product.colour }}
              />
              {finish}
            </dd>
          </div>
        </dl>
        {preview}
        <div className="order-line">
          <div>
            <strong>{money(price)}</strong> each
            {inCart > 0 && <small>{inCart} in cart</small>}
          </div>
          {available > 0 && (
            <div className="stepper" role="group" aria-label="Copies to add">
              <button
                aria-label="Decrease quantity"
                disabled={count <= 1}
                onClick={() => setQuantity(count - 1)}
              >
                <Icon name="minus" />
              </button>
              <span aria-live="polite">{count}</span>
              <button
                aria-label="Increase quantity"
                disabled={count >= available}
                onClick={() => setQuantity(count + 1)}
              >
                <Icon name="plus" />
              </button>
            </div>
          )}
        </div>
        <div className="order-actions">
          <button
            className="btn"
            disabled={!available}
            onClick={() => onAdd(product, count)}
          >
            {available
              ? "Add to cart · " + money(price * count)
              : "Cart limit reached"}
          </button>
          <button
            className="save-release"
            aria-pressed={favorite}
            aria-label={"Save record " + title}
            onClick={() => toggleSaved(id)}
          >
            <Icon name="heart" filled={favorite} />
          </button>
        </div>
      </div>
    </article>
  );
}
