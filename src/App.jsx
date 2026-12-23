import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Home from './pages/Home';
import Admin from './pages/Admin';
import About from './pages/About';
import CartExperience from './components/CartExperience';
import ScrollNavigation from './components/ScrollNavigation';
import CorporateOrders from './pages/CorporateOrders';
import ProductDetail from './pages/ProductDetail';
export default function App() { return <BrowserRouter><Header/><Routes><Route path="/" element={<Home/>}/><Route path="/admin" element={<Admin/>}/><Route path="/about" element={<About/>}/><Route path="/corporate-orders" element={<CorporateOrders/>}/><Route path="/product/:id" element={<ProductDetail/>}/><Route path="*" element={<Home/>}/></Routes><CartExperience/><ScrollNavigation/></BrowserRouter>; }
