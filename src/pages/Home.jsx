import { useEffect, useMemo, useState } from 'react';
import { Search, Image as ImageIcon } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import ProductCard from '../components/ProductCard';

const availabilityRank = value => {
  const status = String(value || '').trim().toLowerCase();
  if (status === 'available' || status === 'in stock') return 0;
  if (status === 'made to order') return 1;
  if (status === 'coming soon') return 2;
  if (status.includes('out of stock') || status.includes('unavailable')) return 3;
  return 4;
};

const availabilityOptions = ['Available', 'Out of stock', 'Made to order', 'Coming soon'];
const normalizeStatus = value => String(value || '').trim().toLowerCase();

export default function Home() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [availability, setAvailability] = useState('All availability');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      if (!isSupabaseConfigured) {
        setError('Supabase is not connected yet. Add your project URL and publishable key to the Cloudflare environment variables.');
        setLoading(false);
        return;
      }
      const { data, error: queryError } = await supabase
        .from('products')
        .select('id, product_code, name, size, availability, image_url, price, created_at')
        .order('created_at', { ascending: false });
      if (!active) return;
      if (queryError) setError(queryError.message);
      else setProducts(data || []);
      setLoading(false);
    }
    load();
    const channel = supabase.channel('public-products-catalogue')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, () => load())
      .subscribe();
    return () => { active = false; supabase.removeChannel(channel); };
  }, []);

  const orderedProducts = useMemo(
    () => products
      .map((product, index) => ({ product, index }))
      .sort((a, b) => availabilityRank(a.product.availability) - availabilityRank(b.product.availability) || a.index - b.index)
      .map(item => item.product),
    [products]
  );

  const filtered = orderedProducts.filter(product => {
    const matchesSearch = [product.product_code, product.name, product.size]
      .some(value => String(value || '').toLowerCase().includes(search.toLowerCase()));
    const status = normalizeStatus(product.availability);
    const matchesAvailability = availability === 'All availability'
      || (availability === 'Available' && ['available', 'in stock'].includes(status))
      || (availability === 'Out of stock' && (status.includes('out of stock') || status.includes('unavailable')))
      || status === normalizeStatus(availability);
    return matchesSearch && matchesAvailability;
  });

  return <>
    <section className="hero">
      <div className="hero-main">
        <div className="hero-copy">
          <div className="hero-kicker"><span/> THE HAUSLY COLLECTION</div>
          <h1>Your favourite cars,<br/><em>framed in style.</em></h1>
          <p>Automotive display frames, crafted to bring the cars you love into your space. Discover your next favourite piece from Hausly Studio.</p>
          <a className="hero-cta" href="#collection">EXPLORE THE COLLECTION <span>↗</span></a>
        </div>
        <div className="hero-showcase" aria-label="A red supercar drives into a miniature pit-lane display frame and parks in the centre">
          <div className="showcase-glow"/>
          <div className="showcase-frame">
            <div className="showcase-road">
              <div className="road-line road-line-left"/>
              <div className="road-line road-line-right"/>
              <div className="road-chevron">⌄<br/>⌄<br/>⌄</div>
              <div className="showcase-car showcase-car-silver">
                <svg viewBox="0 0 72 132" role="img" aria-label="Silver sports car"><path d="M20 8 Q36 -1 52 8 L62 29 L67 91 L55 122 Q36 132 17 122 L5 91 L10 29Z" fill="#aeb5b8" stroke="#343b3e" strokeWidth="3"/><path d="M20 25 Q36 17 52 25 L56 52 L16 52Z" fill="#26343b"/><path d="M15 60 L57 60 L53 94 Q36 105 19 94Z" fill="#4b5c62"/><path d="M8 35 L16 34 M56 34 L64 35 M7 91 L16 94 M56 94 L65 91" stroke="#f1e5c9" strokeWidth="4" strokeLinecap="round"/></svg>
              </div>
              <div className="showcase-car showcase-car-red">
                <svg viewBox="0 0 72 132" role="img" aria-label="Red supercar"><path d="M20 8 Q36 -1 52 8 L62 29 L67 91 L55 122 Q36 132 17 122 L5 91 L10 29Z" fill="#d52f22" stroke="#641a16" strokeWidth="3"/><path d="M20 25 Q36 17 52 25 L56 52 L16 52Z" fill="#17252c"/><path d="M15 60 L57 60 L53 94 Q36 105 19 94Z" fill="#27343a"/><path d="M8 35 L16 34 M56 34 L64 35 M7 91 L16 94 M56 94 L65 91" stroke="#ffe5ad" strokeWidth="4" strokeLinecap="round"/><path d="M24 12 L48 12" stroke="#f8a18a" strokeWidth="3"/></svg>
              </div>
              <span className="showcase-label">PIT LANE</span>
            </div>
          </div>
          <span className="showcase-caption">A LITTLE MOTION. A LOT OF AUTOMOTIVE SOUL.</span>
        </div>
      </div>
      <div className="hero-foot"><span><ImageIcon size={16}/> Automotive art for your space</span><span>DESIGNED BY HAUSLY STUDIO</span></div>
    </section>
    <main className="catalogue">
      <div className="section-heading">
        <div><span className="eyebrow">EXPLORE OUR WORK</span><h2>Our Collection <span>({products.length})</span></h2></div>
        <div className="catalogue-controls">
          <label className="search-box"><Search size={17}/><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search frames..."/></label>
          <label className="availability-filter"><span>Availability</span><select value={availability} onChange={event => setAvailability(event.target.value)} aria-label="Filter frames by availability"><option>All availability</option>{availabilityOptions.map(option => <option key={option}>{option}</option>)}</select></label>
        </div>
      </div>
      {!loading && !error && <p className="results-count">Showing {filtered.length} of {products.length} frames</p>}
      {loading
        ? <div className="notice">Loading collection…</div>
        : error
          ? <div className="notice error">{error}</div>
          : filtered.length
            ? <div className="product-grid">{filtered.map(product => <ProductCard key={product.id} product={product}/>)}</div>
            : <div className="empty-state"><ImageIcon size={30}/><h3>{search || availability !== 'All availability' ? 'No matching frames' : 'Collection coming soon'}</h3><p>{search || availability !== 'All availability' ? 'Try changing your search or availability filter.' : 'Our frames will appear here as soon as they are added by the admin.'}</p></div>}
    </main>
    <footer className="footer"><span>© {new Date().getFullYear()} HAUSLY STUDIO</span><a className="footer-instagram" href="https://www.instagram.com/hauslystudio.in" target="_blank" rel="noreferrer">FOLLOW US ON INSTAGRAM ↗</a><span>MADE WITH CARE · ENQUIRE ON WHATSAPP</span></footer>
  </>;
}
