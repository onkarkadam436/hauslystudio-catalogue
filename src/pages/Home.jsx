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
      <div className="hero-main hero-main-photo">
        <div className="hero-copy">
          <div className="hero-kicker"><span/> THE HAUSLY COLLECTION</div>
          <h1>Your favourite cars,<br/><em>framed in style.</em></h1>
          <p>Automotive display frames, crafted to bring the cars you love into your space. Discover your next favourite piece from Hausly Studio.</p>
          <a className="hero-cta" href="#collection">EXPLORE THE COLLECTION <span>↗</span></a>
        </div>
        <a className="hero-photo-link" href="#collection" aria-label="Explore Hausly Studio's automotive display frame collection">
          <div className="hero-photo-wrap">
            <img className="hero-photo" src="/hausly-hero.png" alt="Hausly Studio automotive display frame featuring a miniature supercar" fetchPriority="high"/>
            <span className="hero-photo-tag">AUTOMOTIVE DISPLAY ART</span>
          </div>
          <span className="showcase-caption">A LITTLE MOTION. A LOT OF AUTOMOTIVE SOUL.</span>
        </a>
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
