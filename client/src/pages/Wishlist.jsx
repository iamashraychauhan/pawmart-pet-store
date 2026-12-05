import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import ProductCard from '../components/ProductCard.jsx';

export default function Wishlist() {
  const { wishlist } = useAuth();
  const [items, setItems] = useState(null);

  useEffect(() => { api('/auth/wishlist').then(setItems).catch(() => setItems([])); }, [wishlist.length]);

  if (!items) return <div className="container section muted">Loading…</div>;

  return (
    <div className="container section">
      <h1>Wishlist</h1>
      {items.length === 0 ? (
        <div className="empty"><span>♡</span><p>Tap the heart on any product to save it here.</p><Link to="/shop" className="btn">Browse products</Link></div>
      ) : (
        <div className="grid">{items.map((p) => <ProductCard key={p._id} product={p} />)}</div>
      )}
    </div>
  );
}
