import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, inr } from '../api.js';
import { toast } from '../context/CartContext.jsx';

const EMPTY = { name: '', description: '', brand: '', petType: 'Dog', category: 'Food', price: '', mrp: '', stock: '', image: '', featured: false };
const STATUSES = ['Placed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

export default function Admin() {
  const [tab, setTab] = useState('dashboard');
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [meta, setMeta] = useState({ petTypes: [], categories: [] });
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(null);

  const loadProducts = () => api('/products?limit=48&sort=name').then((d) => setProducts(d.items));
  const loadOrders = () => api('/orders').then(setOrders);
  const loadStats = () => api('/orders/admin/stats').then(setStats);

  useEffect(() => {
    api('/products/meta').then(setMeta);
    loadStats(); loadProducts(); loadOrders();
  }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const save = async (e) => {
    e.preventDefault();
    const body = { ...form, price: Number(form.price), mrp: Number(form.mrp) || undefined, stock: Number(form.stock) };
    try {
      if (editing) await api(`/products/${editing}`, { method: 'PUT', body });
      else await api('/products', { method: 'POST', body });
      toast(editing ? 'Product updated' : 'Product added');
      setForm(EMPTY); setEditing(null);
      loadProducts(); loadStats();
    } catch (err) { toast(err.message); }
  };

  const edit = (p) => {
    setEditing(p._id);
    setForm({ ...EMPTY, ...p, mrp: p.mrp ?? '', image: p.image ?? '' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const del = async (p) => {
    if (!window.confirm(`Delete "${p.name}"?`)) return;
    await api(`/products/${p._id}`, { method: 'DELETE' });
    toast('Product deleted');
    loadProducts(); loadStats();
  };

  const setStatus = async (id, status) => {
    try {
      await api(`/orders/${id}/status`, { method: 'PUT', body: { status } });
      toast(`Order marked ${status}`);
      loadOrders(); loadStats(); loadProducts();
    } catch (err) { toast(err.message); }
  };

  return (
    <div className="container section">
      <h1>Admin</h1>
      <div className="tabs">
        {['dashboard', 'products', 'orders'].map((t) => (
          <button key={t} className={tab === t ? 'active' : ''} onClick={() => setTab(t)}>{t[0].toUpperCase() + t.slice(1)}</button>
        ))}
      </div>

      {tab === 'dashboard' && stats && (
        <>
          <div className="stats">
            <div><span className="muted">Revenue</span><strong>{inr(stats.revenue)}</strong></div>
            <div><span className="muted">Orders</span><strong>{stats.orders}</strong></div>
            <div><span className="muted">Products</span><strong>{stats.products}</strong></div>
            <div><span className="muted">Customers</span><strong>{stats.users}</strong></div>
          </div>
          <div className="panel">
            <h3>Low stock (5 or fewer)</h3>
            {stats.lowStock.length === 0 ? <p className="muted">Everything is well stocked.</p> : (
              <ul className="plain">{stats.lowStock.map((p) => <li key={p._id}><span>{p.name}</span><strong className="warn">{p.stock} left</strong></li>)}</ul>
            )}
          </div>
        </>
      )}

      {tab === 'products' && (
        <>
          <form className="panel" onSubmit={save}>
            <h3>{editing ? 'Edit product' : 'Add a product'}</h3>
            <div className="form-grid">
              <label className="span2">Name<input required value={form.name} onChange={set('name')} /></label>
              <label>Brand<input value={form.brand} onChange={set('brand')} /></label>
              <label>Pet<select value={form.petType} onChange={set('petType')}>{meta.petTypes.map((p) => <option key={p}>{p}</option>)}</select></label>
              <label>Category<select value={form.category} onChange={set('category')}>{meta.categories.map((c) => <option key={c}>{c}</option>)}</select></label>
              <label>Stock<input required type="number" min="0" value={form.stock} onChange={set('stock')} /></label>
              <label>Price (₹)<input required type="number" min="0" value={form.price} onChange={set('price')} /></label>
              <label>MRP (₹)<input type="number" min="0" value={form.mrp} onChange={set('mrp')} /></label>
              <label className="span2">Image URL (optional)<input value={form.image} onChange={set('image')} placeholder="https://…" /></label>
              <label className="span2">Description<textarea required rows={3} value={form.description} onChange={set('description')} /></label>
              <label className="check"><input type="checkbox" checked={form.featured} onChange={set('featured')} /> Show in bestsellers</label>
            </div>
            <div className="row">
              <button className="btn">{editing ? 'Save changes' : 'Add product'}</button>
              {editing && <button type="button" className="btn btn-ghost" onClick={() => { setEditing(null); setForm(EMPTY); }}>Cancel</button>}
            </div>
          </form>

          <div className="table-wrap">
            <table>
              <thead><tr><th>Name</th><th>Pet</th><th>Category</th><th>Price</th><th>Stock</th><th></th></tr></thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p._id}>
                    <td><Link to={`/product/${p.slug}`}>{p.name}</Link></td>
                    <td>{p.petType}</td><td>{p.category}</td><td>{inr(p.price)}</td>
                    <td className={p.stock <= 5 ? 'warn' : ''}>{p.stock}</td>
                    <td className="nowrap">
                      <button className="link-btn" onClick={() => edit(p)}>Edit</button>{' '}
                      <button className="link-btn danger" onClick={() => del(p)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === 'orders' && (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Total</th><th>Payment</th><th>Status</th></tr></thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o._id}>
                  <td><Link to={`/orders/${o._id}`}>#{o._id.slice(-6).toUpperCase()}</Link></td>
                  <td>{o.user?.name}<div className="muted small">{o.shippingAddress.city}</div></td>
                  <td>{new Date(o.createdAt).toLocaleDateString('en-IN')}</td>
                  <td>{inr(o.totalPrice)}</td>
                  <td>{o.paymentMethod}{o.isPaid ? ' ✅' : ''}</td>
                  <td>
                    <select value={o.status} onChange={(e) => setStatus(o._id, e.target.value)} disabled={o.status === 'Cancelled'}>
                      {STATUSES.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
              {orders.length === 0 && <tr><td colSpan={6} className="muted">No orders yet.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
