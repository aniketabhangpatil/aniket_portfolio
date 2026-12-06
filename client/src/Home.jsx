import { useEffect, useLayoutEffect, useRef, useState, useMemo, lazy, Suspense } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Github, Linkedin, Twitter, Instagram, Mail, Globe, ExternalLink, Download, Send, Award, GraduationCap, Code2, Menu, X } from 'lucide-react';
import api, { errMsg } from './api.js';
import Terminal from './components/Terminal.jsx';
import SceneBoundary from './components/SceneBoundary.jsx';
import Tilt from './components/Tilt.jsx';

const Scene3D = lazy(() => import('./components/Scene3D.jsx'));
const SkillGlobe = lazy(() => import('./components/SkillGlobe.jsx'));

const iconFor = (p = '') => {
  const k = p.toLowerCase();
  if (k.includes('github')) return Github;
  if (k.includes('linkedin')) return Linkedin;
  if (k.includes('twitter') || k === 'x') return Twitter;
  if (k.includes('insta')) return Instagram;
  if (k.includes('mail')) return Mail;
  return Globe;
};
const fade = { initial: { opacity: 0, y: 40 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-60px' }, transition: { duration: 0.6 } };

function Typing({ words }) {
  const list = useMemo(() => words.split('|'), [words]);
  const [i, setI] = useState(0), [txt, setTxt] = useState(''), [del, setDel] = useState(false);
  useEffect(() => {
    const w = list[i % list.length];
    let t;
    if (!del && txt === w) t = setTimeout(() => setDel(true), 1500);
    else if (del && txt === '') { setDel(false); setI(i + 1); }
    else t = setTimeout(() => setTxt(del ? w.slice(0, txt.length - 1) : w.slice(0, txt.length + 1)), del ? 35 : 75);
    return () => clearTimeout(t);
  }, [txt, del, i, list]);
  return <span className="typing">{txt}<i className="caret" /></span>;
}

function Section({ id, num, title, icon: Icon, children }) {
  return (
    <section id={id} className="section">
      <motion.h2 {...fade} className="sec-title"><span className="num">{num}</span>{Icon && <Icon size={24} />} {title}<span className="sec-line" /></motion.h2>
      {children}
    </section>
  );
}


function ProjectCard({ p, onMore }) {
  const ref = useRef(null);
  const [clamped, setClamped] = useState(false);

  const tech = (p.tech || '').split(',').map(t => t.trim()).filter(Boolean);
  const visibleTech = tech.slice(0, 3);
  const extraTech = tech.length - visibleTech.length;

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    const check = () => setClamped(el.scrollHeight > el.clientHeight + 1);
    check();
    window.addEventListener('resize', check);

    return () => window.removeEventListener('resize', check);
  }, [p.description]);

  return (
    <motion.article
      {...fade}
      onClick={(e) => {
        if (e.target.closest('a, button')) return;

        const card = e.currentTarget;
        const gallery = card.parentElement;

        card.style.scrollSnapAlign = 'center';

        gallery.scrollTo({
          left: card.offsetLeft - (gallery.clientWidth - card.offsetWidth) / 2,
          behavior: 'smooth'
        });
      }}
    >
      <Tilt className="card project">
        {p.image_url && <img src={p.image_url} alt={p.title} loading="lazy" />}

        <h3>
          {p.title}
          {p.featured ? <em className="tag">Featured</em> : null}
        </h3>

        <p ref={ref} className="clamp">{p.description}</p>

        {clamped && (
          <button type="button" className="more" onClick={() => onMore(p)}>
            Read more →
          </button>
        )}

        <div className="chips">
          {visibleTech.map(t => <span key={t}>{t}</span>)}
          {extraTech > 0 && <span className="tech-more">+{extraTech}</span>}
        </div>

        <div className="row links">
          {p.github_url && (
            <a href={p.github_url} target="_blank" rel="noreferrer">
              <Github size={16} /> Code
            </a>
          )}
          {p.live_url && (
            <a href={p.live_url} target="_blank" rel="noreferrer">
              <ExternalLink size={16} /> Live
            </a>
          )}
        </div>
      </Tilt>
    </motion.article>
  );
}


function Contact({ s }) {
  const [f, setF] = useState({ name: '', email: '', subject: '', message: '', website: '' });
  const [state, setState] = useState({ busy: false, msg: '', ok: false });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    setState({ busy: true, msg: '', ok: false });
    try {
      await api.post('/contact', f);
      setF({ name: '', email: '', subject: '', message: '', website: '' });
      setState({ busy: false, ok: true, msg: 'Message sent. Thank you!' });
    } catch (err) { setState({ busy: false, ok: false, msg: errMsg(err) }); }
  };
  return (
    <div className="contact-grid">
      <motion.div {...fade} className="card">
        <h3>Let's talk</h3>
        <p className="muted">Have a project, internship or idea? Send me a message.</p>
        <p><Mail size={16} /> {s.email}</p>
        <p><Globe size={16} /> {s.location}</p>
        <div className="contact-socials">
          <a href="https://github.com/aniketabhangpatil" target="_blank" rel="noreferrer"><Github /></a>
          <a href="https://www.linkedin.com/in/aniket-abhang-824315338/" target="_blank" rel="noreferrer"><Linkedin /></a>
          <a href="https://www.instagram.com/aniket_abhang_patil/" target="_blank" rel="noreferrer"><Instagram /></a>
          <a href="mailto:silkroad2.o@gmail.com"><Mail /></a>
        </div>
      </motion.div>
      <motion.form {...fade} className="card form" onSubmit={submit}>
        <input placeholder="Your name" value={f.name} onChange={set('name')} required maxLength={120} />
        <input type="email" placeholder="Your email" value={f.email} onChange={set('email')} required maxLength={190} />
        <input placeholder="Subject (optional)" value={f.subject} onChange={set('subject')} maxLength={190} />
        <textarea rows={5} placeholder="Your message" value={f.message} onChange={set('message')} required maxLength={4000} />
        <input className="hp" tabIndex={-1} autoComplete="off" value={f.website} onChange={set('website')} aria-hidden="true" />
        <button className="btn" disabled={state.busy}><Send size={16} /> {state.busy ? 'Sending...' : 'Send message'}</button>
        {state.msg && <p className={state.ok ? 'ok' : 'error'}>{state.msg}</p>}
      </motion.form>
    </div>
  );
}

export default function Home() {
  const [site, setSite] = useState(null);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('top');
  const [sel, setSel] = useState(null);

  useEffect(() => {
    api.get('/site').then((r) => setSite(r.data)).catch((e) => setError(errMsg(e)));
  }, []);
  useEffect(() => {
    const move = (e) => { document.documentElement.style.setProperty('--cx', e.clientX + 'px'); document.documentElement.style.setProperty('--cy', e.clientY + 'px'); };
    const onScroll = () => {
      const max = Math.max(1, document.body.scrollHeight - window.innerHeight);
      document.documentElement.style.setProperty('--sp', String((window.scrollY / max) * 100));
      if (window.scrollY < 250) setActive('top');
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => { window.removeEventListener('pointermove', move); window.removeEventListener('scroll', onScroll); };
  }, []);
  useEffect(() => {
    if (!site) return;
    const ob = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)), { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('main section[id]').forEach((el) => ob.observe(el));
    return () => ob.disconnect();
  }, [site]);
  useEffect(() => {
    if (!sel) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setSel(null); };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [sel]);
  useEffect(() => { if (site) document.title = `${site.settings.name} | Aniket.dev`; }, [site]);

  if (error) return <div className="center-screen"><h2>Could not load the portfolio</h2><p className="muted">{error}</p><p className="muted">Make sure the backend is running and MySQL is set up.</p></div>;
  if (!site) return <div className="center-screen"><div className="loader" /></div>;

  const s = site.settings;
  const go = (e, id) => { e.preventDefault(); setOpen(false); setActive(id); document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  const links = [['about', 'About'], ['skills', 'Skills'], ['projects', 'Projects'], ['education', 'Education'], ['certificates', 'Certificates'], ['terminal', 'Terminal'], ['contact', 'Contact']];

  return (
    <>
      <SceneBoundary><Suspense fallback={null}><Scene3D /></Suspense></SceneBoundary>
      <div className="cursor-glow" aria-hidden="true" />
      <header className="nav">
        <a href="#top" className="logo" onClick={(e) => { e.preventDefault(); setOpen(false); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>&lt;Aniket<span>.dev</span>/&gt;</a>
        <button className="burger" onClick={() => setOpen(!open)} aria-label="Toggle menu">{open ? <X /> : <Menu />}</button>
        <nav className={open ? 'open' : ''}>
          {links.map(([id, l], i) => (
            <a key={id} href={`#${id}`} style={{ '--i': i }} className={`${active === id ? 'active' : ''} ${id === 'contact' ? 'cta' : ''}`} onClick={(e) => go(e, id)}>
              <span>{l}</span>
            </a>
          ))}
        </nav>
      </header>

      <main id="top">
        <section className="hero">
          <motion.div initial={{ opacity: 0, x: -40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8 }}>
            <p className="hello">Hi, I'm</p>
            <h1>{s.name}</h1>
            <h2 className="role"><Typing words={`${s.title}|Full-Stack Developer|React + Node + MySQL|Computer Engineering Student`} /></h2>
            <p className="tagline">{s.tagline}</p>
            <div className="row">
              <a className="btn" href="#projects">View projects</a>
              {s.resume_url && <a className="btn ghost" href={s.resume_url} target="_blank" rel="noreferrer"><Download size={16} /> Resume</a>}
            </div>
            <div className="row socials">
              {site.social_links.map((l) => { const I = iconFor(l.platform); return <a key={l.id} href={l.url} target="_blank" rel="noreferrer" aria-label={l.platform}><I size={20} /></a>; })}
            </div>
          </motion.div>
          <a href="#about" className="scroll-hint" aria-label="Scroll down"><span /></a>
        </section>


        <Section id="about" num="01" title="About me" icon={Code2}>
          <div className="about">
            {s.profile_image && (
              <motion.img
                className="avatar"
                src={s.profile_image}
                alt={s.name}
                initial={{ opacity: 0, scale: 0.8, rotateY: 35, y: 30 }}
                whileInView={{ opacity: 1, scale: 1, rotateY: 0, y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
              />
            )}

            <motion.p
              className="lead"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.3 }}
              variants={{
                hidden: {},
                visible: {
                  transition: {
                    staggerChildren: 0.035,
                    delayChildren: 0.2
                  }
                }
              }}
            >
              {s.about.split(" ").map((word, index) => (
                <motion.span
                  key={index}
                  style={{ display: "inline-block", marginRight: "0.28em" }}
                  variants={{
                    hidden: {
                      opacity: 0,
                      y: 18,
                      filter: "blur(6px)"
                    },
                    visible: {
                      opacity: 1,
                      y: 0,
                      filter: "blur(0px)",
                      transition: {
                        duration: 0.45,
                        ease: "easeOut"
                      }
                    }
                  }}
                >
                  {word}
                </motion.span>
              ))}
            </motion.p>
          </div>
        </Section>

        <Section id="skills" num="02" title="Skills" icon={Code2}>
          <SceneBoundary><Suspense fallback={null}><SkillGlobe skills={site.skills} /></Suspense></SceneBoundary>
        </Section>

        <Section id="projects" num="03" title="Projects" icon={Code2}>
          <div className="gallery-wrap">
            <div className="grid">
              {site.projects.map((p) => <ProjectCard key={p.id} p={p} onMore={setSel} />)}
            </div>
          </div>
        </Section>

        <Section id="education" num="04" title="Education" icon={GraduationCap}>
          <div className="timeline">
            {site.education.map((e) => (
              <motion.div {...fade} key={e.id}><Tilt className="card" max={4}>
                <h3>{e.degree}</h3><p className="accent">{e.institution}</p>
                <p className="muted">{e.period}</p><p>{e.description}</p>
              </Tilt></motion.div>
            ))}
          </div>
        </Section>

        <Section id="certificates" num="05" title="Certificates" icon={Award}>
          <div className="gallery-wrap">
          <div className="grid">
            {site.certificates.map((c) => (
              <motion.div
                {...fade}
                key={c.id}
                onClick={(e) => {
                  if (e.target.closest('a, button')) return;

                  const card = e.currentTarget;
                  const gallery = card.parentElement;

                  card.style.scrollSnapAlign = 'center';

                  gallery.scrollTo({
                    left: card.offsetLeft - (gallery.clientWidth - card.offsetWidth) / 2,
                    behavior: 'smooth'
                  });
                }}
              >
                <Tilt className="card">
                  {c.image_url && <img className="cert-img" src={c.image_url} alt={c.title} loading="lazy" />}
                  <h3>{c.title}</h3>
                  <p className="muted">{[c.issuer, c.issue_date].filter(Boolean).join(' · ')}</p>
                  {c.credential_url && <a href={c.credential_url} target="_blank" rel="noreferrer"><ExternalLink size={16} /> View credential</a>}
                </Tilt></motion.div>
            ))}
          </div>
        </div>
      </Section>

        <Section id="terminal" num="06" title="Terminal">
          <motion.div {...fade}><Terminal site={site} /></motion.div>
        </Section>

        <Section id="contact" num="07" title="Contact" icon={Mail}><Contact s={s} /></Section>
      </main>

      <AnimatePresence>
        {sel && (
          <motion.div className="modal-bg" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSel(null)}>
            <motion.div className="modal card" role="dialog" aria-modal="true" aria-label={sel.title}
              initial={{ opacity: 0, y: 30, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 30, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}>
              <button type="button" className="modal-x" onClick={() => setSel(null)} aria-label="Close"><X size={18} /></button>
              {sel.image_url && <img src={sel.image_url} alt={sel.title} />}
              <h3>{sel.title}</h3>
              <p className="pre-line">{sel.description}</p>
              <div className="chips">{(sel.tech || '').split(',').map((t) => t.trim()).filter(Boolean).map((t) => <span key={t}>{t}</span>)}</div>
              <div className="row">
                {sel.github_url && <a href={sel.github_url} target="_blank" rel="noreferrer"><Github size={16} /> Code</a>}
                {sel.live_url && <a href={sel.live_url} target="_blank" rel="noreferrer"><ExternalLink size={16} /> Live</a>}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <footer className="footer">
        <p>{s.footer_text} · © {new Date().getFullYear()}</p>

      </footer>
    </>
  );
}



