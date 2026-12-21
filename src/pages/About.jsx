import { Link } from 'react-router-dom';
import { ArrowRight, Instagram, MessageCircle, Sparkles, CarFront, Frame, Heart, PackageCheck } from 'lucide-react';

const instagram = 'https://www.instagram.com/hauslystudio.in';
const whatsapp = 'https://wa.me/917038170065?text=' + encodeURIComponent('Hi Hausly Studio! I would love to know more about your automotive display frames.');

export default function About() {
  return <main className="about-page">
    <section className="about-hero">
      <div className="about-hero-inner">
        <span className="eyebrow">THE STORY BEHIND THE FRAME</span>
        <h1>For the love of cars.<br/><em>Made to be displayed.</em></h1>
        <p>We turn automotive admiration into considered display pieces for the spaces you call your own.</p>
        <div className="about-hero-note"><span>HAUSLY STUDIO</span><span>DESIGN · DETAIL · PASSION</span></div>
      </div>
    </section>
    <section className="about-intro">
      <div className="about-intro-label"><span className="eyebrow">01 / OUR POINT OF VIEW</span><span className="about-vertical-word">DRIVEN BY DETAIL</span></div>
      <div className="about-intro-copy">
        <h2>A great car is more than a machine. <em>It’s a feeling.</em></h2>
        <p>It might be the silhouette of a timeless classic, the character of a track legend or the shape of a dream supercar. For enthusiasts, certain cars stay with us long after the engine is quiet.</p>
        <p>Hausly Studio was imagined around that feeling. We create automotive-inspired display frames that bring a little of the world you love into your room, workspace or collection corner.</p>
      </div>
      <div className="about-intro-stamp"><span>H</span><small>EST. HAUSLY STUDIO</small></div>
    </section>
    <section className="about-values">
      <div className="about-section-heading"><span className="eyebrow">02 / WHAT WE’RE ABOUT</span><h2>Passion, framed with purpose.</h2><p>A few things guide the way we think about every display.</p></div>
      <div className="about-value-grid">
        <article><div className="about-value-icon"><CarFront/></div><span>01 — AUTOMOTIVE CULTURE</span><h3>Inspired by the machines we admire</h3><p>From iconic classics to modern performance cars, our collection celebrates automotive design and the stories behind it.</p></article>
        <article><div className="about-value-icon"><Frame/></div><span>02 — DISPLAY YOUR STYLE</span><h3>Made to belong in your space</h3><p>More than a picture on a wall, a frame can become a personal detail in your room, desk setup or favourite corner.</p></article>
        <article><div className="about-value-icon"><Sparkles/></div><span>03 — PERSONAL IDEAS</span><h3>Your favourite car, your way</h3><p>Have a particular model, colour or theme in mind? Share your idea with us and ask about a custom frame.</p></article>
      </div>
    </section>
    <section className="about-promise">
      <div className="about-promise-heading"><span className="eyebrow">03 / THE HAUSLY EXPERIENCE</span><h2>Thoughtful details.<br/><em>A personal touch.</em></h2></div>
      <div className="about-promise-items">
        <div><Heart/><p><strong>Chosen with passion</strong><span>A curated eye for automotive-inspired designs.</span></p></div>
        <div><PackageCheck/><p><strong>Made to be gifted or kept</strong><span>A distinctive piece for your own space or someone who loves cars.</span></p></div>
        <div><MessageCircle/><p><strong>Here to help</strong><span>Talk to us about availability, sizing and custom ideas.</span></p></div>
      </div>
    </section>
    <section className="about-cta">
      <span className="eyebrow">WELCOME TO HAUSLY STUDIO</span>
      <h2>Make room for what moves you.</h2>
      <p>Explore the collection, find a favourite or tell us about the frame you have been imagining.</p>
      <div><Link className="about-primary-link" to="/#collection">Explore the collection <ArrowRight size={16}/></Link><a className="about-secondary-link" href={whatsapp} target="_blank" rel="noreferrer"><MessageCircle size={16}/> Chat with us</a></div>
      <a className="about-instagram-link" href={instagram} target="_blank" rel="noreferrer"><Instagram size={15}/> @hauslystudio.in</a>
    </section>
  </main>;
}
