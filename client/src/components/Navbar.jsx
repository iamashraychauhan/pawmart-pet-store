import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { PETS, unsplash } from '../data/pets.js';
import { Paw, Search, Heart, Bag, User, Menu, Close } from './Icons.jsx';

const CATEGORIES = ['Food', 'Treats', 'Toys', 'Accessories', 'Grooming', 'Health', 'Beds & Housing'];
const HINTS = ['puppy food', 'cat scratching post', 'parrot seeds', 'aquarium kit', 'dental chews', 'hamster wheel'];

export default function Navbar() {
  const { user, logout, wishlist } = useAuth();
  const { count, setDrawerOpen } = useCart();
  const [q, setQ] = useState('');
  const [hint, setHint] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Rotate search suggestions in the placeholder
  useEffect(() => {
    const t = setInterval(() => setHint((h) => (h + 1) % HINTS.length), 2600);
    return () => clearInterval(t);
  }, []);

  useEffect(() => { setMobileOpen(false); setUserOpen(false); }, [location.pathname, location.search]);

  const search = (e) => {
    e.preventDefault();
    navigate(`/shop${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`);
  };

  return (
    <header className="nav">
      <div className="announce">
        <span>Free delivery on orders above ₹999</span>
        <span className="hide-sm">Cash on delivery across India</span>
        <Link to="/orders" className="hide-sm">Track your order</Link>
      </div>

      <div className="container nav-main">
        <button className="icon-btn burger" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Menu">
          {mobileOpen ? <Close /> : <Menu />}
        </button>

        <Link to="/" className="logo" aria-label="The Barking Lounge home">
          <span className="logo-mark"><Paw width={20} height={20} /></span>The Barking Lounge
        </Link>

        <form className="search" onSubmit={search} role="search">
          <Search width={18} height={18} />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={`Search for “${HINTS[hint]}”`}
            aria-label="Search products"
          />
        </form>

        <div className="nav-icons">
          <Link to="/wishlist" className="icon-btn" aria-label="Wishlist">
            <Heart />{wishlist.length > 0 && <span className="dot">{wishlist.length}</span>}
          </Link>

          <div className="user-menu">
            <button className="icon-btn" aria-label="Account" onClick={() => (user ? setUserOpen(!userOpen) : navigate('/login'))}>
              <User />
            </button>
            {user && userOpen && (
              <div className="dropdown">
                <p className="dropdown-hi">Hi, {user.name.split(' ')[0]}</p>
                <Link to="/orders">My orders</Link>
                <Link to="/wishlist">Wishlist</Link>
                {user.isAdmin && <Link to="/admin">Admin panel</Link>}
                <button onClick={() => { logout(); navigate('/'); }}>Log out</button>
              </div>
            )}
          </div>

          <button id="cart-icon" className="icon-btn cart-btn" onClick={() => setDrawerOpen(true)} aria-label={`Cart, ${count} items`}>
            <Bag />{count > 0 && <span className="dot dot-cart">{count}</span>}
          </button>
        </div>
      </div>

      <nav className={`petnav ${mobileOpen ? 'open' : ''}`} aria-label="Shop by pet">
        <div className="container petnav-inner">
          {PETS.map((p) => (
            <div key={p.key} className="petnav-item" style={{ '--pet': p.color, '--pet-soft': p.soft }}>
              <NavLink to={`/shop?petType=${encodeURIComponent(p.key)}`} className="petnav-link">{p.label}</NavLink>
              <div className="mega">
                <div className="mega-links">
                  <strong>{p.label}</strong>
                  {CATEGORIES.map((c) => (
                    <Link key={c} to={`/shop?petType=${encodeURIComponent(p.key)}&category=${encodeURIComponent(c)}`}>{c}</Link>
                  ))}
                </div>
                <Link to={`/shop?petType=${encodeURIComponent(p.key)}`} className="mega-photo">
                  <img src={unsplash(p.photo, 400)} alt="" loading="lazy" />
                  <span>Shop all for {p.label.toLowerCase()}</span>
                </Link>
              </div>
            </div>
          ))}
          <NavLink to="/shop?sort=price-asc" className="petnav-link deals">Deals</NavLink>
          <NavLink to="/shop" end className="petnav-link">All products</NavLink>
        </div>
      </nav>
    </header>
  );
}
