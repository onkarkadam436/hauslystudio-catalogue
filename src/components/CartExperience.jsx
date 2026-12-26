import { useEffect, useMemo, useState } from 'react';
import { ShoppingBag, X, Trash2, MessageCircle } from 'lucide-react';
import { useWhatsAppNumber } from '../lib/whatsapp';
const STORAGE_KEY='hauslystudio-temporary-cart-v1';
const available=value=>['available','in stock'].includes(String(value||'').trim().toLowerCase());
const money=value=>Number(value||0).toLocaleString('en-IN');
const discountFor=count=>count>=3?20:count===2?15:count===1?7.5:0;
const percent=value=>Number.isInteger(value)?value+'%':value+'%';
export default function CartExperience(){
 const whatsappNumber = useWhatsAppNumber();
 const [items,setItems]=useState(()=>{try{const saved=JSON.parse(localStorage.getItem(STORAGE_KEY)||'[]');return Array.isArray(saved)?saved.filter(item=>item&&item.id&&available(item.availability)):[]}catch{return[]}});
 const [open,setOpen]=useState(false);
 const [cartNotice,setCartNotice]=useState('');
 useEffect(()=>{localStorage.setItem(STORAGE_KEY,JSON.stringify(items))},[items]);
 useEffect(()=>{
  const add=event=>{const product=event.detail;if(!product||!available(product.availability))return;setItems(current=>current.some(item=>item.id===product.id)?current:[...current,product]);setCartNotice('Woohoo! One step closer to making it yours.');setOpen(true)};
  const sync=event=>{const catalogue=event.detail;if(!Array.isArray(catalogue))return;const current=new Map(catalogue.map(product=>[product.id,product]));setItems(rows=>rows.flatMap(item=>{const latest=current.get(item.id);return latest&&available(latest.availability)?[latest]:[]}))};
  window.addEventListener('hausly-cart-add',add);window.addEventListener('hausly-catalogue-sync',sync);
  return()=>{window.removeEventListener('hausly-cart-add',add);window.removeEventListener('hausly-catalogue-sync',sync)};
 },[]);
 const total=useMemo(()=>items.reduce((sum,item)=>sum+(Number(item.price)||0),0),[items]);
 const discountRate=discountFor(items.length),discountAmount=total*discountRate/100,discountedTotal=total-discountAmount;
 const hasUnknownPrice=items.some(item=>!(Number(item.price)>0));
 const message=[
  'Hi Hausly Studio! 👋',
  'I would like to enquire about these frames:',
  '',
  ...items.map((item,index)=>[
   (index+1)+'. *'+item.name+'*',
   '   Code: '+item.product_code,
   '   Size: '+item.size,
   '   MRP: '+(Number(item.price)>0?'₹'+money(item.price):'Price on request')
  ].join('\n')),
  '',
  '*ORDER SUMMARY*',
  'Total MRP: '+(!hasUnknownPrice?'₹'+money(total):'Price on request for some items'),
  'Offer applied: '+(items.length?percent(discountRate)+' off MRP':'No offer applied'),
  'You save: '+(!hasUnknownPrice?'₹'+money(discountAmount):'To be confirmed'),
  '*Discounted MRP: '+(!hasUnknownPrice?'₹'+money(discountedTotal):'Price on request')+'*',
  '',
  'Please confirm availability and delivery details.'
 ].join('\n');
 const whatsappUrl='https://wa.me/'+whatsappNumber+'?text='+encodeURIComponent(message);
 return <>
 <button className="cart-fab" type="button" onClick={()=>setOpen(true)} aria-label={'Open cart, '+items.length+' items'}><ShoppingBag size={19}/><span>My Cart</span><b>{items.length}</b></button>
 {open&&<div className="cart-backdrop" onMouseDown={event=>{if(event.target===event.currentTarget)setOpen(false)}}><aside className="cart-panel" role="dialog" aria-modal="true" aria-label="Your cart">
 <div className="cart-head"><div><span className="eyebrow">HAUSLY STUDIO</span><h2>Your Cart <small>({items.length})</small></h2></div><button type="button" className="cart-close" onClick={()=>setOpen(false)} aria-label="Close cart"><X/></button></div>
 {cartNotice&&<p className="cart-add-notice" role="status">{cartNotice}</p>}
 {items.length?<><div className="cart-items">{items.map(item=><article className="cart-item" key={item.id}><div className="cart-item-image">{item.image_url?<img src={item.image_url} alt=""/>:<ShoppingBag size={22}/>}</div><div className="cart-item-copy"><span>{item.product_code}</span><strong>{item.name}</strong><small>{item.size} · Available</small><b>{Number(item.price)>0?'₹'+money(item.price):'Price on request'}</b></div><button type="button" className="cart-remove" onClick={()=>setItems(rows=>rows.filter(row=>row.id!==item.id))} aria-label={'Remove '+item.name}><Trash2 size={16}/></button></article>)}</div>
 <div className="cart-summary"><div className="cart-offer-applied"><span>{items.length?'Buy '+(items.length>=3?'3+':items.length)+' get '+percent(discountRate)+' off on MRP':'Add frames to unlock offers'}</span><b>{items.length?'OFFER APPLIED':'HAUSLY OFFERS'}</b></div><div className="cart-price-line"><span>Total MRP ({items.length} {items.length===1?'frame':'frames'})</span><strong>{!hasUnknownPrice&&total>0?'₹'+money(total):'Price on request'}</strong></div><div className="cart-price-line cart-discount-line"><span>Discount ({percent(discountRate)})</span><strong>{!hasUnknownPrice&&total>0?'− ₹'+money(discountAmount):'—'}</strong></div><div className="cart-payable-line"><span>Discounted MRP</span><strong>{!hasUnknownPrice&&total>0?'₹'+money(discountedTotal):'Price on request'}</strong></div><small>{hasUnknownPrice?'Some frame prices are not listed. Final discounted total will be confirmed by our team.':'Discount is calculated automatically from the number of selected frames. Delivery charges, if any, are confirmed separately.'}</small><a href={whatsappUrl} className="cart-whatsapp" target="_blank" rel="noreferrer"><MessageCircle size={18}/> Send WhatsApp enquiry</a><button type="button" className="cart-clear" onClick={()=>setItems([])}>Clear cart</button></div></>:<div className="cart-empty"><ShoppingBag size={34}/><h3>Your cart is empty</h3><p>Add available frames to your cart and they’ll appear here.</p><button type="button" onClick={()=>{setOpen(false);document.getElementById('collection')?.scrollIntoView({behavior:'smooth'})}}>Explore collection</button></div>}
 </aside></div>}
 </>;
}
