import { useEffect, useRef, useState } from 'react';
import { petByKey } from '../data/pets.js';
import { Link, useParams } from 'react-router-dom';
import { api, inr } from '../api.js';
import { useCart, toast } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import ProductImage from '../components/ProductImage.jsx';
import ProductCard from '../components/ProductCard.jsx';
import Stars from '../components/Stars.jsx';

export default function ProductDetail() {
  const { slug } = useParams();
  const { add } = useCart();
  const { user } = useAuth();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [qty, setQty] = useState(1);
  const zoomRef = useRef(null);
  const [error, setError] = useState('');
  const [review, setReview] = useState({ rating: 5, comment: '' });

  const load = () =>
    api(`/products/${slug}`)
      .then((d) => { setProduct(d.product); setRelated(d.related); })
      .catch((e) => setError(e.message));

  useEffect(() => { setQty(1); load(); window.scrollTo(0, 0); /* eslint-disable-next-line */ }, [slug]);

  const submitReview = async (e) => {
    e.preventDefault();
    try {
      const updated = await api(`/products/${product._id}/reviews`, { method: 'POST', body: review });
      setProduct(updated);
      setReview({ rating: 5, comment: '' });
      toast('Thanks for your review!');
    } catch (err) { toast(err.message); }
  };

  if (error) return <div className="container section"><p className="alert">{error}</p></div>;
  if (!product) return <div className="container section muted">Loading…</div>;

  const off = product.mrp > product.price ? Math.round((1 - product.price / product.mrp) * 100) : 0;
  const pet = petByKey[product.petType];

  return (
    <div className="container section">
      <p className="crumbs"><Link to="/shop">Shop</Link> / <Link to={`/shop?petType=${encodeURIComponent(product.petType)}`}>{product.petType}</Link> / {product.category}</p>
      <div className="detail">
        <div
          className="zoom"
          ref={zoomRef}
          style={{ '--pet-soft': pet?.soft }}
          onMouseMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            e.currentTarget.style.setProperty('--zx', `${((e.clientX - r.left) / r.width) * 100}%`);
            e.currentTarget.style.setProperty('--zy', `${((e.clientY - r.top) / r.height) * 100}%`);
          }}
        >
          <ProductImage src={product.image} petType={product.petType} alt={product.name} size="lg" />
          {off > 0 && <span className="sticker sticker-lg">{off}% off</span>}
          <span className="zoom-hint">Hover to zoom</span>
        </div>
        <div className="detail-info">
          <span className="tag">{product.brand}</span>
          <h1>{product.name}</h1>
          <Stars value={product.rating} count={product.numReviews} />
          <div className="price-row big">
            <span className="price">{inr(product.price)}</span>
            {off > 0 && <><s className="muted">{inr(product.mrp)}</s><span className="off-inline">You save {inr(product.mrp - product.price)}</span></>}
          </div>
          <p className="muted small">Inclusive of all taxes</p>
          <p>{product.description}</p>
          <p className={product.stock > 5 ? 'ok' : 'warn'}>
            {product.stock === 0 ? 'Out of stock' : product.stock <= 5 ? `Only ${product.stock} left` : 'In stock'}
          </p>
          {product.stock > 0 && (
            <div className="row">
              <div className="qty">
                <button onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
                <span>{qty}</span>
                <button onClick={() => setQty(Math.min(product.stock, qty + 1))}>+</button>
              </div>
              <button className="btn btn-lg" onClick={() => add(product, qty, zoomRef.current?.querySelector('.pimg'))}>Add to cart</button>
            </div>
          )}
        </div>
      </div>

      <section className="section reviews">
        <h2>Reviews</h2>
        {product.reviews?.length ? product.reviews.map((r) => (
          <div key={r._id} className="review">
            <Stars value={r.rating} /> <strong>{r.name}</strong>
            <span className="muted small"> · {new Date(r.createdAt).toLocaleDateString('en-IN')}</span>
            <p>{r.comment}</p>
          </div>
        )) : <p className="muted">No written reviews yet.</p>}

        {user ? (
          <form className="review-form" onSubmit={submitReview}>
            <h3>Write a review</h3>
            <select value={review.rating} onChange={(e) => setReview({ ...review, rating: Number(e.target.value) })}>
              {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} star{n > 1 ? 's' : ''}</option>)}
            </select>
            <textarea required rows={3} placeholder="How did your pet like it?" value={review.comment}
              onChange={(e) => setReview({ ...review, comment: e.target.value })} />
            <button className="btn">Submit review</button>
          </form>
        ) : <p><Link to="/login">Log in</Link> to write a review.</p>}
      </section>

      {related.length > 0 && (
        <section className="section">
          <h2>More for your {product.petType.toLowerCase()}</h2>
          <div className="grid">{related.map((p) => <ProductCard key={p._id} product={p} />)}</div>
        </section>
      )}
    </div>
  );
}
