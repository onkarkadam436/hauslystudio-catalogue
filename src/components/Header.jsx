import { Link, NavLink } from 'react-router-dom';
import { Shield, ArrowUpRight, Instagram } from 'lucide-react';

export default function Header() {
  return <header className="site-header"><Link className="brand" to="/"><span className="brand-mark">H</span><span>HAUSLY <small>STUDIO</small></span></Link><nav><NavLink to="/" end>Collection</NavLink><a className="instagram-link" href="https://www.instagram.com/hauslystudio.in" target="_blank" rel="noreferrer" aria-label="Visit Hausly Studio on Instagram"><Instagram size={16}/> Instagram</a><Link className="admin-link" to="/admin"><Shield size={15}/> Admin Login <ArrowUpRight size={14}/></Link></nav></header>;
}
