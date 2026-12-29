import { useState } from "react";
import { useCart } from "./context/hooks";
import products, { money } from "../data/products";
import Icon from "./Icon";

export default function Comparison({ first, onAdd }) {
  const { cart } = useCart();
  const choices = products.filter((p) => p.id !== first.id);
  const [second, setSecond] = useState(
    () => choices.find((p) => p.genre === first.genre) || choices[0],
  );
  return (
    <div className="comparison">
      <h2>Compare records</h2>
      <label className="sort">
        <select
          value={second.id}
          aria-label="Compare with"
          onChange={(e) =>
            setSecond(choices.find((p) => p.id === Number(e.target.value)))
          }
        >
          {choices.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title} · {p.artist}
            </option>
          ))}
        </select>
        <Icon name="down" />
      </label>
      <div className="versus">
        {[first, second].map((p) => (
          <section key={p.id}>
            <img src={p.image} alt="" width="120" height="120" />
            <h3>{p.title}</h3>
            <p>{p.artist}</p>
            <dl>
              <dt>Genre</dt>
              <dd>{p.genre}</dd>
              <dt>Pressing</dt>
              <dd>{p.finish}</dd>
              <dt>Format</dt>
              <dd>{p.format}</dd>
              <dt>Speed</dt>
              <dd>{p.rpm} RPM</dd>
              <dt>Year</dt>
              <dd>{p.year}</dd>
            </dl>
            <strong>{money(p.price)}</strong>
            <button
              className="btn"
              aria-label={"Add " + p.title + " to cart"}
              disabled={cart.some(
                (row) => row.id === p.id && row.quantity >= 99,
              )}
              onClick={() => onAdd(p)}
            >
              Add to cart
            </button>
          </section>
        ))}
      </div>
    </div>
  );
}
