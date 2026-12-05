import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, inr } from '../api.js';

export default function Orders() {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => { api('/orders/mine').then(setOrders).catch((e) => setError(e.message)); }, []);

  if (error) return <div className="container section"><p className="alert">{error}</p></div>;
  if (!orders) return <div className="container section muted">Loading…</div>;

  return (
    <div className="container section">
      <h1>My orders</h1>
      {orders.length === 0 ? (
        <div className="empty"><span>📦</span><p>You haven’t placed any orders yet.</p><Link to="/shop" className="btn">Shop now</Link></div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Order</th><th>Date</th><th>Items</th><th>Total</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o._id}>
                  <td>#{o._id.slice(-6).toUpperCase()}</td>
                  <td>{new Date(o.createdAt).toLocaleDateString('en-IN')}</td>
                  <td>{o.items.reduce((s, i) => s + i.qty, 0)}</td>
                  <td>{inr(o.totalPrice)}</td>
                  <td><span className={`status s-${o.status.toLowerCase()}`}>{o.status}</span></td>
                  <td><Link to={`/orders/${o._id}`}>View</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
