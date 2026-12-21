import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Home from './pages/Home';
import Admin from './pages/Admin';
import About from './pages/About';
import CartExperience from './components/CartExperience';
export default function App() { return <BrowserRouter><Header/><Routes><Route path="/" element={<Home/>}/><Route path="/admin" element={<Admin/>}/><Route path="/about" element={<About/>}/><Route path="*" element={<Home/>}/></Routes><CartExperience/></BrowserRouter>; }
