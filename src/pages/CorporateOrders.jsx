import { Link } from 'react-router-dom';
import { ArrowRight, Building2, Gift, Users, Store, CalendarDays, PackageCheck, MessageCircle } from 'lucide-react';

const whatsapp = 'https://wa.me/917038170065?text=' + encodeURIComponent('Hi Hausly Studio! I would like to enquire about a corporate / bulk order. Please share the available options, pricing and lead time.');

const occasions = [
  { icon: Building2, title: 'Corporate gifting', text: 'Thoughtful gifts for employees, leadership teams, clients and business partners.' },
  { icon: Store, title: 'Showrooms & workspaces', text: 'Automotive-inspired display pieces for offices, reception areas, studios and dealerships.' },
  { icon: Users, title: 'Clubs & communities', text: 'A shared design theme for car clubs, enthusiast groups, meet-ups and team celebrations.' },
  { icon: Gift, title: 'Events & special moments', text: 'Memorable keepsakes for launches, milestones, competitions and celebrations.' },
  { icon: CalendarDays, title: 'Campaigns & occasions', text: 'Customised frame concepts for festive gifting, annual events and brand campaigns.' },
  { icon: PackageCheck, title: 'Bulk collections', text: 'Multiple frames coordinated by size, car theme or colour palette for a consistent look.' }
];

export default function CorporateOrders() {
  return <main className="corporate-page">
    <section className="corporate-hero"><div className="corporate-hero-inner">
      <span className="eyebrow">HAUSLY STUDIO · BUSINESS & BULK ENQUIRIES</span>
      <h1>Make your next<br/><em>gift unforgettable.</em></h1>
      <p>Bring automotive-inspired design to your team, clients, showroom or event. Explore bulk orders and personalised frame ideas with Hausly Studio.</p>
      <div className="corporate-actions"><a className="corporate-primary" href={whatsapp} target="_blank" rel="noreferrer"><MessageCircle size={17}/> Discuss a corporate order <ArrowRight size={16}/></a><Link className="corporate-secondary" to="/">Explore the collection</Link></div>
    </div></section>
    <section className="corporate-content">
      <div className="corporate-section-head"><span className="eyebrow">MADE FOR MORE THAN ONE</span><h2>One thoughtful idea.<br/>Many ways to make it yours.</h2><p>Whether you need a small set of gifts or a coordinated display collection, tell us the occasion and what you have in mind. We’ll help you explore suitable designs and quantities.</p></div>
      <div className="corporate-use-grid">{occasions.map(({icon:Icon,title,text})=><article className="corporate-use-card" key={title}><Icon/><h3>{title}</h3><p>{text}</p></article>)}</div>
      <section className="corporate-process"><span className="eyebrow">A SIMPLE WAY TO GET STARTED</span><h2>From first idea to final frame.</h2><div className="corporate-steps"><article className="corporate-step"><span>01</span><h3>Share your requirement</h3><p>Tell us the approximate quantity, preferred frame size, theme and when you need the order.</p></article><article className="corporate-step"><span>02</span><h3>Discuss the options</h3><p>We’ll connect with you to discuss suitable designs, personalisation possibilities, pricing and timelines.</p></article><article className="corporate-step"><span>03</span><h3>Confirm your order</h3><p>Once the details are agreed, we’ll confirm the order plan and next steps with you.</p></article></div><div className="corporate-note">Every bulk enquiry is different. Pricing, customisation, minimum quantities and delivery timelines are confirmed individually after we understand your requirements.</div></section>
      <section className="corporate-bottom"><span className="eyebrow">LET’S CREATE SOMETHING TOGETHER</span><h2>Planning a corporate or bulk order?</h2><p>Send us a quick message with your quantity, occasion and preferred timeline. Our team will take it from there.</p><div className="corporate-actions"><a className="corporate-primary" href={whatsapp} target="_blank" rel="noreferrer"><MessageCircle size={17}/> Enquire on WhatsApp</a></div></section>
    </section>
  </main>;
}
