import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart, FREE_SHIPPING_ABOVE } from '../context/CartContext.jsx';
import ProductImage from './ProductImage.jsx';
import { Close, Truck } from './Icons.jsx';
import { inr } from '../api.js';

export default function CartDrawer() {
  const { items, setQty, remove, subtotal, shipping, total, drawerOpen, setDrawerOpen } = useCart();
  const navigate = useNavigate();
  const close = () => setDrawerOpen(false);
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_ABOVE) * 100);
  const remaining = FREE_SHIPPING_ABOVE - subtotal;

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e) => e.key === 'Escape' && close();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drawerOpen]);

  return (
    <div className={`drawer-root ${drawerOpen ? 'open' : ''}`} aria-hidden={!drawerOpen}>
      <div className="drawer-backdrop" onClick={close} />
      <aside className="drawer" role="dialog" aria-label="Your cart">
        <div className="drawer-head">
          <h2>Your cart</h2>
          <button className="icon-btn" onClick={close} aria-label="Close cart"><Close /></button>
        </div>

        {items.length > 0 && (
          <div className="ship-meter">
            <p>
              <Truck width={18} height={18} />
              {remaining > 0 ? <>Add <strong>{inr(remaining)}</strong> more for free delivery</> : <strong>You’ve unlocked free delivery</strong>}
            </p>
            <div className="meter"><span style={{ width: `${progress}%` }} /></div>
          </div>
        )}

        <div className="drawer-body">
          {items.length === 0 ? (
            <div className="drawer-empty">
              <p>Your cart is empty.</p>
              <button className="btn" onClick={() => { close(); navigate('/shop'); }}>Browse products</button>
            </div>
          ) : (
            items.map((i) => (
              <div key={i._id} className="drawer-item">
                <ProductImage src={i.image} petType={i.petType} alt={i.name} size="sm" />
                <div className="grow">
                  <Link to={`/product/${i.slug}`} onClick={close} className="drawer-name">{i.name}</Link>
                  <div className="row-between">
                    <div className="qty qty-sm">
                      <button onClick={() => setQty(i._id, i.qty - 1)} aria-label="Decrease">−</button>
                      <span>{i.qty}</span>
                      <button onClick={() => setQty(i._id, i.qty + 1)} aria-label="Increase" disabled={i.qty >= i.stock}>+</button>
                    </div>
                    <strong>{inr(i.price * i.qty)}</strong>
                  </div>
                  <button className="link-btn small" onClick={() => remove(i._id)}>Remove</button>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="drawer-foot">
            <div className="sum-row"><span>Subtotal</span><span>{inr(subtotal)}</span></div>
            <div className="sum-row"><span>Delivery</span><span>{shipping ? inr(shipping) : 'Free'}</span></div>
            <div className="sum-row total"><span>Total</span><span>{inr(total)}</span></div>
            <button className="btn btn-block btn-lg" onClick={() => { close(); navigate('/checkout'); }}>Checkout</button>
            <button className="link-btn center" onClick={() => { close(); navigate('/cart'); }}>View full cart</button>
          </div>
        )}
      </aside>
    </div>
  );
}
