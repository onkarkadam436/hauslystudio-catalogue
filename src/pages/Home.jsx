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

export default function Home() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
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
  const filtered = orderedProducts.filter(p =>
    [p.product_code, p.name, p.size].some(v => String(v || '').toLowerCase().includes(search.toLowerCase()))
  );

  return <>
    <section className="hero">
      <div className="hero-kicker"><span/> THE HAUSLY COLLECTION</div>
      <h1>Frames that make<br/><em>your space yours.</em></h1>
      <p>Discover our curated collection of aesthetic frames. Find your favourite and enquire directly with us.</p>
      <div className="hero-foot"><span><ImageIcon size={16}/> Made to complement your space</span><span>EST. HAUSLY STUDIO</span></div>
    </section>
    <main className="catalogue">
      <div className="section-heading">
        <div><span className="eyebrow">EXPLORE OUR WORK</span><h2>Our Collection <span>({products.length})</span></h2></div>
        <label className="search-box"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search frames..."/></label>
      </div>
      {loading
        ? <div className="notice">Loading collection…</div>
        : error
          ? <div className="notice error">{error}</div>
          : filtered.length
            ? <div className="product-grid">{filtered.map(product => <ProductCard key={product.id} product={product}/>)}</div>
            : <div className="empty-state"><ImageIcon size={30}/><h3>{search ? 'No matching frames' : 'Collection coming soon'}</h3><p>{search ? 'Try another product name or code.' : 'Our frames will appear here as soon as they are added by the admin.'}</p></div>}
    </main>
    <footer className="footer"><span>© {new Date().getFullYear()} HAUSLY STUDIO</span><span>MADE WITH CARE · ENQUIRE ON WHATSAPP</span></footer>
  </>;
}
