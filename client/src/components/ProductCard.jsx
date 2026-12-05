import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ProductImage from './ProductImage.jsx';
import Stars from './Stars.jsx';
import { Heart } from './Icons.jsx';
import { useCart, toast } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { petByKey } from '../data/pets.js';
import { inr } from '../api.js';

export default function ProductCard({ product, style }) {
  const { add, qtyOf, setQty } = useCart();
  const { user, wishlist, toggleWishlist } = useAuth();
  const navigate = useNavigate();
  const mediaRef = useRef(null);
  const [pop, setPop] = useState(false);
  const saved = wishlist.includes(product._id);
  const inCart = qtyOf(product._id);
  const off = product.mrp > product.price ? Math.round((1 - product.price / product.mrp) * 100) : 0;
  const pet = petByKey[product.petType];

  const heart = async () => {
    if (!user) return navigate('/login');
    const added = await toggleWishlist(product._id);
    if (added) { setPop(true); setTimeout(() => setPop(false), 600); }
    toast(added ? 'Saved to wishlist' : 'Removed from wishlist');
  };

  return (
    <article className="pcard" style={{ '--pet': pet?.color, '--pet-soft': pet?.soft, ...style }}>
      <div className="pcard-media" ref={mediaRef}>
        <Link to={`/product/${product.slug}`} tabIndex={-1}>
          <ProductImage src={product.image} petType={product.petType} alt={product.name} />
        </Link>
        {off > 0 && <span className="sticker">{off}% off</span>}
        <button className={`heart ${saved ? 'on' : ''} ${pop ? 'pop' : ''}`} onClick={heart} aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'} aria-pressed={saved}>
          <Heart filled={saved} width={18} height={18} />
        </button>
        {product.stock > 0 && product.stock <= 5 && <span className="low">Only {product.stock} left</span>}
      </div>

      <div className="pcard-body">
        <span className="pcard-for">For {pet?.label.toLowerCase() || product.petType}</span>
        <Link to={`/product/${product.slug}`} className="pcard-title">{product.name}</Link>
        <Stars value={product.rating} count={product.numReviews} />
        <div className="pcard-foot">
          <div className="pcard-price">
            <span className="price">{inr(product.price)}</span>
            {off > 0 && <s>{inr(product.mrp)}</s>}
          </div>
          {product.stock === 0 ? (
            <span className="sold-out">Sold out</span>
          ) : inCart ? (
            <div className="qty qty-sm qty-pill">
              <button onClick={() => setQty(product._id, inCart - 1)} aria-label="Decrease">−</button>
              <span>{inCart}</span>
              <button onClick={() => setQty(product._id, inCart + 1)} disabled={inCart >= product.stock} aria-label="Increase">+</button>
            </div>
          ) : (
            <button className="add-btn" onClick={() => add(product, 1, mediaRef.current?.querySelector('.pimg'))}>Add</button>
          )}
        </div>
      </div>
    </article>
  );
}
