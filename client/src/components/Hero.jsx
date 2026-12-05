import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PETS, unsplash } from '../data/pets.js';
import { Paw } from './Icons.jsx';

const ROTATE_MS = 6500;

export default function Hero() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [paws, setPaws] = useState([]);
  const pet = PETS[i];
  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    if (paused || reduced) return;
    const t = setTimeout(() => setI((n) => (n + 1) % PETS.length), ROTATE_MS);
    return () => clearTimeout(t);
  }, [i, paused, reduced]);

  // Click anywhere on the hero background to leave a paw print
  const stamp = (e) => {
    if (e.target.closest('a, button')) return;
    const r = e.currentTarget.getBoundingClientRect();
    const id = Math.random();
    setPaws((p) => [...p.slice(-12), { id, x: e.clientX - r.left, y: e.clientY - r.top, rot: Math.random() * 70 - 35 }]);
    setTimeout(() => setPaws((p) => p.filter((q) => q.id !== id)), 1800);
  };

  return (
    <section
      className="hero"
      style={{ '--pet': pet.color, '--pet-soft': pet.soft }}
      onPointerDown={stamp}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="container hero-grid">
        <div className="hero-copy">
          <h1 className="hero-title" key={pet.key} aria-live="polite">
            {pet.line.split(' ').map((w, j) => (
              <span key={j} style={{ '--d': j }}>{w}&nbsp;</span>
            ))}
          </h1>
          <p className="hero-sub" key={pet.key + '-sub'}>{pet.sub}</p>
          <div className="row">
            <Link className="btn btn-lg" to={`/shop?petType=${encodeURIComponent(pet.key)}`}>Shop for {pet.label.toLowerCase()}</Link>
            <Link className="btn btn-lg btn-outline" to="/shop">See everything</Link>
          </div>

          <div className="switcher" role="tablist" aria-label="Choose a pet">
            {PETS.map((p, j) => (
              <button
                key={p.key}
                role="tab"
                aria-selected={i === j}
                className={i === j ? 'on' : ''}
                style={{ '--c': p.color }}
                onClick={() => setI(j)}
              >
                <img src={unsplash(p.photo, 120)} alt="" />
                <span>{p.label}</span>
                {i === j && !paused && !reduced && <i className="timer" key={i} style={{ animationDuration: `${ROTATE_MS}ms` }} />}
              </button>
            ))}
          </div>
        </div>

        <div className="hero-visual">
          <div className="blob-bg" />
          <div className="blob">
            {PETS.map((p, j) => (
              <img key={p.key} src={unsplash(p.photo, 900)} alt={i === j ? p.alt : ''} className={i === j ? 'show' : ''} />
            ))}
          </div>
          <svg className="badge-spin" viewBox="0 0 120 120" aria-hidden>
            <defs><path id="circ" d="M60 60m-44 0a44 44 0 1 1 88 0a44 44 0 1 1 -88 0" /></defs>
            <circle cx="60" cy="60" r="58" />
            <text><textPath href="#circ">free delivery above ₹999 ✦ cash on delivery ✦</textPath></text>
          </svg>
          <span className="badge-paw" aria-hidden><Paw width={30} height={30} /></span>
        </div>
      </div>

      {paws.map((p) => (
        <span key={p.id} className="paw-stamp" style={{ left: p.x, top: p.y, '--r': `${p.rot}deg` }} aria-hidden>
          <Paw width={34} height={34} />
        </span>
      ))}
    </section>
  );
}
