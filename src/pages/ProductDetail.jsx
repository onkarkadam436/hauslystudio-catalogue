import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Minus, Plus, RotateCcw, MessageCircle, ShoppingBag, Share2, Check } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

const whatsappNumber='917038170065';
const available=value=>['available','in stock'].includes(String(value||'').trim().toLowerCase());
const price=value=>Number(value||0)>0?'₹'+Number(value).toLocaleString('en-IN'):'Price on request';

export default function ProductDetail(){
 const {id}=useParams();
 const [product,setProduct]=useState(null),[loading,setLoading]=useState(true),[error,setError]=useState(''),[zoom,setZoom]=useState(1),[copied,setCopied]=useState(false);
 useEffect(()=>{let active=true;async function load(){if(!isSupabaseConfigured){setError('The product catalogue is temporarily unavailable.');setLoading(false);return;}const result=await supabase.from('products').select('*').eq('id',id).maybeSingle();if(!active)return;if(result.error||!result.data)setError('We could not find this frame. It may have been removed from the collection.');else setProduct(result.data);setLoading(false);}load();return()=>{active=false};},[id]);
 const canAdd=product&&available(product.availability);
 const message=product?'Hi Hausly Studio! I would like to enquire about this frame.\nProduct: '+product.name+'\nCode: '+product.product_code+'\nSize: '+product.size+'\nMRP: '+price(product.price)+'\nPlease confirm availability and delivery details.':'';
 const enquiryUrl='https://wa.me/'+whatsappNumber+'?text='+encodeURIComponent(message);
 function addToCart(){if(product&&canAdd)window.dispatchEvent(new CustomEvent('hausly-cart-add',{detail:product}));}
 async function shareProduct(){if(!product)return;const url=window.location.href;try{if(navigator.share)await navigator.share({title:product.name,text:product.name+' · '+product.product_code+' — Hausly Studio',url});else if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(url);setCopied(true);window.setTimeout(()=>setCopied(false),1800)}else window.prompt('Copy product link:',url)}catch(e){if(e.name!=='AbortError')console.error('Share failed',e)}}
 return <main className="product-detail-page">
  <div className="product-detail-top"><Link to="/#collection" className="product-back-link"><ArrowLeft size={16}/> Back to collection</Link><span className="eyebrow">HAUSLY STUDIO · FRAME DETAILS</span></div>
  {loading?<div className="product-detail-message">Loading frame details…</div>:error?<div className="product-detail-message"><h1>Frame unavailable</h1><p>{error}</p><Link className="product-back-button" to="/">Explore the collection</Link></div>:<section className="product-detail-layout">
   <div className="product-detail-visual">
    <div className="product-detail-image-stage"><div className="product-detail-image-inner" style={{transform:'scale('+zoom+')'}}>{product.image_url?<img src={product.image_url} alt={product.name}/>:<div className="image-placeholder">HAUSLY</div>}</div></div>
    <div className="product-zoom-controls" aria-label="Image zoom controls"><button type="button" onClick={()=>setZoom(v=>Math.max(.75,Number((v-.25).toFixed(2))))} disabled={zoom<=.75} aria-label="Zoom out" title="Zoom out"><Minus size={17}/></button><input type="range" min="0.75" max="2.5" step="0.05" value={zoom} onChange={e=>setZoom(Number(e.target.value))} aria-label="Image zoom level"/><button type="button" onClick={()=>setZoom(v=>Math.min(2.5,Number((v+.25).toFixed(2))))} disabled={zoom>=2.5} aria-label="Zoom in" title="Zoom in"><Plus size={17}/></button><button type="button" onClick={()=>setZoom(1)} aria-label="Reset zoom" title="Reset zoom"><RotateCcw size={15}/></button><span>{Math.round(zoom*100)}%</span></div>
   </div>
   <div className="product-detail-copy"><span className="eyebrow">THE HAUSLY COLLECTION</span><span className="product-code">{product.product_code}</span><h1>{product.name}</h1><p className="product-detail-size">Frame size · {product.size}</p><span className={'availability '+(canAdd?'in-stock':'status-neutral')}>{product.availability||'Contact for availability'}</span><div className="product-detail-price"><small>MRP</small><strong>{price(product.price)}</strong></div><p className="product-detail-description">A thoughtful display piece for the cars and designs you love. Made to bring your favourite automotive art into your space.</p><div className="product-detail-actions"><a className="whatsapp-button" href={enquiryUrl} target="_blank" rel="noreferrer"><MessageCircle size={17}/> Enquire on WhatsApp</a>{canAdd&&<button type="button" className="add-to-cart-button" onClick={addToCart}><ShoppingBag size={17}/> Add to Cart</button>}<button type="button" className="product-detail-share" onClick={shareProduct}>{copied?<Check size={16}/>:<Share2 size={16}/>} {copied?'Link copied':'Share this frame'}</button></div></div>
  </section>}
 </main>;
}
