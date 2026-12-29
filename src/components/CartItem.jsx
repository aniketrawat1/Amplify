import { useCart } from "./context/hooks";
import Icon from "./Icon";
import { money } from "../data/products";

export default function CartItem({ item, locked }) {
  const { change, remove } = useCart();
  return (
    <article className="cart-row">
      <div className="thumbnail">
        <img className={`item-${item.id}`} src={item.image} alt="" />
      </div>
      <div className="row-info">
        <h3>{item.title}</h3>
        <p>
          {item.artist} · {item.finish} · {money(item.price)} each
        </p>
        <div className="actions">
          <div className="stepper">
            <button
              disabled={locked}
              aria-label={`Decrease ${item.title}`}
              onClick={() => change(item, -1)}
            >
              <Icon name="minus" />
            </button>
            <span>{item.quantity}</span>
            <button
              disabled={locked || item.quantity >= 99}
              aria-label={`Increase ${item.title}`}
              onClick={() => change(item, 1)}
            >
              <Icon name="plus" />
            </button>
          </div>
          <button
            className="link"
            disabled={locked}
            onClick={() => remove(item.id)}
          >
            Remove
          </button>
        </div>
      </div>
      <strong>{money(item.price * item.quantity)}</strong>
    </article>
  );
}
