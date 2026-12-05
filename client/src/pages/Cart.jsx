import { Link, useNavigate } from 'react-router-dom';
import { useCart, FREE_SHIPPING_ABOVE } from '../context/CartContext.jsx';
import ProductImage from '../components/ProductImage.jsx';
import { inr } from '../api.js';

export default function Cart() {
  const { items, setQty, remove, subtotal, shipping, total } = useCart();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="container section empty">
        <span>🛒</span>
        <h2>Your cart is empty</h2>
        <Link to="/shop" className="btn">Start shopping</Link>
      </div>
    );
  }

  const remaining = FREE_SHIPPING_ABOVE - subtotal;

  return (
    <div className="container section">
      <h1>Your cart</h1>
      <div className="cart">
        <div>
          {items.map((i) => (
            <div key={i._id} className="cart-item">
              <ProductImage src={i.image} petType={i.petType} alt={i.name} size="sm" />
              <div className="grow">
                <Link to={`/product/${i.slug}`} className="card-title">{i.name}</Link>
                <div className="muted small">{inr(i.price)} each</div>
                <button className="link-btn small" onClick={() => remove(i._id)}>Remove</button>
              </div>
              <div className="qty">
                <button onClick={() => setQty(i._id, i.qty - 1)}>−</button>
                <span>{i.qty}</span>
                <button onClick={() => setQty(i._id, i.qty + 1)}>+</button>
              </div>
              <strong className="line-total">{inr(i.price * i.qty)}</strong>
            </div>
          ))}
        </div>

        <aside className="summary">
          <h3>Order summary</h3>
          {remaining > 0 && <p className="hint">Add {inr(remaining)} more for free delivery</p>}
          <div className="sum-row"><span>Subtotal</span><span>{inr(subtotal)}</span></div>
          <div className="sum-row"><span>Delivery</span><span>{shipping ? inr(shipping) : 'Free'}</span></div>
          <div className="sum-row total"><span>Total</span><span>{inr(total)}</span></div>
          <button className="btn btn-block btn-lg" onClick={() => navigate('/checkout')}>Checkout</button>
        </aside>
      </div>
    </div>
  );
}
