import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { useState } from 'react';
import { ArrowUpRight, Menu, X, HeartHandshake, Sprout, Users, Clock3, MapPin, Star, Camera, Mail, ArrowRight, CheckCircle2 } from 'lucide-react';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';

const missions = [
  { tag: 'COMUNIDAD', color: 'teal', title: 'Un día para compartir', place: 'Ciudad de Panamá', date: 'Próximamente', desc: 'Súmate a una jornada de apoyo y conexión con tu comunidad.', icon: HeartHandshake },
  { tag: 'AMBIENTE', color: 'pink', title: 'Pequeñas acciones, grandes cambios', place: 'Panamá', date: 'Próximamente', desc: 'Participa en iniciativas que promueven espacios más limpios y verdes.', icon: Sprout },
  { tag: 'EDUCACIÓN', color: 'yellow', title: 'Compartir también enseña', place: 'Actividad comunitaria', date: 'Próximamente', desc: 'Comparte tus habilidades y acompaña a otros jóvenes en su aprendizaje.', icon: Star },
];

function Navbar() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return <header className="navbar">
    <a className="brand" href="#inicio" onClick={close}>
      <img src="/images/volunteen-logo.png" alt="Símbolo de VOLUNTEEN" />
      <span>VOLUNTEEN<span className="brand-dot">.</span></span>
    </a>
    <button className="menu-toggle" onClick={() => setOpen(!open)} aria-label="Abrir menú">{open ? <X/> : <Menu/>}</button>
    <nav className={open ? 'nav-links nav-open' : 'nav-links'}>
      <a href="#inicio" onClick={close}>Inicio</a><a href="#nosotros" onClick={close}>Nosotros</a><a href="#como-funciona" onClick={close}>Cómo funciona</a><a href="#misiones" onClick={close}>Misiones</a>
      <Link className="nav-login" to="/login" onClick={close}>Iniciar sesión</Link>
      <Link className="button button-dark nav-join" to="/registro" onClick={close}>Únete <ArrowUpRight size={16}/></Link>
    </nav>
  </header>;
}

function Hero() {
  return <section className="hero section-wrap" id="inicio">
    <div className="hero-copy">
      <div className="eyebrow"><span className="eyebrow-dot"/> UNA COMUNIDAD QUE SE MUEVE</div>
      <h1>Tu tiempo puede<br/> <span className="highlight">cambiar algo.</span></h1>
      <p className="hero-text">Conectamos a jóvenes con oportunidades para ayudar, aprender y generar un impacto real en sus comunidades.</p>
      <div className="hero-actions"><a className="button button-dark" href="#misiones">Explorar misiones <ArrowUpRight size={18}/></a><a className="text-link" href="#nosotros">Conoce VOLUNTEEN <ArrowRight size={17}/></a></div>
      <div className="hero-note"><div className="mini-avatars"><span>V</span><span>O</span><span>!</span></div><span>Las grandes cosas empiezan con pequeñas acciones.</span></div>
    </div>
    <div className="hero-art">
      <div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/>
      <div className="art-card art-card-main"><img src="/images/volunteen-logo.png" alt="Símbolo de VOLUNTEEN"/><span>JÓVENES + ACCIÓN</span></div>
      <div className="floating-note note-top"><span className="note-icon teal-bg"><HeartHandshake size={19}/></span><span><b>Conecta</b><small>con tu comunidad</small></span></div>
      <div className="floating-note note-bottom"><span className="note-icon pink-bg"><Star size={19}/></span><span><b>Haz la diferencia</b><small>una misión a la vez</small></span></div>
      <span className="sparkle sparkle-one">✳</span><span className="sparkle sparkle-two">✦</span>
    </div>
    <div className="hero-bottom"><span>VOLUNTEER · LEARN · GROW</span><span>HECHO PARA JÓVENES, CON JÓVENES <ArrowUpRight size={14}/></span></div>
  </section>;
}

function About() {
  return <section className="about section-pad" id="nosotros">
    <div className="section-kicker">01 / QUIÉNES SOMOS</div>
    <div className="about-grid">
      <h2>Creemos en el poder de <span className="pink-text">hacer algo.</span></h2>
      <div className="about-copy"><p>VOLUNTEEN es una iniciativa que busca acercar a los jóvenes al voluntariado, creando un espacio donde puedan descubrir oportunidades, participar y aportar a sus comunidades.</p><p>No necesitas tenerlo todo resuelto para empezar. Solo necesitas ganas de involucrarte.</p><a className="under-link" href="#como-funciona">Nuestra forma de hacerlo <ArrowUpRight size={16}/></a></div>
    </div>
    <div className="values-strip"><div><span className="value-icon teal-bg"><Users/></span><b>Comunidad</b><small>Crecer y construir juntos.</small></div><div><span className="value-icon pink-bg"><HeartHandshake/></span><b>Solidaridad</b><small>Estar presentes para otros.</small></div><div><span className="value-icon yellow-bg"><Sprout/></span><b>Acción</b><small>Convertir ideas en impacto.</small></div></div>
  </section>;
}

function HowItWorks() {
  const steps = [{n:'01',title:'Descubre',desc:'Encuentra iniciativas y actividades que conecten con tus intereses.'},{n:'02',title:'Participa',desc:'Inscríbete, conoce a otros jóvenes y forma parte de la experiencia.'},{n:'03',title:'Genera impacto',desc:'Aporta tu tiempo, aprende y deja una huella positiva.'}];
  return <section className="how section-pad" id="como-funciona">
    <div className="section-kicker">02 / ASÍ DE FÁCIL</div><div className="section-heading"><h2>De las ganas<br/>a la <span className="teal-text">acción.</span></h2><p>Ser parte del cambio no debería ser complicado. Te acompañamos en cada paso.</p></div>
    <div className="steps">{steps.map((s,i)=><article className="step" key={s.n}><div className="step-top"><span>{s.n}</span>{i===0?<MapPin/>:i===1?<Users/>:<Star/>}</div><h3>{s.title}</h3><p>{s.desc}</p><div className={'step-line line-'+i}/></article>)}</div>
  </section>;
}

function Missions() {
  return <section className="missions section-pad" id="misiones">
    <div className="section-kicker">03 / OPORTUNIDADES</div><div className="missions-head"><div><h2>Hay muchas formas<br/>de <span className="pink-text">sumar.</span></h2><p>Un primer vistazo a los tipos de experiencias que queremos impulsar.</p></div><span className="coming-pill"><span/> PRÓXIMAMENTE</span></div>
    <div className="mission-grid">{missions.map((m)=><article className="mission-card" key={m.title}><div className="mission-card-top"><span className={'mission-tag '+m.color}>{m.tag}</span><span className={'mission-icon '+m.color}><m.icon size={20}/></span></div><h3>{m.title}</h3><p>{m.desc}</p><div className="mission-meta"><span><MapPin size={14}/>{m.place}</span><span><Clock3 size={14}/>{m.date}</span></div><a href="#unete" className="mission-link">Me interesa <ArrowUpRight size={16}/></a></article>)}</div>
  </section>;
}

function Impact() {
  return <section className="impact section-pad"><div className="impact-copy"><div className="section-kicker light-kicker">04 / LO QUE NOS MUEVE</div><h2>El impacto empieza<br/>cuando <span>decides participar.</span></h2><p>Estamos construyendo una comunidad donde cada aporte cuenta. Muy pronto compartiremos nuestras primeras historias y resultados.</p><Link to="/registro" className="button button-light">Sé parte del comienzo <ArrowUpRight size={17}/></Link></div><div className="impact-visual"><div className="impact-circle circle-a"/><div className="impact-circle circle-b"/><div className="impact-star">✳</div><div className="impact-sticker"><b>Tu acción<br/>cuenta.</b><span>VOLUNTEEN COMMUNITY</span></div></div></section>;
}

function Join() {
  return <section className="join section-pad" id="unete"><div className="join-mark">✳</div><div className="section-kicker">TU HISTORIA PUEDE EMPEZAR AQUÍ</div><h2>El cambio también<br/>lleva tu <span className="teal-text">nombre.</span></h2><p>Estamos preparando algo especial. Súmate a VOLUNTEEN y sé parte de una nueva generación de jóvenes que hacen.</p><Link className="button button-dark" to="/registro">Quiero unirme <ArrowUpRight size={18}/></Link><small><CheckCircle2 size={14}/> Una comunidad abierta a nuevas ideas y personas.</small></section>;
}

function Footer() {
  return <footer className="footer"><div className="footer-top"><a className="brand footer-brand" href="#inicio"><img src="/images/volunteen-logo.png" alt=""/><span>VOLUNTEEN<span className="brand-dot">.</span></span></a><p>Jóvenes que se mueven<br/>por algo más grande.</p><div className="socials"><a href="mailto:hola@volunteen.org" aria-label="Correo"><Mail/></a><a href="#inicio" aria-label="Instagram"><Camera/></a><a href="#inicio" aria-label="LinkedIn"><Users/></a></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} VOLUNTEEN. Todos los derechos reservados.</span><span>VOLUNTEER · LEARN · GROW</span></div></footer>;
}

function Home() {
  return <><Navbar/><main><Hero/><About/><HowItWorks/><Missions/><Impact/><Join/></main><Footer/></>;
}

export default function App() {
  return <BrowserRouter><Routes><Route path="/" element={<Home/>}/><Route path="/login" element={<Login/>}/><Route path="/registro" element={<Register/>}/><Route path="*" element={<Home/>}/></Routes></BrowserRouter>;
}
