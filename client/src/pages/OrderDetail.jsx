import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, inr } from '../api.js';
import { toast } from '../context/CartContext.jsx';
import ProductImage from '../components/ProductImage.jsx';

const STEPS = ['Placed', 'Processing', 'Shipped', 'Delivered'];

export default function OrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => { api(`/orders/${id}`).then(setOrder).catch((e) => setError(e.message)); }, [id]);

  const cancel = async () => {
    if (!window.confirm('Cancel this order?')) return;
    try {
      setOrder(await api(`/orders/${id}/cancel`, { method: 'PUT' }));
      toast('Order cancelled');
    } catch (e) { toast(e.message); }
  };

  if (error) return <div className="container section"><p className="alert">{error}</p></div>;
  if (!order) return <div className="container section muted">Loading…</div>;

  const step = STEPS.indexOf(order.status);
  const a = order.shippingAddress;

  return (
    <div className="container section">
      <p className="crumbs"><Link to="/orders">My orders</Link> / #{order._id.slice(-6).toUpperCase()}</p>
      <h1>Order #{order._id.slice(-6).toUpperCase()}</h1>
      <p className="muted">Placed on {new Date(order.createdAt).toLocaleString('en-IN')}</p>

      {order.status === 'Cancelled' ? (
        <p className="alert">This order was cancelled.</p>
      ) : (
        <ol className="tracker">
          {STEPS.map((s, i) => <li key={s} className={i <= step ? 'done' : ''}>{s}</li>)}
        </ol>
      )}

      <div className="cart">
        <div className="panel">
          {order.items.map((i) => (
            <div key={i.product} className="cart-item">
              <ProductImage src={i.image} petType={i.petType} alt={i.name} size="sm" />
              <div className="grow">{i.name}<div className="muted small">{inr(i.price)} × {i.qty}</div></div>
              <strong>{inr(i.price * i.qty)}</strong>
            </div>
          ))}
        </div>
        <aside className="summary">
          <h3>Delivery to</h3>
          <p className="small">{a.fullName}<br />{a.address}<br />{a.city}, {a.state} – {a.pincode}<br />📞 {a.phone}</p>
          <hr />
          <div className="sum-row"><span>Items</span><span>{inr(order.itemsPrice)}</span></div>
          <div className="sum-row"><span>Delivery</span><span>{order.shippingPrice ? inr(order.shippingPrice) : 'Free'}</span></div>
          <div className="sum-row muted small"><span>Incl. GST</span><span>{inr(order.taxPrice)}</span></div>
          <div className="sum-row total"><span>Total</span><span>{inr(order.totalPrice)}</span></div>
          <p className="small">Payment: {order.paymentMethod} · {order.isPaid ? '✅ Paid' : 'Pay on delivery'}</p>
          {['Placed', 'Processing'].includes(order.status) && (
            <button className="btn btn-ghost btn-block" onClick={cancel}>Cancel order</button>
          )}
        </aside>
      </div>
    </div>
  );
}
