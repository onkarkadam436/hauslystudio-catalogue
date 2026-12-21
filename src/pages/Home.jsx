import { useEffect, useMemo, useState } from 'react';
import { Search, Image as ImageIcon, MessageCircle, Star, Sparkles, Clock3, X, Send } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import ProductCard from '../components/ProductCard';

const availabilityOptions = ['Available', 'Out of stock', 'Made to order', 'Coming soon'];
const brands = ['BMW','Mercedes','Porsche','Ferrari','Lamborghini','Audi','McLaren','JDM'];
const statusOf = value => String(value || '').trim().toLowerCase();
const rank = value => { const s=statusOf(value); return s==='available'||s==='in stock'?0:s==='made to order'?1:s==='coming soon'?2:s.includes('out of stock')||s.includes('unavailable')?3:4; };
const brandOf = p => { const t=(p.name+' '+p.product_code).toLowerCase(); return brands.find(b=>b==='JDM'?/jdm|supra|skyline|rx-?7|silvia|civic type r/.test(t):t.includes(b.toLowerCase())) || 'Other'; };
const wa = text => 'https://wa.me/917038170065?text='+encodeURIComponent(text);

export default function Home() {
 const [products,setProducts]=useState([]),[reviews,setReviews]=useState([]),[search,setSearch]=useState(''),[availability,setAvailability]=useState('All availability'),[category,setCategory]=useState('All'),[loading,setLoading]=useState(true),[error,setError]=useState(''),[customOpen,setCustomOpen]=useState(false),[customName,setCustomName]=useState(''),[customIdea,setCustomIdea]=useState('');
 useEffect(()=>{let active=true; async function load(){
  if(!isSupabaseConfigured){setError('Supabase is not connected yet. Add your project URL and publishable key to Cloudflare environment variables.');setLoading(false);return;}
  const result=await supabase.from('products').select('id, product_code, name, size, availability, image_url, price, created_at, is_bestseller').order('created_at',{ascending:false});
  if(!active)return; if(result.error)setError(result.error.message);else setProducts(result.data||[]);
  const reviewResult=await supabase.from('product_reviews').select('id, customer_name, review_text, rating, created_at').eq('status','approved').order('created_at',{ascending:false}).limit(6);
  if(active&&!reviewResult.error)setReviews(reviewResult.data||[]);setLoading(false);
 }
 load();const channel=supabase.channel('public-products-catalogue').on('postgres_changes',{event:'*',schema:'public',table:'products'},()=>load()).on('postgres_changes',{event:'*',schema:'public',table:'product_reviews'},()=>load()).subscribe();
 return()=>{active=false;supabase.removeChannel(channel)};
 },[]);
 const ordered=useMemo(()=>products.map((p,i)=>({p,i})).sort((a,b)=>rank(a.p.availability)-rank(b.p.availability)||a.i-b.i).map(x=>x.p),[products]);
 const categories=['All',...brands.filter(b=>products.some(p=>brandOf(p)===b))];
 const filtered=ordered.filter(p=>{const s=statusOf(p.availability);const ok=availability==='All availability'||(availability==='Available'&&['available','in stock'].includes(s))||(availability==='Out of stock'&&(s.includes('out of stock')||s.includes('unavailable')))||s===statusOf(availability);return [p.product_code,p.name,p.size].some(v=>String(v||'').toLowerCase().includes(search.toLowerCase()))&&ok&&(category==='All'||brandOf(p)===category)});
 const bestsellers=ordered.filter(p=>p.is_bestseller).slice(0,5),recent=[...products].sort((a,b)=>new Date(b.created_at||0)-new Date(a.created_at||0)).slice(0,5);
 function customSubmit(e){e.preventDefault();window.open(wa('Hi Hausly Studio! I would like a custom frame. Name: '+customName+'. My idea: '+customIdea+'. Please share options and pricing.'),'_blank','noopener,noreferrer');setCustomOpen(false);}
 const feedback=wa('Hi Hausly Studio! I would like to share feedback about my frame purchase.');
 return <>
 <section className="hero"><div className="hero-main"><div className="hero-copy"><div className="hero-kicker"><span/> THE HAUSLY COLLECTION</div><h1>Your favourite cars,<br/><em>framed in style.</em></h1><p>Automotive display frames, crafted to bring the cars you love into your space. Discover your next favourite piece from Hausly Studio.</p></div><div className="hero-showcase"><img className="hero-showcase-image" src="/hausly-hero.png" alt="Hausly Studio automotive display frame featuring a miniature supercar" fetchPriority="high"/></div></div><div className="hero-foot"><span><ImageIcon size={16}/> Automotive art for your space</span><span>DESIGNED BY HAUSLY STUDIO</span></div></section>
 <main className="catalogue" id="collection">
 {bestsellers.length>0&&<section className="merch-section"><div className="merch-heading"><div><span className="eyebrow"><Sparkles size={13}/> CUSTOMER FAVOURITES</span><h2>Best-selling frames</h2></div><span>HANDPICKED BY HAUSLY</span></div><div className="featured-grid">{bestsellers.map(p=><ProductCard key={p.id} product={p}/>)}</div></section>}
 {recent.length>0&&<section className="merch-section recent-section"><div className="merch-heading"><div><span className="eyebrow"><Clock3 size={13}/> FRESH FROM THE STUDIO</span><h2>Recently added</h2></div><span>NEW ARRIVALS</span></div><div className="recent-strip">{recent.map(p=><a href="#collection" key={p.id} className="recent-item"><img src={p.image_url||''} alt="" loading="lazy"/><span><strong>{p.name}</strong><small>{p.product_code}</small></span></a>)}</div></section>}
 <div className="section-heading"><div><span className="eyebrow">EXPLORE OUR WORK</span><h2>Our Collection <span>({products.length})</span></h2></div><div className="catalogue-controls"><label className="search-box"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search frames..."/></label><label className="availability-filter"><span>Availability</span><select value={availability} onChange={e=>setAvailability(e.target.value)} aria-label="Filter frames by availability"><option>All availability</option>{availabilityOptions.map(o=><option key={o}>{o}</option>)}</select></label></div></div>
 <div className="category-tabs" role="group" aria-label="Filter by car brand">{categories.map(c=><button type="button" key={c} className={category===c?'active':''} onClick={()=>setCategory(c)}>{c}</button>)}</div>
 {!loading&&!error&&<p className="results-count">Showing {filtered.length} of {products.length} frames</p>}
 {loading?<div className="notice">Loading collection…</div>:error?<div className="notice error">{error}</div>:filtered.length?<div className="product-grid">{filtered.map(p=><ProductCard key={p.id} product={p}/>)}</div>:<div className="empty-state"><ImageIcon size={30}/><h3>{search||availability!=='All availability'||category!=='All'?'No matching frames':'Collection coming soon'}</h3><p>Try changing your filters, or ask us about a custom frame.</p></div>}
 </main>
 <section className="custom-order-section"><div><span className="eyebrow">MADE FOR YOUR WALL</span><h2>Have a dream car in mind?</h2><p>Tell us what you love. We’ll help you create a frame that feels personal to you.</p></div><button className="custom-order-button" onClick={()=>setCustomOpen(true)}><MessageCircle size={17}/> Request a custom frame</button></section>
 {customOpen&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setCustomOpen(false)}}><form className="custom-modal" onSubmit={customSubmit}><button type="button" className="modal-close" aria-label="Close" onClick={()=>setCustomOpen(false)}><X/></button><span className="eyebrow">CUSTOM ORDER</span><h2>Let's create your frame.</h2><label>Your name<input required value={customName} onChange={e=>setCustomName(e.target.value)} placeholder="Name"/></label><label>What would you like?<textarea required rows="4" value={customIdea} onChange={e=>setCustomIdea(e.target.value)} placeholder="Car model, colour, size or design idea…"/></label><button className="custom-order-button" type="submit"><Send size={16}/> Continue on WhatsApp</button></form></div>}
 <section className="reviews-section"><div className="reviews-heading"><div><span className="eyebrow">KIND WORDS</span><h2>Made to be loved.</h2><p>Customer feedback, shared with permission.</p></div><a href={feedback} target="_blank" rel="noreferrer"><MessageCircle size={16}/> Share your experience</a></div>{reviews.length?<div className="review-grid">{reviews.map(r=><article className="review-card" key={r.id}><div className="review-stars" aria-label={r.rating+' out of 5 stars'}>{Array.from({length:5},(_,i)=><Star key={i} size={14} fill={i<r.rating?'currentColor':'none'}/>)}</div><p>“{r.review_text}”</p><strong>{r.customer_name}</strong><small>HAUSLY CUSTOMER</small></article>)}</div>:<div className="review-empty"><Star size={20}/><p>Your experience could be featured here. We'd love to hear from you.</p><a href={feedback} target="_blank" rel="noreferrer">Send us your feedback ↗</a></div>}</section>
 <footer className="footer"><span>© {new Date().getFullYear()} HAUSLY STUDIO</span><a className="footer-instagram" href="https://www.instagram.com/hauslystudio.in" target="_blank" rel="noreferrer">FOLLOW US ON INSTAGRAM ↗</a><span>MADE WITH CARE · ENQUIRE ON WHATSAPP</span></footer>
 </>;
}
