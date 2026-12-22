import { Link, NavLink } from 'react-router-dom';
import { Shield, ArrowUpRight, Instagram } from 'lucide-react';

function OfferRibbon() {
  const offer = 'SPECIAL OFFER  •  BUY 4 FRAMES, GET THE 5TH FREE';
  return (
    <div className="offer-ribbon" role="note" aria-label="Special offer: Buy 4 frames, get the fifth free">
      <div className="offer-ribbon-track">
        <span className="offer-ribbon-group">{offer}<span aria-hidden="true" className="offer-ribbon-star">✦</span> HAUSLY STUDIO</span>
        <span className="offer-ribbon-group" aria-hidden="true">{offer}<span className="offer-ribbon-star">✦</span> HAUSLY STUDIO</span>
      </div>
    </div>
  );
}

export default function Header() {
  return <>
    <OfferRibbon />
    <header className="site-header"><Link className="brand" to="/"><span className="brand-mark">H</span><span>HAUSLY <small>STUDIO</small></span></Link><nav><NavLink to="/" end>Collection</NavLink><NavLink to="/about">About us</NavLink><NavLink to="/corporate-orders">Corporate orders</NavLink><a className="instagram-link" href="https://www.instagram.com/hauslystudio.in" target="_blank" rel="noreferrer" aria-label="Visit Hausly Studio on Instagram"><Instagram size={16}/> Instagram</a><Link className="admin-link" to="/admin"><Shield size={15}/> Admin Login <ArrowUpRight size={14}/></Link></nav></header>
  </>;
}
