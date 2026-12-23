import { useState } from 'react';
import { Link } from 'react-router-dom';
import { getProductDetailPath, shareProductLink } from '../lib/productLinks';
import { MessageCircle, Share2, Check, ShoppingBag } from 'lucide-react';

const whatsappNumber='917038170065';
const isAvailable=value=>['available','in stock'].includes(String(value||'').trim().toLowerCase());
const formatPrice=value=>Number(value||0)>0?'₹'+Number(value).toLocaleString('en-IN'):'Price on request';

export default function ProductCard({product,highlight=false}){
 const [copied,setCopied]=useState(false);
 const canAdd=isAvailable(product.availability),formattedPrice=formatPrice(product.price);
 const detailUrl=product?.id?getProductDetailPath(product.id):'/';
 const message="Hi Hausly Studio! I'm interested in this frame.\nProduct Code: "+product.product_code+"\nName: "+product.name+"\nSize: "+product.size+"\nMRP: "+formattedPrice+"\nPlease share more details.";
 const href='https://wa.me/'+whatsappNumber+'?text='+encodeURIComponent(message);
 function addToCart(){if(!canAdd)return;window.dispatchEvent(new CustomEvent('hausly-cart-add',{detail:product}));}
 async function shareProduct(){const data={title:product.name,text:product.name+' · '+product.product_code+' · '+formattedPrice+' — Hausly Studio',url:shareUrl};try{if(navigator.share)await navigator.share(data);else if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(data.text+'\n'+data.url);setCopied(true);window.setTimeout(()=>setCopied(false),1800)}else window.prompt('Copy product link:',shareUrl)}catch(e){if(e.name!=='AbortError')console.error('Share failed',e)}}
 return <article id={"product-"+product.id} className={"product-card"+(highlight?" product-card-highlight":"")}>
  <Link to={detailUrl} className="product-image-action" aria-label={'Open '+product.name+' product page'}>
   <div className="product-image-wrap">{product.image_url?<img src={product.image_url} alt={product.name} loading="lazy"/>:<div className="image-placeholder"><span>HAUSLY</span><small>FRAME COLLECTION</small></div>}<span className={'availability '+(canAdd?'in-stock':'status-neutral')}>{product.availability||'Contact for availability'}</span><span className="quick-view">View frame <span aria-hidden="true">↗</span></span></div>
  </Link>
  <div className="product-info"><div className="product-code">{product.product_code}</div><Link to={detailUrl} className="product-title-link"><h2>{product.name}</h2></Link><p className="product-size">Size: {product.size}</p><div className="product-price-row"><span className="price-label">MRP</span><p className="product-price">{formattedPrice}</p></div><div className="product-actions"><a className="whatsapp-button" href={href} target="_blank" rel="noreferrer"><MessageCircle size={16}/> Enquire</a><button type="button" className="share-product-button" onClick={shareProduct} aria-label={'Share '+product.name} title={copied?'Copied':'Share product'}>{copied?<Check size={16}/>:<Share2 size={16}/>}</button></div><button type="button" className="add-to-cart-button" disabled={!canAdd} onClick={addToCart}><ShoppingBag size={16}/> {canAdd?'Add to Cart':'Currently unavailable'}</button></div>
 </article>;
}
