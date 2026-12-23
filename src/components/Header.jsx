import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Shield, ArrowUpRight, Instagram, Menu, X } from 'lucide-react';

function OfferRibbon() {
  const offers = [
    { count: '1', discount: '7.5%' },
    { count: '2', discount: '15%' },
    { count: '3+', discount: '20%' },
  ];
  return (
    <div className="offer-ribbon tiered-offer-ribbon" role="note" aria-label="Selection offers: buy 1 get 7.5 percent off, buy 2 get 15 percent off, buy 3 or more get 20 percent off MRP">
      <div className="tiered-offer-track">
        {offers.map(offer => <div className="tiered-offer" key={offer.count}><strong>Buy {offer.count}{offer.count === '3+' ? '' : ''}</strong><span>get {offer.discount} off</span><small>on MRP</small></div>)}
      </div>
      <a className="ribbon-instagram-link" href="https://www.instagram.com/hauslystudio.in" target="_blank" rel="noreferrer" aria-label="Follow Hausly Studio on Instagram" title="Follow us on Instagram">
        <Instagram size={20} strokeWidth={2}/>
      </a>
    </div>
  );
}

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const closeMobileMenu = () => setMobileMenuOpen(false);
  return <>
    <header className="site-header">
      <div className="mobile-header-actions">
        <a className="mobile-instagram-link" href="https://www.instagram.com/hauslystudio.in" target="_blank" rel="noreferrer" aria-label="Visit Hausly Studio on Instagram"><Instagram size={19}/></a>
        <button className="mobile-menu-toggle" type="button" aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'} aria-expanded={mobileMenuOpen} onClick={() => setMobileMenuOpen(open => !open)}>
          {mobileMenuOpen ? <X size={22}/> : <Menu size={22}/>}
        </button>
      </div>
      <Link className="brand" to="/" onClick={closeMobileMenu}><span className="brand-mark">H</span><span>HAUSLY <small>STUDIO</small></span></Link>
      <nav className={mobileMenuOpen ? 'mobile-menu-open' : ''} aria-label="Main navigation">
        <NavLink to="/" end onClick={closeMobileMenu}>Collection</NavLink>
        <NavLink to="/corporate-orders" onClick={closeMobileMenu}>Corporate orders</NavLink>
        <NavLink to="/about" onClick={closeMobileMenu}>About us</NavLink>
        <Link className="admin-link" to="/admin" onClick={closeMobileMenu}><Shield size={15}/> Admin Space <ArrowUpRight size={14}/></Link>
      </nav>
    </header>
    <OfferRibbon />
  </>;
}
