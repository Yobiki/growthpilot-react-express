import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import Reveal from '../components/Reveal.jsx';
import AnimatedCounter from '../components/AnimatedCounter.jsx';
import { apiFetch } from '../api.js';
import '../home.css';

const services = [
  {
    icon: '⌁', iconClass: 'seo-icon', tag: 'Organic Growth', title: 'SEO Services', href: '#seo', cta: 'Improve My Google Ranking →',
    text: 'Improve Google rankings and attract customers actively searching for your products or services.',
    items: ['SEO Audit & Keyword Research','On-Page & Technical SEO','Local SEO & Competitor Analysis','Content & Authority Strategy','Search Console Monitoring']
  },
  {
    icon: 'm', iconClass: 'meta-icon', tag: 'Paid Social', title: 'Meta Ads', href: '#meta', cta: 'Start Meta Advertising →', featured: true,
    text: 'Reach high-value audiences through strategic Facebook and Instagram campaigns built to convert.',
    items: ['Facebook & Instagram Ads','Audience Research & Strategy','Lead & Sales Campaigns','Retargeting & Lookalikes','Creative Testing & Optimization']
  },
  {
    icon: 'G', iconClass: 'google-icon', tag: 'High-Intent Search', title: 'Google Ads', href: '#google', cta: 'Start Google Advertising →',
    text: 'Reach customers at the moment they are actively searching and ready to take action.',
    items: ['Search & Display Campaigns','Shopping & Performance Max','Keyword & Competitor Research','Remarketing & Conversion Tracking','Bid & ROI Optimization']
  }
];

const industries = ['E-commerce','Healthcare','Real Estate','Education','Restaurants','Local Businesses','Professional Services','Technology Companies','Fashion & Apparel','Startups'];

function WhatsAppIcon() {
  return <svg viewBox="0 0 448 512" aria-hidden="true"><path d="M380.9 97.1C339-3.5 221.4-35.9 136.8 18.7 57.2 70 20.4 166.1 48.6 256L0 512l155.9-48.1c87.9 23.9 183.6-10.7 234.1-89.4 52.4-81.6 48.7-187.6-9.1-277.4zM224 438.6c-38.8 0-76.8-10.4-109.9-30.1l-7.9-4.7-92.5 28.6 28.8-90.1-5.1-8.3C16.6 300.2 5.6 261.3 5.6 221.6c0-120.5 98-218.6 218.5-218.6 58.4 0 113.3 22.8 154.5 64.1 41.2 41.3 63.9 96.2 63.9 154.6-.1 120.5-98 216.9-218.5 216.9zm119.8-163.9c-6.5-3.3-38.7-19.1-44.7-21.3-6-2.2-10.4-3.3-14.8 3.3-4.3 6.5-17 21.3-20.8 25.7-3.8 4.3-7.6 4.9-14.2 1.6-38.7-19.4-64.1-34.6-89.7-78.5-6.8-11.7 6.8-10.9 19.4-36.3 2.2-4.3 1.1-8.1-.5-11.4-1.6-3.3-14.8-35.7-20.3-48.9-5.3-12.8-10.8-11.1-14.8-11.3-3.8-.2-8.1-.2-12.5-.2s-11.4 1.6-17.5 8.1c-6 6.5-23 22.4-23 54.6s23.5 63.3 26.8 67.6c3.3 4.3 46.2 70.5 111.9 98.9 15.6 6.8 27.8 10.8 37.3 13.8 15.7 5 30 4.3 41.3 2.6 12.6-1.9 38.7-15.8 44.1-31.1 5.4-15.3 5.4-28.4 3.8-31.1-1.6-2.8-6-4.4-12.5-7.7z" /></svg>;
}

function Hero() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const visualY = useTransform(scrollYProgress, [0, 1], [0, 46]);
  const orbX = useTransform(scrollYProgress, [0, 1], [0, 70]);
  return (
    <section className="hero section-pad" ref={ref}>
      <motion.div className="orb orb-1" style={{ x: orbX }} />
      <div className="orb orb-2" />
      <div className="container hero-grid">
        <motion.div className="hero-copy" initial={{opacity:0,y:30}} animate={{opacity:1,y:0}} transition={{duration:.8,ease:[.16,1,.3,1]}}>
          <span className="eyebrow">Performance marketing for ambitious brands</span>
          <h1>Grow your business with <span className="gradient-text">performance-driven</span> digital marketing.</h1>
          <p className="lead">We help businesses increase visibility, generate qualified leads, and grow revenue through SEO, Meta Ads, and Google Ads.</p>
          <div className="hero-actions"><a className="btn" href="#contact">Get Free Marketing Consultation</a><a className="btn btn-ghost" href="#services">Explore Services</a></div>
          <div className="trust-row"><span>SEO</span><i/><span>Meta Ads</span><i/><span>Google Ads</span><i/><span>Lead Generation</span></div>
        </motion.div>

        <motion.div className="hero-visual" style={{ y: visualY }} initial={{opacity:0,scale:.96}} animate={{opacity:1,scale:1}} transition={{delay:.15,duration:.9}}>
          <motion.div className="dashboard-card glass main-dashboard" whileHover={{ rotateX:-2, rotateY:3, y:-6 }} transition={{type:'spring',stiffness:160,damping:18}}>
            <div className="dash-top"><div><small>Campaign performance</small><strong>₹4.86L</strong><span className="positive">+24.8%</span></div><div className="mini-avatar">GP</div></div>
            <div className="chart"><svg viewBox="0 0 600 230" preserveAspectRatio="none"><defs><linearGradient id="area" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#6d5dfc" stopOpacity=".34"/><stop offset="100%" stopColor="#6d5dfc" stopOpacity="0"/></linearGradient></defs><path className="gridline" d="M0 45H600M0 100H600M0 155H600M0 210H600"/><path className="area" d="M0 190 C60 175 90 205 145 155 S235 160 300 117 S380 130 440 72 S525 92 600 38 L600 230 L0 230 Z"/><path className="line" d="M0 190 C60 175 90 205 145 155 S235 160 300 117 S380 130 440 72 S525 92 600 38"/></svg></div>
            <div className="metric-grid"><div><span>Leads</span><strong>1,248</strong><em>+18%</em></div><div><span>ROAS</span><strong>4.2x</strong><em>+0.8x</em></div><div><span>CTR</span><strong>5.7%</strong><em>+1.2%</em></div></div>
          </motion.div>
          <motion.div className="floating-card fc-search glass" animate={{y:[0,-10,0]}} transition={{duration:5.5,repeat:Infinity}}><div className="icon-badge">⌕</div><div><small>Google ranking</small><strong>#2</strong></div><span className="positive">↑ 7</span></motion.div>
          <motion.div className="floating-card fc-meta glass" animate={{y:[0,-12,0]}} transition={{duration:6.2,repeat:Infinity}}><span className="meta-dot">m</span><div><small>Meta Ads</small><strong>3.8x ROAS</strong></div></motion.div>
          <motion.div className="floating-card fc-leads glass" animate={{y:[0,-8,0]}} transition={{duration:5.8,repeat:Infinity}}><span className="pulse"/><div><small>New leads today</small><strong>+37</strong></div></motion.div>
        </motion.div>
      </div>
    </section>
  );
}

export default function HomePage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [formState, setFormState] = useState({ type:'', message:'' });
  const [submitting, setSubmitting] = useState(false);
  const [cookie, setCookie] = useState(() => !localStorage.getItem('cookieChoice'));

  useEffect(() => {
    document.title = 'GrowthPilot — SEO, Meta Ads & Google Ads';
    document.body.classList.toggle('menu-open', menuOpen);
    return () => document.body.classList.remove('menu-open');
  }, [menuOpen]);

  async function submitLead(e) {
    e.preventDefault();
    setSubmitting(true); setFormState({type:'',message:''});
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    try {
      const result = await apiFetch('/requests', { method:'POST', body:JSON.stringify(data) });
      setFormState({type:'success',message:result.message || 'Request received successfully.'});
      form.reset();
    } catch (err) {
      setFormState({type:'error',message:err.message || 'Could not send your request.'});
    } finally { setSubmitting(false); }
  }

  const chooseCookie = value => { localStorage.setItem('cookieChoice', value); setCookie(false); };

  return <>
    <header className="site-header is-scrolled" id="top">
      <div className="container nav-wrap"><a className="brand" href="#top"><span className="brand-mark">G</span><span>GrowthPilot</span></a>
        <button className="menu-toggle" aria-label="Open menu" aria-expanded={menuOpen} onClick={()=>setMenuOpen(v=>!v)}><span/><span/><span/></button>
        <nav className={`nav ${menuOpen?'open':''}`}>
          {['services','seo','meta','google','results','contact'].map(x=><a key={x} href={`#${x}`} onClick={()=>setMenuOpen(false)}>{x==='meta'?'Meta Ads':x==='google'?'Google Ads':x[0].toUpperCase()+x.slice(1)}</a>)}
          <a className="btn btn-sm" href="#contact" onClick={()=>setMenuOpen(false)}>Free Consultation</a>
        </nav>
      </div>
    </header>

    <main>
      <Hero />
      <section className="stats-strip"><div className="container stats-grid">
        <div className="stat"><AnimatedCounter target={250} suffix="%"/><span>Sample Traffic Growth</span></div>
        <div className="stat"><AnimatedCounter target={3} suffix="X"/><span>Sample ROAS</span></div>
        <div className="stat"><AnimatedCounter target={100} suffix="+"/><span>Sample Campaigns</span></div>
        <div className="stat"><AnimatedCounter target={1000} suffix="+"/><span>Sample Leads</span></div>
      </div><p className="sample-note">Demo metrics — replace with verified client results.</p></section>

      <section className="section-pad" id="services"><div className="container"><Reveal className="section-head"><span className="eyebrow">Our services</span><h2>Digital marketing services <span className="gradient-text">built for growth.</span></h2><p>Focused strategies for search visibility, paid acquisition, conversion tracking and measurable business outcomes.</p></Reveal><div className="service-grid">
        {services.map((s,i)=><Reveal key={s.title} delay={i*.08}><article className={`service-card ${s.featured?'featured':''}`}><div className={`service-icon ${s.iconClass}`}>{s.icon}</div><span className="service-tag">{s.tag}</span><h3>{s.title}</h3><p>{s.text}</p><ul>{s.items.map(x=><li key={x}>{x}</li>)}</ul><a href={s.href} className="text-link">{s.cta}</a></article></Reveal>)}
      </div></div></section>

      <section className="section-pad muted-section"><div className="container why-grid"><Reveal className="section-head left"><span className="eyebrow">Why choose us</span><h2>Marketing decisions based on <span className="gradient-text">data, not guesswork.</span></h2><p>Every campaign is designed around clear business goals, accurate measurement and disciplined optimization.</p><a className="btn btn-ghost" href="#contact">Discuss Your Growth Goals</a></Reveal><div className="feature-list">
        {[['Data-Driven Strategy','Decisions guided by performance data and customer behavior.'],['Targeted Advertising','Reach the audiences most likely to become customers.'],['Conversion Focused','Optimize for business outcomes, not vanity metrics.'],['Transparent Reporting','Know where your budget goes and what it produces.'],['Continuous Optimization','Campaigns are regularly tested, analyzed and improved.'],['Customized Strategy','A plan tailored to your industry, goals and target audience.']].map((f,i)=><Reveal key={f[0]} delay={i*.04}><div className="feature-item"><span>0{i+1}</span><div><h3>{f[0]}</h3><p>{f[1]}</p></div></div></Reveal>)}
      </div></div></section>

      <section className="section-pad" id="process"><div className="container"><Reveal className="section-head"><span className="eyebrow">How we work</span><h2>A clear path from strategy to <span className="gradient-text">scalable growth.</span></h2></Reveal><div className="timeline">
        {[['01','Understand','Business, audience, competitors and objectives.'],['02','Research','Keywords, market opportunities and customer intent.'],['03','Launch','Campaign setup, creatives, tracking and landing pages.'],['04','Optimize','Test audiences, ads, bids, keywords and conversion paths.'],['05','Scale','Increase investment in what produces profitable results.']].map((s,i)=><Reveal key={s[0]} delay={i*.06}><article className="step"><span>{s[0]}</span><h3>{s[1]}</h3><p>{s[2]}</p></article></Reveal>)}
      </div></div></section>

      <section className="section-pad service-detail" id="seo"><div className="container detail-grid"><Reveal className="detail-copy"><span className="eyebrow">SEO</span><h2>Turn Google searches into <span className="gradient-text">customers.</span></h2><p>Build long-term visibility by improving the technical, content and authority signals that help your website rank for valuable searches.</p><div className="check-grid">{['Increase organic traffic','Improve Google rankings','Reach high-intent customers','Build long-term visibility','Generate organic leads','Improve website authority'].map(x=><span key={x}>✓ {x}</span>)}</div><a className="btn" href="#contact">Get a Free SEO Audit</a></Reveal><Reveal><div className="search-card glass"><div className="browser-bar"><i/><i/><i/><span>google.com/search</span></div><div className="search-box">best digital marketing agency <b>⌕</b></div><small>About 12,800,000 results</small><div className="search-result top-result"><span>Organic result</span><h4>Your Brand — Digital Marketing Experts</h4><p>SEO, Meta Ads & Google Ads that drive measurable growth...</p><div className="rank-chip">Ranking #2 ↑7</div></div><div className="search-result faded"><span>example.com</span><h4>Another result...</h4></div><div className="search-result faded"><span>example.com</span><h4>Another result...</h4></div></div></Reveal></div></section>

      <section className="section-pad muted-section service-detail" id="meta"><div className="container detail-grid reverse"><Reveal><div className="phone-stage"><div className="phone"><div className="phone-notch"/><div className="social-head"><b>f</b><span>Sponsored</span></div><div className="ad-creative"><div className="creative-badge">Scale Faster</div><h4>Turn clicks into customers.</h4><p>High-converting paid social campaigns.</p><button>Learn More</button></div><div className="social-stats"><span>♡ 2.4K</span><span>↗ Share</span></div></div><div className="floating-kpi glass"><small>ROAS</small><strong>3.8x</strong><span className="positive">+29%</span></div><div className="floating-kpi glass kpi-2"><small>Leads</small><strong>842</strong><span className="positive">+41%</span></div></div></Reveal><Reveal className="detail-copy"><span className="eyebrow">Meta Ads</span><h2>Reach your customers on <span className="gradient-text">Facebook & Instagram.</span></h2><p>Build demand, generate leads and drive sales with targeted creative campaigns across Meta's advertising ecosystem.</p><div className="check-grid">{['Brand Awareness','Lead Generation','Website Sales','Product Promotion','Retargeting','Audience Expansion'].map(x=><span key={x}>✓ {x}</span>)}</div><div className="mini-metrics"><div><strong>5.7%</strong><span>CTR</span></div><div><strong>842</strong><span>Leads</span></div><div><strong>3.8x</strong><span>ROAS</span></div></div><p className="sample-note left-note">Demo metrics only.</p><a className="btn" href="#contact">Launch My Meta Campaign</a></Reveal></div></section>

      <section className="section-pad service-detail" id="google"><div className="container detail-grid"><Reveal className="detail-copy"><span className="eyebrow">Google Ads</span><h2>Get found when customers are <span className="gradient-text">ready to buy.</span></h2><p>Capture high-intent demand with search, shopping, display and performance campaigns designed around measurable conversions.</p><div className="check-grid">{['High-intent search traffic','Precise keyword targeting','Location targeting','Conversion tracking','Remarketing','Campaign optimization'].map(x=><span key={x}>✓ {x}</span>)}</div><a className="btn" href="#contact">Start Google Ads</a></Reveal><Reveal><div className="ads-panel glass"><div className="ads-head"><span className="google-g">G</span><div><small>Google Ads</small><strong>Campaign Overview</strong></div></div><div className="ads-kpis"><div><span>Clicks</span><strong>18.2K</strong><em>+21%</em></div><div><span>Conv.</span><strong>1,164</strong><em>+32%</em></div><div><span>CPA</span><strong>₹428</strong><em>−14%</em></div></div><div className="bar-chart">{[42,58,50,72,66,83,92].map((h,i)=><i key={i} style={{'--h':`${h}%`}}/>)}</div><div className="campaign-row"><span>Search — Brand</span><b>6.4x</b></div><div className="campaign-row"><span>Performance Max</span><b>4.9x</b></div><p className="sample-note">Demo metrics only.</p></div></Reveal></div></section>

      <section className="section-pad muted-section" id="results"><div className="container"><Reveal className="section-head"><span className="eyebrow">Case studies</span><h2>Show the work. Prove the <span className="gradient-text">impact.</span></h2><p>Use verified client data in production. The examples below are clearly marked placeholders for layout.</p></Reveal><div className="case-grid">
        {[['E-commerce','SEO + Meta Ads','Turning product discovery into profitable acquisition.','+180%','Organic Traffic*','+120%','Qualified Leads*','4.2x','ROAS*'],['Local Services','Google Ads','Capturing demand at the exact moment of intent.','−32%','Cost / Lead*','+88%','Conversions*','5.1x','ROAS*']].map((c,i)=><Reveal key={c[0]} delay={i*.08}><article className="case-card"><div className="case-top"><span>{c[0]}</span><b>{c[1]}</b></div><h3>{c[2]}</h3><p>Demo case study placeholder. Replace this with the client's actual challenge, strategy and outcome.</p><div className="case-metrics"><div><strong>{c[3]}</strong><span>{c[4]}</span></div><div><strong>{c[5]}</strong><span>{c[6]}</span></div><div><strong>{c[7]}</strong><span>{c[8]}</span></div></div></article></Reveal>)}
      </div><p className="sample-note">* Sample data for design demonstration only.</p></div></section>

      <section className="section-pad industries"><div className="container"><Reveal className="section-head"><span className="eyebrow">Industries</span><h2>Strategies adapted to your <span className="gradient-text">market.</span></h2></Reveal><div className="industry-grid">{industries.map(x=><motion.span key={x} whileHover={{y:-4}}>{x}</motion.span>)}</div></div></section>

      <section className="section-pad dashboard-section"><div className="container dashboard-grid"><Reveal className="section-head left"><span className="eyebrow">Reporting</span><h2>See what your marketing is <span className="gradient-text">actually doing.</span></h2><p>Track acquisition, spend, leads and conversion efficiency in one clear performance view.</p></Reveal><Reveal><div className="report-dashboard"><div className="report-top"><div><small>Marketing Overview</small><strong>Last 30 days</strong></div><span className="status-dot">Live</span></div><div className="report-kpis"><div><span>Visitors</span><strong>42,891</strong><em>+18.4%</em></div><div><span>Leads</span><strong>1,248</strong><em>+24.1%</em></div><div><span>Ad Spend</span><strong>₹1.72L</strong><em>−6.3%</em></div><div><span>ROAS</span><strong>4.2x</strong><em>+0.8x</em></div></div><div className="report-chart"><div className="chart-labels"><span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span></div><svg viewBox="0 0 700 250" preserveAspectRatio="none"><path className="gridline" d="M0 50H700M0 110H700M0 170H700M0 230H700"/><path className="line secondary" d="M0 180 C70 160 120 170 190 145 S300 130 380 118 S520 100 700 84"/><path className="line" d="M0 205 C90 188 100 160 180 172 S300 125 390 140 S520 85 700 48"/></svg></div><p className="sample-note">Demo dashboard values.</p></div></Reveal></div></section>

      <section className="section-pad muted-section"><div className="container"><Reveal className="section-head"><span className="eyebrow">Testimonials</span><h2>Build trust with <span className="gradient-text">real client stories.</span></h2></Reveal><div className="testimonial-grid">{['Placeholder testimonial — replace with a verified client review before publishing.','Placeholder testimonial — use a real quote, client identity and approved company information.','Placeholder testimonial — add verified results only when you can substantiate them.'].map((t,i)=><Reveal key={i} delay={i*.06}><blockquote className="testimonial"><div className="stars">★★★★★</div><p>“{t}”</p><footer><span className="avatar">{String.fromCharCode(65+i)}</span><div><strong>Client Name</strong><small>Company / Industry</small></div></footer></blockquote></Reveal>)}</div></div></section>

      <section className="section-pad" id="faq"><div className="container faq-grid"><Reveal className="section-head left"><span className="eyebrow">FAQ</span><h2>Questions before you <span className="gradient-text">get started?</span></h2><p>Clear answers to common digital marketing questions.</p></Reveal><div className="accordion">{[
        ['How long does SEO take to show results?','SEO is a long-term channel. Timelines vary by website condition, competition, content quality and market. Early improvements may appear sooner, while meaningful growth often requires sustained work over several months.'],
        ['How much should I spend on Google Ads?','The right budget depends on your industry, keyword costs, geography, conversion economics and growth target. Start with enough budget to generate useful data, then scale what performs.'],
        ['What is the difference between Google Ads and Meta Ads?','Google Ads is especially strong for capturing existing search intent. Meta Ads is powerful for generating demand, visual discovery, audience targeting and retargeting.'],
        ['Can you manage both Facebook and Instagram Ads?','Yes. Both can be managed through Meta\'s advertising ecosystem with coordinated audiences, creatives, tracking and optimization.'],
        ['Do you provide monthly marketing reports?','Yes. Reporting can cover traffic, rankings, spend, leads, conversions, CPA, ROAS and key actions taken.'],
        ['How do you track advertising conversions?','Tracking can use Google Analytics, Google Tag Manager, Meta Pixel, Google Ads conversion tracking and CRM events where appropriate.']
      ].map(([q,a],i)=><Reveal key={q} delay={i*.03}><details><summary>{q}</summary><p>{a}</p></details></Reveal>)}</div></div></section>

      <section className="cta-band"><div className="container cta-inner"><Reveal><div><span className="eyebrow">Your next growth move</span><h2>Ready to grow your business online?</h2><p>Let's build a digital marketing strategy designed around your business goals.</p></div></Reveal><div className="cta-actions"><a className="btn btn-light" href="#contact">Get Your Free Consultation</a><a className="btn btn-outline-light" href="#contact">Request Marketing Audit</a></div></div></section>

      <section className="section-pad" id="contact"><div className="container contact-grid"><Reveal className="contact-copy"><span className="eyebrow">Let's talk growth</span><h2>Tell us where you want your business to <span className="gradient-text">go next.</span></h2><p>Share a few details and we'll use them to frame the right SEO, Meta Ads or Google Ads conversation.</p><div className="contact-points">{[['01','No-pressure consultation','Discuss your goals and current marketing setup.'],['02','Practical next steps','Identify the channels and priorities worth testing.'],['03','Clear measurement plan','Know what success should look like before scaling.']].map(x=><div key={x[0]}><span>{x[0]}</span><p><b>{x[1]}</b><br/>{x[2]}</p></div>)}</div></Reveal>
        <Reveal><form className="contact-form" onSubmit={submitLead} noValidate><div className="form-row"><label>Full Name<input type="text" name="name" required placeholder="Your name"/></label><label>Company Name<input type="text" name="company" placeholder="Company name"/></label></div><div className="form-row"><label>Email<input type="email" name="email" required placeholder="you@company.com"/></label><label>Phone Number<input type="tel" name="phone" required placeholder="+91 98765 43210"/></label></div><label>Website URL<input type="url" name="website" placeholder="https://yourwebsite.com"/></label><div className="form-row"><label>Interested Service<select name="service" required defaultValue=""><option value="" disabled>Select a service</option><option>SEO</option><option>Meta Ads</option><option>Google Ads</option><option>SEO + Paid Advertising</option><option>Complete Digital Marketing</option></select></label><label>Monthly Marketing Budget<select name="budget" required defaultValue=""><option value="" disabled>Select budget</option><option>Below ₹25,000</option><option>₹25,000–₹50,000</option><option>₹50,000–₹1,00,000</option><option>₹1,00,000–₹3,00,000</option><option>₹3,00,000+</option></select></label></div><label>Tell us about your business and marketing goals<textarea name="message" rows="5" required placeholder="What are you trying to achieve?"/></label><input type="text" name="company_website" tabIndex="-1" autoComplete="off" aria-hidden="true" style={{position:'absolute',left:'-9999px',opacity:0,pointerEvents:'none'}}/><button className="btn form-submit" type="submit" disabled={submitting}>{submitting?<span className="loading-inline">Sending</span>:'Get Free Marketing Consultation'}</button><p className={`form-status ${formState.type}`}>{formState.message}</p></form></Reveal>
      </div></section>
    </main>

    <a className="whatsapp-fab" href="https://wa.me/919134646427?text=Hello%2C%20I%20want%20to%20know%20more%20about%20your%20digital%20marketing%20services." target="_blank" rel="noopener noreferrer" aria-label="Contact on WhatsApp"><WhatsAppIcon/></a>

    <footer className="footer"><div className="container footer-grid"><div className="footer-brand"><a className="brand" href="#top"><span className="brand-mark">G</span><span>GrowthPilot</span></a><p>We help businesses grow through SEO, Meta Advertising and Google Ads with strategies focused on traffic, leads, conversions and measurable growth.</p></div><div><h4>Quick Links</h4><a href="#top">Home</a><a href="#services">Services</a><a href="#results">Case Studies</a><a href="#contact">Contact</a></div><div><h4>Services</h4><a href="#seo">SEO</a><a href="#meta">Meta Ads</a><a href="#google">Google Ads</a><a href="#contact">Lead Generation</a></div><div><h4>Social</h4><a href="#">LinkedIn</a><a href="#">Facebook</a><a href="#">Instagram</a><a href="#">YouTube</a></div></div><div className="container footer-bottom"><span>© {new Date().getFullYear()} GrowthPilot. All rights reserved.</span><div><a href="#">Privacy Policy</a><a href="#">Terms & Conditions</a></div></div></footer>

    {cookie && <motion.div className="cookie-bar show" initial={{y:90,opacity:0}} animate={{y:0,opacity:1}}><p>We use essential cookies and optional analytics to improve performance.</p><div><button className="btn btn-sm" onClick={()=>chooseCookie('accepted')}>Accept</button><button className="btn btn-sm btn-ghost" onClick={()=>chooseCookie('dismissed')}>Dismiss</button></div></motion.div>}
  </>;
}
