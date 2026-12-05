import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import ProductCard from '../components/ProductCard.jsx';
import { PETS, petByKey, unsplash } from '../data/pets.js';

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const [meta, setMeta] = useState({ petTypes: [], categories: [] });
  const [data, setData] = useState({ items: [], total: 0, pages: 1, page: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const get = (k) => params.get(k) || '';
  const list = (k) => (get(k) ? get(k).split(',') : []);

  const update = (changes) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    if (!('page' in changes)) next.delete('page');
    setParams(next);
  };

  const toggle = (key, value) => {
    const cur = list(key);
    update({ [key]: (cur.includes(value) ? cur.filter((x) => x !== value) : [...cur, value]).join(',') });
  };

  useEffect(() => { api('/products/meta').then(setMeta).catch(() => {}); }, []);

  useEffect(() => {
    setLoading(true);
    setError('');
    api(`/products?${params.toString()}&limit=12`)
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [params]);

  const page = Number(get('page')) || 1;
  const pets = list('petType');
  const pet = pets.length === 1 ? petByKey[pets[0]] : null;

  return (
    <>
    <section className="shop-hero" style={{ '--pet': pet?.color || '#FFC93C', '--pet-soft': pet?.soft || '#FFF3CF' }}>
      <div className="container shop-hero-inner">
        <div>
          <h1>{get('q') ? `Results for “${get('q')}”` : pet ? `Everything for ${pet.label.toLowerCase()}` : get('category') ? list('category').join(' & ') : 'All products'}</h1>
          <p>{data.total} {data.total === 1 ? 'product' : 'products'}</p>
        </div>
        <div className="chip-row">
          {PETS.map((p) => (
            <button key={p.key} className={`chip ${pets.includes(p.key) ? 'on' : ''}`} onClick={() => toggle('petType', p.key)} aria-pressed={pets.includes(p.key)}>
              <img src={unsplash(p.photo, 80)} alt="" />{p.label}
            </button>
          ))}
        </div>
      </div>
      {pet && <img className="shop-hero-photo" key={pet.key} src={unsplash(pet.photo, 600)} alt="" />}
    </section>
    <div className="container shop">
      <aside className={`filters ${showFilters ? 'open' : ''}`}>
        <div className="section-head">
          <h3>Filters</h3>
          <button className="link-btn" onClick={() => setParams({})}>Clear all</button>
        </div>
        <h4>Pet</h4>
        {meta.petTypes.map((p) => (
          <label key={p} className="check">
            <input type="checkbox" checked={list('petType').includes(p)} onChange={() => toggle('petType', p)} /> {p}
          </label>
        ))}
        <h4>Category</h4>
        {meta.categories.map((c) => (
          <label key={c} className="check">
            <input type="checkbox" checked={list('category').includes(c)} onChange={() => toggle('category', c)} /> {c}
          </label>
        ))}
        <h4>Price (₹)</h4>
        <div className="row">
          <input key={'min' + get('minPrice')} type="number" placeholder="Min" defaultValue={get('minPrice')} onBlur={(e) => update({ minPrice: e.target.value })} />
          <input key={'max' + get('maxPrice')} type="number" placeholder="Max" defaultValue={get('maxPrice')} onBlur={(e) => update({ maxPrice: e.target.value })} />
        </div>
      </aside>

      <section>
        <div className="shop-bar">
          <span className="muted">Showing page {page} of {data.pages}</span>
          <div className="row">
            <button className="btn btn-ghost filter-toggle" onClick={() => setShowFilters(!showFilters)}>Filters</button>
            <select value={get('sort') || 'newest'} onChange={(e) => update({ sort: e.target.value })}>
              <option value="newest">Newest</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="rating">Top rated</option>
              <option value="name">Name A–Z</option>
            </select>
          </div>
        </div>

        {error && <p className="alert">{error}</p>}
        {loading ? (
          <p className="muted">Loading…</p>
        ) : data.items.length === 0 ? (
          <div className="empty"><span>🔍</span><p>No products match these filters.</p></div>
        ) : (
          <div className="grid">{data.items.map((p) => <ProductCard key={p._id} product={p} />)}</div>
        )}

        {data.pages > 1 && (
          <div className="pager">
            {Array.from({ length: data.pages }, (_, i) => i + 1).map((n) => (
              <button key={n} className={n === page ? 'active' : ''} onClick={() => update({ page: String(n) })}>{n}</button>
            ))}
          </div>
        )}
      </section>
    </div>
    </>
  );
}
