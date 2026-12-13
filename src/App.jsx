import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowDown, ArrowDownRight, ArrowRight, ArrowUpRight, Check, Code2, Copy, Database, GitBranch, Menu, Moon, Sun, X } from 'lucide-react'
import { portfolio as p } from './data/portfolio'

const nav = [
  { label: 'Projects', id: 'projects' }, { label: 'Skills', id: 'skills' },
  { label: 'About', id: 'about' }, { label: 'Certs', id: 'certs' }, { label: 'Contact', id: 'contact' },
]
const categories = ['All', 'Programming', 'Data', 'Cloud', 'Hackathons']
const rise = { hidden: { opacity: 0, y: 18 }, visible: { opacity: 1, y: 0, transition: { duration: .5 } } }

function Reveal({ children, delay = 0, className = '' }) {
  const reduce = useReducedMotion()
  return <motion.div className={className} variants={rise} initial={reduce ? false : 'hidden'} whileInView="visible" viewport={{ once: true, amount: .12 }} transition={{ delay }}>{children}</motion.div>
}

function ProjectScreen({ project, onOpen, large = false, shot = 'SCREENSHOT PREVIEW' }) {
  return <button className={`project-screen screen-${project.visual}${large ? ' screen-large' : ''}`} onClick={onOpen} aria-label={`Open ${project.name} project screenshot`}>
    <span className="screen-toolbar"><i/><i/><i/><span>{project.name.toLowerCase().replaceAll(' ', '-')}.app</span><ArrowUpRight size={13}/></span>
    <span className="screen-body">
      {project.visual === 'votera' && <><span className="screen-symbol">◎</span><b>VOTERA</b><small>SECURE VOTING PORTAL</small><em>VERIFY IDENTITY ↗</em></>}
      {project.visual === 'golden' && <><span className="screen-map"><i/><i/><i/><b>✚</b></span><b>EMERGENCY RESPONSE</b><small>OPTIMIZED ROUTE · ETA 08 MIN</small></>}
      {project.visual === 'vypar' && <><b>VYPAR <small>BUSINESS DASHBOARD</small></b><span className="screen-chart">{[36, 58, 46, 71, 49, 84, 67, 96, 68, 88, 62, 77].map((v, i) => <i key={i} style={{ height: `${v}%` }}/>)}</span><small>INVOICES 128 <em>INVENTORY +12%</em></small></>}
      {project.visual === 'gym' && <><b>AMF <small>THE GYM · PUSAD</small></b><span className="gym-plans"><i>STRENGTH</i><i>FITNESS</i><i>WELLNESS</i></span><small>PLANS · TIMINGS · BMI · ENQUIRIES</small></>}
    </span>
    <span className="screen-hint">{shot} ↗</span>
  </button>
}

function App() {
  const reduce = useReducedMotion()
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark')
  const [activeNav, setActiveNav] = useState('projects')
  const [menuOpen, setMenuOpen] = useState(false)
  const [roleIndex, setRoleIndex] = useState(0)
  const [skillView, setSkillView] = useState('layers')
  const [certFilter, setCertFilter] = useState('All')
  const [modal, setModal] = useState(null)
  const [topic, setTopic] = useState('')
  const [fieldCount, setFieldCount] = useState(0)
  const [formStatus, setFormStatus] = useState('')
  const [copied, setCopied] = useState(false)
  const [formSending, setFormSending] = useState(false)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('theme', theme)
  }, [theme])
  useEffect(() => {
    if (reduce) return
    const timer = window.setInterval(() => setRoleIndex(i => (i + 1) % p.roles.length), 3000)
    return () => window.clearInterval(timer)
  }, [reduce])
  useEffect(() => {
    const sections = nav.map(item => document.getElementById(item.id)).filter(Boolean)
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) setActiveNav(entry.target.id) })
    }, { rootMargin: '-25% 0px -65% 0px' })
    sections.forEach(section => observer.observe(section))
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    if (!modal) return
    const previousFocus = document.activeElement
    const dialog = document.querySelector('.case-modal')
    const focusable = () => [...(dialog?.querySelectorAll('button:not(:disabled),a[href],[tabindex="0"]') || [])]
    window.requestAnimationFrame(() => focusable()[0]?.focus())
    const keepFocusInDialog = event => {
      if (event.key === 'Escape') setModal(null)
      if (event.key !== 'Tab') return
      const items = focusable()
      if (!items.length) return
      if (event.shiftKey && document.activeElement === items[0]) { event.preventDefault(); items.at(-1).focus() }
      else if (!event.shiftKey && document.activeElement === items.at(-1)) { event.preventDefault(); items[0].focus() }
    }
    window.addEventListener('keydown', keepFocusInDialog)
    return () => { window.removeEventListener('keydown', keepFocusInDialog); previousFocus?.focus?.() }
  }, [modal])

  const visibleCerts = p.certs.filter(cert => certFilter === 'All' || cert.category === certFilter)
  const countFor = category => category === 'All' ? p.certs.length : category === 'Hackathons' ? p.hackathons.length : p.certs.filter(cert => cert.category === category).length
  const credentialEntries = visibleCerts.map(cert => ({ ...cert, status: 'VERIFIED', proof: 'PDF / IMAGE', kind: 'cert' }))
  const hackathonEntries = p.hackathons.map(item => ({ ...item, proof: 'PARTICIPATION', kind: 'hack' }))
  const ledgerEntries = certFilter === 'Hackathons' ? hackathonEntries : certFilter === 'All' ? [...credentialEntries, ...hackathonEntries] : credentialEntries
  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(p.email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    } catch { setCopied(false) }
  }
  const submitContact = async event => {
    event.preventDefault()
    setFormStatus('')
    if (p.formspreeEndpoint.includes('your-form-id')) {
      setFormStatus('Add your Formspree endpoint in src/data/portfolio.js to enable delivery.')
      return
    }
    const form = event.currentTarget
    setFormSending(true)
    try {
      const response = await fetch(p.formspreeEndpoint, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
      if (!response.ok) throw new Error('Submission failed')
      setFormStatus('Thanks — your message has been sent.')
      form.reset()
      setTopic('')
      setFieldCount(0)
    } catch { setFormStatus('Something went wrong. Please email me directly instead.') }
    finally { setFormSending(false) }
  }

  return <>
    <a className="skip" href="#main">Skip to main content</a>
    <header className="nav">
      <a className="logo" href="#top" aria-label="Sarth home"><span className="nav-photo-wrap"><span>SY</span><img src={p.avatar} alt="Portrait of Sarth Yambal" loading="lazy" onError={event => { event.currentTarget.style.display = 'none' }}/></span>Sarth<span>.</span></a>
      <nav className={`navlinks${menuOpen ? ' open' : ''}`} aria-label="Main navigation">
        {nav.map(item => <a key={item.id} className={activeNav === item.id ? 'active' : ''} href={`#${item.id}`} onClick={() => setMenuOpen(false)}>{item.label}</a>)}
      </nav>
      <div className="nav-actions">
        <button className="icon-button" aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`} onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>{theme === 'dark' ? <Sun size={17}/> : <Moon size={17}/>}</button>
        <a className="resume-nav" href={p.resume} target="_blank" rel="noreferrer">Resume <ArrowUpRight size={14}/></a>
        <button className="menu-button" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={menuOpen} onClick={() => setMenuOpen(v => !v)}>{menuOpen ? <X/> : <Menu/>}</button>
      </div>
    </header>

    <main id="main">
      <section className="hero wrap" id="top">
        <div className="hero-grid">
          <div className="hero-copy">
            <div className="eyebrow"><span className="live-dot"/>{p.status}</div>
            <div className="overline">DEVELOPER PORTFOLIO <span>// 2026</span></div>
            <h1>{p.name}<span className="accent">.</span></h1>
            <div className="role-line"><span className="prompt">&gt;</span><span aria-live="polite">{p.roles[roleIndex]}</span><span className="cursor">_</span></div>
            <p className="hero-intro">{p.bio}</p>
            <div className="hero-buttons"><a className="button primary" href="#projects">View Work <ArrowDownRight size={16}/></a><a className="button secondary" href={p.resume} target="_blank" rel="noreferrer">Resume PDF <ArrowUpRight size={15}/></a><a className="text-link" href="#contact">Contact Me <ArrowRight size={14}/></a></div>
            <div className="meta-row"><span><small>GRADUATION</small>{p.graduation}</span><span><small>FOCUS</small>{p.focus}</span><span><small>LOCATION</small>{p.location}</span></div>
          </div>
          <div className="hero-art"><div className="art-top mono"><span>FIG 01 / PROFILE</span><span>SOLAPUR · INDIA</span></div><div className="portrait-frame"><img src={p.avatar} alt="Portrait of Sarth Yambal" loading="eager" fetchPriority="high" onError={event => { event.currentTarget.style.display = 'none' }}/><div className="portrait-fallback"><span>SY</span><small>PROFILE IMAGE / 01</small></div><div className="frame-corner tl"/><div className="frame-corner br"/></div><div className="art-foot mono"><span>INDEPENDENT THINKER</span><span>BUILD / LEARN / REPEAT</span></div><div className="art-index">01</div></div>
        </div>
        <a className="scroll-cue mono" href="#stack">SCROLL <span className="scroll-line"/><ArrowDown size={13}/></a>
      </section>

      <section className="stack-strip" id="stack" aria-label="Technology stack"><div className="stack-label mono">TECH STACK <span>//</span></div><div className="marquee"><div className="marquee-track">{[...p.stack, ...p.stack].map((item, i) => <span key={`${item}-${i}`}>{item}<b>✳</b></span>)}</div></div></section>

      <section className="section wrap" id="projects">
        <div className="section-head"><div><div className="section-kicker">01 // SELECTED WORK</div><h2>Featured Projects <span className="count-badge">{String(p.projects.length).padStart(2, '0')}</span></h2></div><span className="section-note">Ideas shaped into useful things.<br/>A few projects from the field.</span></div>
        <div className="project-list">{p.projects.map(project => <Reveal key={project.id}><article className="project-card" id={`project-${project.id}`}>
          <div className="project-visual"><div className="screenshot-strip">{project.screenshots.slice(0, 4).map((shot, index) => <ProjectScreen key={shot} project={project} shot={shot} onOpen={() => setModal({ kind: 'lightbox', project, shot, index })}/>)}</div><span className="visual-index mono">PROJECT FILE / {project.id}</span></div>
          <div className="project-info"><div className="project-top"><span className="mono project-number">PRJ {project.id}</span><span className="status">{project.status}</span></div><h3>{project.name}</h3><h4>{project.subtitle}</h4><p>{project.description}</p><div className="tags">{project.tags.slice(0, 4).map(tag => <span key={tag}>{tag}</span>)}{project.tags.length > 4 && <span>+{project.tags.length - 4}</span>}</div><div className="project-actions"><a href={project.repo} target="_blank" rel="noreferrer"><GitBranch size={14}/> GitHub <ArrowUpRight size={12}/></a>{project.demo ? <a href={project.demo} target="_blank" rel="noreferrer">Live Demo <ArrowUpRight size={12}/></a> : <button className="disabled-action" disabled>Live Demo pending</button>}<button onClick={() => setModal({ kind: 'project', project })}>Case Study <ArrowUpRight size={14}/></button></div><span className="project-watermark" aria-hidden="true">{project.id}</span></div>
        </article></Reveal>)}</div>
        <a className="explore-link" href="https://github.com/sarthyambal?tab=repositories" target="_blank" rel="noreferrer">Explore all repositories <ArrowUpRight size={14}/></a>
      </section>

      <section className="section skills-section" id="skills"><div className="wrap">
        <div className="section-head"><div><div className="section-kicker">02 // VERIFIED STACK · PROOF-BACKED SKILLS</div><h2>Technical Proficiency<span className="accent">.</span></h2></div><div className="stack-badge"><Code2/><span>20<br/>TECHNOLOGIES</span></div></div>
        <p className="proof-intro">Every skill links to a project or credential — click a chip to open proof.</p>
        <div className="segmented" role="group" aria-label="Skills view"><button className={skillView === 'layers' ? 'selected' : ''} onClick={() => setSkillView('layers')}>Layer Map</button><button className={skillView === 'matrix' ? 'selected' : ''} onClick={() => setSkillView('matrix')}>Problem Matrix</button></div>
        <div className="skills-layout">{skillView === 'layers' ? <div className="skill-layers">{p.skills.map(layer => <Reveal key={layer.id}><div className="skill-row"><span className="layer-no">{layer.id}</span><h3>{layer.name}</h3><div className="skill-tags">{layer.skills.map(skill => <button key={skill.name} title={`Proof: ${skill.proof}`} onClick={() => setModal({ kind: 'skill', skill })}>{skill.name}<small>{skill.proof}</small></button>)}</div><ArrowUpRight className="skill-arrow" size={15}/></div></Reveal>)}</div> : <div className="problem-matrix"><div className="matrix-header mono"><span>PROBLEM I CAN SOLVE</span><span>STACK I USE</span></div>{p.problemMatrix.map(row => <div className="matrix-row" key={row.problem}><span>{row.problem}</span><b>{row.stack}</b></div>)}</div>}
          <aside className="spotlight"><div className="spot-label"><Database size={14}/> CURRENT SPOTLIGHT</div><h3>{p.spotlight.name}</h3><div className="spot-block"><small>WHERE I USE IT</small><p>{p.spotlight.where}</p></div><div className="spot-block"><small>WHY THIS STACK</small><p>{p.spotlight.why}</p></div><div className="spot-block"><small>PROOF</small><div className="proof-links">{p.spotlight.proofs.map(proof => <a href={proof.href} key={proof.label}>{proof.label}<ArrowUpRight size={12}/></a>)}</div></div></aside>
        </div>
        <div className="profile-mini"><span className="profile-mini-avatar"><span>SY</span><img src={p.avatar} alt="Portrait of Sarth Yambal" loading="lazy" onError={event => { event.currentTarget.style.display = 'none' }}/></span><span><b>{p.name}</b><small>ROLE / FULL STACK DEVELOPER</small></span><i className="live-dot"/><strong>SEEKING INTERNSHIPS</strong></div>
      </div></section>

      <section className="section wrap about-section" id="about"><div className="section-head"><div><div className="section-kicker">03 // NOTES FROM THE BUILDER</div><h2>About<span className="accent">.</span></h2></div><span className="section-note">Curious by nature.<br/>Consistent by choice.</span></div>
        <div className="about-grid"><div className="about-photo"><img src={p.aboutImage} alt="Portrait of Sarth Yambal" loading="lazy" onError={event => { event.currentTarget.style.display = 'none' }}/><div className="about-fallback" aria-hidden="true"><span>SY</span><small>WALCHAND INSTITUTE OF TECHNOLOGY</small></div><span className="photo-index mono">Sarth Yambal · Solapur, India</span></div><div className="about-copy"><div className="body-label mono">A SHORT INTRO <span>↘</span></div><p className="about-lead">{p.about}</p><div className="about-facts">{[["GRADUATION", p.graduation], ['FOCUS', p.focus], ['LOCATION', p.location]].map(([label, value]) => <div key={label}><small>{label}</small><b>{value}</b></div>)}</div><div className="timeline">{p.timeline.map(item => <div key={item.date}><span className="mono">{item.date}</span><p>{item.detail}</p></div>)}</div><blockquote>“{p.quote}”<span>— A PRINCIPLE I BUILD BY</span></blockquote></div></div>
      </section>

      <section className="section cert-section" id="certs"><div className="wrap"><div className="section-head"><div><div className="section-kicker">04 // CONTINUED LEARNING</div><h2>Certifications <span className="count-badge">03</span></h2></div><span className="section-note">A ledger of credentials<br/>and hackathon experience.</span></div>
        <div className="filter-tabs" role="group" aria-label="Filter credentials">{categories.map(category => <button className={certFilter === category ? 'active' : ''} onClick={() => setCertFilter(category)} key={category}>{category} <span>{countFor(category)}</span></button>)}</div>
        {certFilter !== 'Hackathons' && <><div className="ledger-kicker mono">01 // FLAGSHIP CREDENTIALS</div><div className="cert-grid">{visibleCerts.map((cert, index) => <Reveal key={cert.id}><article className="cert-card" id={`cert-${cert.id}`} onMouseMove={event => { const rect = event.currentTarget.getBoundingClientRect(); event.currentTarget.style.setProperty('--mx', `${event.clientX - rect.left}px`); event.currentTarget.style.setProperty('--my', `${event.clientY - rect.top}px`) }}><div className="holo"/><div className="cert-top mono"><span>0{index + 1} / {cert.category.toUpperCase()}</span><span className="verified">VERIFIED</span></div><div className="cert-icon"><Database size={20}/></div><div className="cert-issuer">{cert.issuer}</div><h3>{cert.name}</h3><div className="cert-code mono">CREDENTIAL ID / {cert.credentialId}</div><div className="tags">{cert.tags.map(tag => <span key={tag}>{tag}</span>)}</div><button className="inspect-button" onClick={() => setModal({ kind: 'cert', cert })}>Inspect Dossier <ArrowUpRight size={13}/></button></article></Reveal>)}</div><p className="foil-hint mono">MOVE CURSOR FOR FOIL</p></>}
        <div className="ledger-kicker mono">02 // VERIFICATION LEDGER <span>{certFilter === 'Hackathons' ? p.hackathons.length : p.certs.length + p.hackathons.length} ENTRIES · CLICK ROW TO INSPECT</span></div>
        <div className="table-scroll"><table className="credential-table"><thead><tr><th>#</th><th>Name</th><th>Issuer</th><th>Category</th><th>Date</th><th>Status</th><th>Proof</th></tr></thead><tbody>{ledgerEntries.map(entry => <tr key={entry.id} onClick={() => setModal({ kind: entry.kind === 'hack' ? 'hack' : 'cert', cert: entry.kind === 'hack' ? null : entry, hack: entry.kind === 'hack' ? entry : null })} tabIndex="0" onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') setModal({ kind: entry.kind === 'hack' ? 'hack' : 'cert', cert: entry.kind === 'hack' ? null : entry, hack: entry.kind === 'hack' ? entry : null }) }}><td>{entry.number || entry.id}</td><td>{entry.name}</td><td>{entry.issuer}</td><td>{entry.category}</td><td>{entry.date}</td><td><span className="table-status">{entry.status || 'VERIFIED'}</span></td><td>{entry.proof} ↗</td></tr>)}</tbody></table></div>
      </div></section>

      <section className="section contact-section" id="contact"><div className="wrap"><div className="section-head"><div><div className="section-kicker">05 // GET IN TOUCH</div><h2>Let’s Work<br/>Together<span className="accent">.</span></h2></div><div className="contact-orbit"><span>AVAILABLE<br/>FOR OPPORTUNITIES</span><i/></div></div>
        <div className="contact-grid"><div><p className="contact-intro">Have an opportunity, project, or an interesting problem? I’d love to hear from you.</p><div className="direct-actions"><a className="button primary" href={`mailto:${p.email}`}>Email me directly <ArrowUpRight size={15}/></a><button className="button secondary" onClick={copyEmail}>{copied ? <Check size={15}/> : <Copy size={15}/>} {copied ? 'Copied!' : 'Copy'}</button></div><div className="response-stat"><span className="mono">RESPONSE TIME</span><b>Within 24 hours</b></div><div className="socials">{[p.socials[0], p.socials[1], { label: 'Email', href: `mailto:${p.email}` }, { label: 'Resume', href: p.resume }].map(s => <a key={s.label} href={s.href} target={s.label === 'Resume' ? '_blank' : undefined} rel={s.label === 'Resume' ? 'noreferrer' : undefined}>{s.label}<ArrowUpRight size={13}/></a>)}</div></div>
          <form className="contact-form" action={p.formspreeEndpoint} method="POST" onInput={event => setFieldCount(['name', 'email', 'message'].filter(name => event.currentTarget.elements[name]?.value.trim()).length)} onSubmit={submitContact}>
            <label className="honeypot" aria-hidden="true">Leave this field blank<input name="website" tabIndex="-1" autoComplete="off"/></label>
            <div className="form-row"><label>Name<input name="name" placeholder="Your name" required/></label><label>Email<input name="email" type="email" placeholder="you@example.com" required/></label></div>
            <fieldset><legend>TOPIC</legend><div className="topic-chips">{['Internship', 'Project', 'Freelance', 'Other'].map(value => <button type="button" aria-pressed={topic === value} onClick={() => setTopic(value)} className={topic === value ? 'selected' : ''} key={value}>{value}</button>)}</div><input type="hidden" name="topic" value={topic}/></fieldset>
            <label>Message<textarea name="message" placeholder="Tell me a little about it…" rows="3" required/></label>
            <div className="form-foot"><span className="mono">{fieldCount}/3 FIELDS · TYPICALLY REPLIES WITHIN 24 HOURS</span><button className="button primary" type="submit" disabled={formSending}>{formSending ? 'Sending…' : 'Send Message'} <ArrowUpRight size={15}/></button></div>
            {formStatus && <p className="form-status" role="status">{formStatus}</p>}
          </form>
        </div>
      </div></section>
    </main>

    <footer className="footer"><div className="wrap"><div className="footer-tagline">{p.tagline}</div><div className="footer-columns"><div><a className="logo" href="#top">Sarth<span>.</span></a><p>Building useful things,<br/>one iteration at a time.</p></div><div><h3>SOCIALS</h3>{p.socials.map(s => <a key={s.label} href={s.href} target="_blank" rel="noreferrer">{s.label}<ArrowUpRight size={12}/></a>)}</div><div><h3>NAVIGATION</h3>{nav.map(item => <a key={item.id} href={`#${item.id}`}>{item.label}</a>)}</div><div><h3>CONTACT</h3><a href={`mailto:${p.email}`}>{p.email}</a><span>{p.city}</span><span className="footer-status"><i/>Seeking Internships</span></div></div><div className="footer-cta"><a className="button secondary" href="#contact">Get In Touch <ArrowUpRight size={14}/></a></div><div className="wordmark" aria-hidden="true">SARTH YAMBAL</div><div className="footer-bottom mono"><span>© 2026 SARTH YAMBAL · BUILT WITH REACT, TAILWIND & FRAMER MOTION</span><a href="https://github.com/sarthyambal" target="_blank" rel="noreferrer">VIEW SOURCE ↗</a></div></div></footer>

    <AnimatePresence>{modal && <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={event => event.target === event.currentTarget && setModal(null)}><motion.div className={`case-modal${modal.kind === 'lightbox' ? ' lightbox-modal' : ''}`} role="dialog" aria-modal="true" aria-labelledby="modal-title" initial={reduce ? false : { y: 18, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={reduce ? {} : { y: 18, opacity: 0 }}>
      <button className="modal-close" aria-label="Close dialog" onClick={() => setModal(null)}><X/></button>
      {modal.kind === 'project' && <><div className="section-kicker">CASE STUDY / PRJ {modal.project.id}</div><h2 id="modal-title">{modal.project.name}</h2><p className="modal-desc">{modal.project.description}</p>{[['01', 'Problem', modal.project.problem], ['02', 'Approach', modal.project.approach], ['03', 'Stack', modal.project.tech], ['04', 'Outcome', modal.project.outcome], ['05', 'What I learned', modal.project.learning]].map(([number, label, value]) => <div className="case-row" key={number}><span className="mono">{number}</span><h3>{label}</h3><p>{value}</p></div>)}</>}
      {modal.kind === 'lightbox' && <><div className="section-kicker">{modal.project.name} / SCREEN {modal.index + 1}</div><h2 id="modal-title">{modal.shot}</h2><ProjectScreen project={modal.project} large shot={modal.shot} onOpen={() => {}}/><p className="modal-desc">Conceptual project preview. Add real screenshots in the project data when available.</p></>}
      {modal.kind === 'cert' && <><div className="section-kicker">CREDENTIAL DOSSIER / {modal.cert.id}</div><h2 id="modal-title">{modal.cert.name}</h2><p className="modal-desc">{modal.cert.issuer} · {modal.cert.category} · {modal.cert.date}</p><div className="certificate-placeholder">{modal.cert.image ? <img src={modal.cert.image} alt={`${modal.cert.name} certificate`}/> : <><Database size={28}/><span>CERTIFICATE IMAGE<br/>ASSET PENDING</span></>}</div><div className="case-row"><span className="mono">ID</span><h3>Credential</h3><p>{modal.cert.credentialId}</p></div>{modal.cert.url ? <a className="button primary modal-proof" href={modal.cert.url} target="_blank" rel="noreferrer">Verify credential <ArrowUpRight size={14}/></a> : <p className="proof-pending">Verification URL to be added to src/data/portfolio.js.</p>}</>}
      {modal.kind === 'hack' && <><div className="section-kicker">PARTICIPATION RECORD / {modal.hack.id}</div><h2 id="modal-title">{modal.hack.name}</h2><p className="modal-desc">{modal.hack.issuer} · {modal.hack.date} · {modal.hack.status}</p><a className="button secondary modal-proof" href={modal.hack.proof} target="_blank" rel="noreferrer">Explore project repositories <ArrowUpRight size={14}/></a></>}
      {modal.kind === 'skill' && <><div className="section-kicker">SKILL PROOF / VERIFIED STACK</div><h2 id="modal-title">{modal.skill.name}</h2><p className="modal-desc">Evidence listed for this skill: {modal.skill.proof}.</p><a className="button secondary modal-proof" href="#projects" onClick={() => setModal(null)}>View related work <ArrowDown size={14}/></a></>}
    </motion.div></motion.div>}</AnimatePresence>
    <AnimatePresence>{copied && <motion.div className="copy-toast" role="status" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}><Check size={15}/> Email copied</motion.div>}</AnimatePresence>
  </>
}

export default App
