import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useCart, toast } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { api, inr } from '../api.js';

const STATES = ['Andhra Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Jharkhand',
  'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Odisha', 'Punjab', 'Rajasthan', 'Tamil Nadu', 'Telangana',
  'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Other'];

export default function Checkout() {
  const { items, subtotal, shipping, total, clear } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(() => {
    const blank = { fullName: user?.name || '', phone: '', address: '', city: '', state: 'Maharashtra', pincode: '' };
    try { return JSON.parse(localStorage.getItem('The Barking Lounge_address')) || blank; } catch { return blank; }
  });
  const [payment, setPayment] = useState('COD');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (items.length === 0) return <Navigate to="/cart" replace />;

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const placeOrder = async (e) => {
    e.preventDefault();
    if (!/^\d{10}$/.test(form.phone)) return setError('Enter a valid 10-digit phone number');
    if (!/^\d{6}$/.test(form.pincode)) return setError('Enter a valid 6-digit PIN code');
    setBusy(true);
    setError('');
    try {
      const order = await api('/orders', {
        method: 'POST',
        body: { items: items.map((i) => ({ product: i._id, qty: i.qty })), shippingAddress: form, paymentMethod: payment },
      });
      localStorage.setItem('The Barking Lounge_address', JSON.stringify(form));
      clear();
      toast('Order placed! 🎉');
      navigate(`/orders/${order._id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container section">
      <h1>Checkout</h1>
      <form className="cart" onSubmit={placeOrder}>
        <div className="panel">
          <h3>Delivery address</h3>
          <div className="form-grid">
            <label>Full name<input required value={form.fullName} onChange={set('fullName')} /></label>
            <label>Phone<input required inputMode="numeric" maxLength={10} value={form.phone} onChange={set('phone')} /></label>
            <label className="span2">Address<input required value={form.address} onChange={set('address')} placeholder="House no, street, area" /></label>
            <label>City<input required value={form.city} onChange={set('city')} /></label>
            <label>State
              <select value={form.state} onChange={set('state')}>{STATES.map((s) => <option key={s}>{s}</option>)}</select>
            </label>
            <label>PIN code<input required inputMode="numeric" maxLength={6} value={form.pincode} onChange={set('pincode')} /></label>
          </div>

          <h3>Payment</h3>
          {[
            ['COD', 'Cash on delivery'],
            ['UPI', 'UPI (demo — marked paid instantly)'],
            ['Card', 'Credit / debit card (demo — marked paid instantly)'],
          ].map(([v, label]) => (
            <label key={v} className="check">
              <input type="radio" name="pay" checked={payment === v} onChange={() => setPayment(v)} /> {label}
            </label>
          ))}
        </div>

        <aside className="summary">
          <h3>{items.length} item{items.length > 1 ? 's' : ''}</h3>
          {items.map((i) => (
            <div key={i._id} className="sum-row small"><span>{i.name} × {i.qty}</span><span>{inr(i.price * i.qty)}</span></div>
          ))}
          <hr />
          <div className="sum-row"><span>Subtotal</span><span>{inr(subtotal)}</span></div>
          <div className="sum-row"><span>Delivery</span><span>{shipping ? inr(shipping) : 'Free'}</span></div>
          <div className="sum-row total"><span>Total</span><span>{inr(total)}</span></div>
          {error && <p className="alert">{error}</p>}
          <button className="btn btn-block btn-lg" disabled={busy}>{busy ? 'Placing order…' : `Place order · ${inr(total)}`}</button>
        </aside>
      </form>
    </div>
  );
}
