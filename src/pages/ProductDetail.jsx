import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Minus, Plus, RotateCcw, MessageCircle, ShoppingBag, Share2, Check } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { shareProductLink } from '../lib/productLinks';

const whatsappNumber='917038170065';
const available=value=>['available','in stock'].includes(String(value||'').trim().toLowerCase());
const price=value=>Number(value||0)>0?'₹'+Number(value).toLocaleString('en-IN'):'Price on request';

export default function ProductDetail(){
 const {id}=useParams();
 const [product,setProduct]=useState(null),[loading,setLoading]=useState(true),[error,setError]=useState(''),[zoom,setZoom]=useState(1),[pan,setPan]=useState({x:0,y:0}),[copied,setCopied]=useState(false);\n const stageRef=useRef(null),dragRef=useRef(null),pointersRef=useRef(new Map()),pinchRef=useRef(null);
 useEffect(()=>{let active=true;async function load(){if(!isSupabaseConfigured){setError('The product catalogue is temporarily unavailable.');setLoading(false);return;}const result=await supabase.from('products').select('*').eq('id',id).maybeSingle();if(!active)return;if(result.error||!result.data)setError('We could not find this frame. It may have been removed from the collection.');else setProduct(result.data);setLoading(false);}load();return()=>{active=false};},[id]);
 const canAdd=product&&available(product.availability);
 const message=product?'Hi Hausly Studio! I would like to enquire about this frame.\nProduct: '+product.name+'\nCode: '+product.product_code+'\nSize: '+product.size+'\nMRP: '+price(product.price)+'\nPlease confirm availability and delivery details.':'';
 const enquiryUrl='https://wa.me/'+whatsappNumber+'?text='+encodeURIComponent(message);
 function addToCart(){if(product&&canAdd)window.dispatchEvent(new CustomEvent('hausly-cart-add',{detail:product}));}
 function zoomAt(nextZoom,clientX,clientY){
  const stage=stageRef.current,next=Math.max(1,Math.min(4,Number(nextZoom.toFixed(2))));
  if(!stage){setZoom(next);return;}
  const rect=stage.getBoundingClientRect(),px=clientX==null?0:clientX-(rect.left+rect.width/2),py=clientY==null?0:clientY-(rect.top+rect.height/2);
  setPan(current=>({x:px+(current.x-px)*(next/zoom),y:py+(current.y-py)*(next/zoom)}));setZoom(next);
 }
 function handlePointerDown(event){
  if(event.pointerType==='mouse'&&event.button!==0)return;
  event.currentTarget.setPointerCapture(event.pointerId);pointersRef.current.set(event.pointerId,{x:event.clientX,y:event.clientY});
  if(pointersRef.current.size===1)dragRef.current={x:event.clientX,y:event.clientY,panX:pan.x,panY:pan.y};
  if(pointersRef.current.size===2){const pts=[...pointersRef.current.values()];pinchRef.current={distance:Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y),zoom,centerX:(pts[0].x+pts[1].x)/2,centerY:(pts[0].y+pts[1].y)/2};dragRef.current=null;}
 }
 function handlePointerMove(event){
  if(!pointersRef.current.has(event.pointerId))return;pointersRef.current.set(event.pointerId,{x:event.clientX,y:event.clientY});
  if(pointersRef.current.size===2&&pinchRef.current){const pts=[...pointersRef.current.values()],distance=Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y);zoomAt(pinchRef.current.zoom*distance/pinchRef.current.distance,pinchRef.current.centerX,pinchRef.current.centerY);return;}
  if(dragRef.current&&zoom>1)setPan({x:dragRef.current.panX+event.clientX-dragRef.current.x,y:dragRef.current.panY+event.clientY-dragRef.current.y});
 }
 function handlePointerUp(event){
  pointersRef.current.delete(event.pointerId);if(pointersRef.current.size<2)pinchRef.current=null;
  if(!pointersRef.current.size)dragRef.current=null;else{const remaining=[...pointersRef.current.values()][0];dragRef.current={x:remaining.x,y:remaining.y,panX:pan.x,panY:pan.y};}
 }
 function handleWheel(event){event.preventDefault();zoomAt(zoom*(event.deltaY<0?1.12:1/1.12),event.clientX,event.clientY);}
 function changeZoom(value){zoomAt(value);}
 function resetZoom(){setZoom(1);setPan({x:0,y:0});}
 async function shareProduct(){if(!product)return;try{await shareProductLink(product,()=>{setCopied(true);window.setTimeout(()=>setCopied(false),1800)})}catch(e){console.error('Share failed',e);window.alert('Could not create this product link. Please refresh and try again.')}}
 return <main className="product-detail-page">
  <div className="product-detail-top"><Link to="/#collection" className="product-back-link"><ArrowLeft size={16}/> Back to collection</Link><span className="eyebrow">HAUSLY STUDIO · FRAME DETAILS</span></div>
  {loading?<div className="product-detail-message">Loading frame details…</div>:error?<div className="product-detail-message"><h1>Frame unavailable</h1><p>{error}</p><Link className="product-back-button" to="/">Explore the collection</Link></div>:<section className="product-detail-layout">
   <div className="product-detail-visual">
    <div ref={stageRef} className={'product-detail-image-stage'+(zoom>1?' is-zoomed':'')} onPointerDown={handlePointerDown} onPointerMove={handlePointerMove} onPointerUp={handlePointerUp} onPointerCancel={handlePointerUp} onWheel={handleWheel} role="group" aria-label="Frame image viewer. Zoom with controls, mouse wheel, or pinch. Drag to inspect details.">
     <div className="product-detail-image-inner" style={{transform:'translate('+pan.x+'px, '+pan.y+'px) scale('+zoom+')'}}>{product.image_url?<img src={product.image_url} alt={product.name} draggable="false"/>:<div className="image-placeholder">HAUSLY</div>}</div>
     <span className="product-image-hint">{zoom>1?'Drag to explore details':'Scroll or pinch to zoom · Drag to move'}</span>
    </div>
    <div className="product-zoom-controls" aria-label="Image zoom controls"><button type="button" onClick={()=>changeZoom(zoom-.25)} disabled={zoom<=1} aria-label="Zoom out" title="Zoom out"><Minus size={17}/></button><input type="range" min="1" max="4" step="0.05" value={zoom} onChange={e=>changeZoom(Number(e.target.value))} aria-label="Image zoom level"/><button type="button" onClick={()=>changeZoom(zoom+.25)} disabled={zoom>=4} aria-label="Zoom in" title="Zoom in"><Plus size={17}/></button><button type="button" onClick={resetZoom} aria-label="Reset zoom" title="Reset zoom"><RotateCcw size={15}/></button><span>{Math.round(zoom*100)}%</span></div>
   </div>
   <div className="product-detail-copy"><span className="eyebrow">THE HAUSLY COLLECTION</span><span className="product-code">{product.product_code}</span><h1>{product.name}</h1><p className="product-detail-size">Frame size · {product.size}</p><span className={'availability '+(canAdd?'in-stock':'status-neutral')}>{product.availability||'Contact for availability'}</span><div className="product-detail-price"><small>MRP</small><strong>{price(product.price)}</strong></div><p className="product-detail-description">A thoughtful display piece for the cars and designs you love. Made to bring your favourite automotive art into your space.</p><div className="product-detail-actions"><a className="whatsapp-button" href={enquiryUrl} target="_blank" rel="noreferrer"><MessageCircle size={17}/> Enquire on WhatsApp</a>{canAdd&&<button type="button" className="add-to-cart-button" onClick={addToCart}><ShoppingBag size={17}/> Add to Cart</button>}<button type="button" className="product-detail-share" onClick={shareProduct}>{copied?<Check size={16}/>:<Share2 size={16}/>} {copied?'Link copied':'Share this frame'}</button></div></div>
  </section>}
 </main>;
}
