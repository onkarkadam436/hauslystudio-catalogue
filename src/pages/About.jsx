import { Link } from 'react-router-dom';
import { ArrowRight, Instagram, MessageCircle, Sparkles, CarFront, Frame } from 'lucide-react';

const instagram = 'https://www.instagram.com/hauslystudio.in';
const whatsapp = 'https://wa.me/917038170065?text=' + encodeURIComponent('Hi Hausly Studio! I would love to know more about your automotive display frames.');

export default function About() {
  return <main className="about-page">
    <section className="about-hero">
      <span className="eyebrow">A LITTLE ABOUT US</span>
      <h1>For the love of cars.<br/><em>Made to be displayed.</em></h1>
      <p>Hausly Studio brings automotive passion into your everyday space through aesthetic display frames inspired by the cars you love.</p>
      <div className="about-hero-note"><span>HAUSLY STUDIO</span><span>AUTOMOTIVE ART FOR YOUR SPACE</span></div>
    </section>
    <section className="about-story">
      <div className="about-story-mark">H.</div>
      <div className="about-story-copy">
        <span className="eyebrow">OUR STORY</span>
        <h2>Your space should say something about you.</h2>
        <p>Some people admire cars for their design. Some love the sound, the speed, the history or the memories attached to a favourite model. We believe that passion deserves a place beyond the road.</p>
        <p>That idea is at the heart of Hausly Studio: a curated collection of automotive display frames that lets you bring a little of your favourite car culture into your room, desk setup or personal space.</p>
      </div>
    </section>
    <section className="about-values">
      <div className="about-section-heading"><span className="eyebrow">THE HAUSLY APPROACH</span><h2>Small details. Big passion.</h2></div>
      <div className="about-value-grid">
        <article><CarFront/><span>01 / AUTOMOTIVE INSPIRED</span><h3>Made for car enthusiasts</h3><p>From timeless classics to modern supercars, our collection celebrates the machines and designs that stay with us.</p></article>
        <article><Frame/><span>02 / DISPLAY YOUR STYLE</span><h3>A frame with personality</h3><p>Give your favourite automotive aesthetic a place in your home, workspace or collection corner.</p></article>
        <article><Sparkles/><span>03 / YOUR IDEA, TOO</span><h3>Custom frame enquiries</h3><p>Have a particular car, colour or concept in mind? Tell us what you are imagining and let's explore it together.</p></article>
      </div>
    </section>
    <section className="about-cta">
      <span className="eyebrow">WELCOME TO HAUSLY</span>
      <h2>Find the frame that feels like you.</h2>
      <p>Explore the collection or get in touch about a custom idea. We'd love to hear what you have in mind.</p>
      <div><Link className="about-primary-link" to="/#collection">Explore the collection <ArrowRight size={16}/></Link><a className="about-secondary-link" href={whatsapp} target="_blank" rel="noreferrer"><MessageCircle size={16}/> Chat with us</a></div>
      <a className="about-instagram-link" href={instagram} target="_blank" rel="noreferrer"><Instagram size={15}/> @hauslystudio.in</a>
    </section>
  </main>;
}
