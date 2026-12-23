import { Link, NavLink } from 'react-router-dom';
import { Shield, ArrowUpRight, Instagram } from 'lucide-react';

function OfferRibbon() {
  const offers = [
    { count: '1', discount: '7.5%' },
    { count: '2', discount: '15%' },
    { count: '3', discount: '20%' },
    { count: '4', discount: '25%' },
  ];
  return (
    <div className="offer-ribbon tiered-offer-ribbon" role="note" aria-label="Selection offers: buy 1 get 7.5 percent off, buy 2 get 15 percent off, buy 3 get 20 percent off, buy 4 or more get 25 percent off MRP">
      <div className="tiered-offer-track">
        {offers.map(offer => <div className="tiered-offer" key={offer.count}><strong>Buy {offer.count}{offer.count === '4' ? '+' : ''}</strong><span>get {offer.discount} off</span><small>on MRP</small></div>)}
      </div>
    </div>
  );
}

export default function Header() {
  return <>
    <OfferRibbon />
    <header className="site-header"><Link className="brand" to="/"><span className="brand-mark">H</span><span>HAUSLY <small>STUDIO</small></span></Link><nav><NavLink to="/" end>Collection</NavLink><NavLink to="/about">About us</NavLink><NavLink to="/corporate-orders">Corporate orders</NavLink><a className="instagram-link" href="https://www.instagram.com/hauslystudio.in" target="_blank" rel="noreferrer" aria-label="Visit Hausly Studio on Instagram"><Instagram size={16}/> Instagram</a><Link className="admin-link" to="/admin"><Shield size={15}/> Admin Space <ArrowUpRight size={14}/></Link></nav></header>
  </>;
}
