import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import Hero from '../components/Hero.jsx';
import Countdown from '../components/Countdown.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { Chevron } from '../components/Icons.jsx';
import { PETS, CATEGORY_TILES, BANNER_PHOTO, unsplash } from '../data/pets.js';

const PERKS = ['Free delivery above ₹999', 'Cash on delivery', '7-day easy returns', 'Trusted pet brands', 'Secure checkout'];

export default function Home() {
  const [all, setAll] = useState([]);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('All');
  const railRef = useRef(null);

  useEffect(() => {
    api('/products?limit=48').then((d) => setAll(d.items)).catch((e) => setError(e.message));
  }, []);

  const deals = useMemo(
    () => all
      .filter((p) => p.mrp > p.price && p.stock > 0)
      .sort((a, b) => (1 - b.price / b.mrp) - (1 - a.price / a.mrp))
      .slice(0, 10),
    [all]
  );

  const best = useMemo(
    () => all
      .filter((p) => (tab === 'All' ? p.featured : p.petType === tab))
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 8),
    [all, tab]
  );

  const scrollRail = (dir) => railRef.current?.scrollBy({ left: dir * railRef.current.clientWidth * 0.8, behavior: 'smooth' });

  return (
    <>
      <Hero />

      <div className="marquee" aria-label={PERKS.join(', ')}>
        <div className="marquee-track" aria-hidden>
          {[...PERKS, ...PERKS, ...PERKS, ...PERKS].map((p, i) => <span key={i}>{p}</span>)}
        </div>
      </div>

      {error && <div className="container"><p className="alert">Products couldn’t load: {error}. Check that the server is running.</p></div>}

      <section className="container section">
        <h2 className="section-title">Who are you shopping for?</h2>
        <div className="pet-circles">
          {PETS.map((p) => (
            <Link key={p.key} to={`/shop?petType=${encodeURIComponent(p.key)}`} className="pet-circle" style={{ '--pet': p.color }}>
              <span className="pet-circle-img"><img src={unsplash(p.photo, 300)} alt="" loading="lazy" /></span>
              <span className="pet-circle-label">{p.label}</span>
            </Link>
          ))}
        </div>
      </section>

      {deals.length > 0 && (
        <section className="deal">
          <div className="container">
            <div className="deal-head">
              <div>
                <h2 className="section-title">Deal of the day</h2>
                <p className="deal-sub">Today’s biggest discounts. Prices reset at midnight.</p>
              </div>
              <Countdown />
              <div className="rail-btns">
                <button className="icon-btn round" onClick={() => scrollRail(-1)} aria-label="Scroll left"><Chevron dir="left" /></button>
                <button className="icon-btn round" onClick={() => scrollRail(1)} aria-label="Scroll right"><Chevron /></button>
              </div>
            </div>
            <div className="rail" ref={railRef}>
              {deals.map((p) => <ProductCard key={p._id} product={p} />)}
            </div>
          </div>
        </section>
      )}

      <section className="container section">
        <div className="section-head">
          <h2 className="section-title">Shop by category</h2>
          <Link to="/shop" className="text-link">All products</Link>
        </div>
        <div className="bento">
          {CATEGORY_TILES.map((c, i) => (
            <Link key={c.key} to={`/shop?category=${encodeURIComponent(c.key)}`} className={`tile tile-${i}`}>
              <img src={unsplash(c.photo, i < 2 ? 900 : 500)} alt="" loading="lazy" />
              <span className="tile-text">
                <strong>{c.key}</strong>
                <small>{c.note}</small>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="container section">
        <div className="section-head wrap">
          <h2 className="section-title">Bestsellers</h2>
          <div className="pill-tabs" role="tablist">
            {['All', ...PETS.map((p) => p.key)].map((t) => (
              <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>
                {t === 'All' ? 'All pets' : PETS.find((p) => p.key === t).label}
              </button>
            ))}
          </div>
        </div>
        <div className="grid" key={tab}>
          {best.map((p, i) => <ProductCard key={p._id} product={p} style={{ '--i': i }} />)}
        </div>
        {best.length === 0 && !error && <p className="muted">Nothing here yet. Try another pet.</p>}
      </section>

      <section className="container section">
        <Link to="/shop?category=Accessories" className="banner">
          <img src={unsplash(BANNER_PHOTO, 1600)} alt="Dog running on a beach" loading="lazy" />
          <span className="banner-text">
            <strong>Walks are better with the right gear.</strong>
            <span>Harnesses, leashes and everyday accessories.</span>
            <span className="btn">Shop accessories</span>
          </span>
        </Link>
      </section>
    </>
  );
}
