import { Link } from 'react-router-dom';
import { PETS } from '../data/pets.js';
import { Paw } from './Icons.jsx';

export default function Footer() {
  return (
    <footer className="footer">
      <svg className="footer-wave" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden>
        <path d="M0 60V30c120-25 240-25 360 0s240 25 360 0 240-25 360 0 240 25 360 0v30z" />
      </svg>
      <div className="container footer-grid">
        <div>
          <Link to="/" className="logo logo-light"><span className="logo-mark"><Paw width={20} height={20} /></span>The Barking Lounge</Link>
          <p className="footer-blurb">Food, toys and everyday care for dogs, cats, birds, fish and small pets, delivered across India.</p>
        </div>
        <div>
          <h4>Shop</h4>
          {PETS.map((p) => <Link key={p.key} to={`/shop?petType=${encodeURIComponent(p.key)}`}>{p.label}</Link>)}
        </div>
        <div>
          <h4>Help</h4>
          <Link to="/orders">Track an order</Link>
          <Link to="/wishlist">Wishlist</Link>
          <span>Returns within 7 days</span>
          <a href="mailto:support@The Barking Lounge.com">support@The Barking Lounge.com</a>
        </div>
      </div>
      <div className="container footer-base">
        <span>© {new Date().getFullYear()} The Barking Lounge</span>
        <span>Made with ❤️ by iamashraychauhan</span>
      </div>
    </footer>
  );
}
