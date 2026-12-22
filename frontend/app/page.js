'use client';
import { useEffect, useState } from 'react';
import local from './data.json';
const API = process.env.NEXT_PUBLIC_API_URL;
const SPORTS = ['Endurance', 'Jumping', 'Flat Racing', 'Camel Racing'];
const Icon = ({ n }) => <img className="icon" src={`/icons/white/${n}.svg`} alt={n} />;

export default function Home() {
  const [data, setData] = useState(local);
  const [menu, setMenu] = useState(false);
  const [time, setTime] = useState('');
  const [channel, setChannel] = useState(0);
  const [sport, setSport] = useState('Endurance');
  const [status, setStatus] = useState('upcoming');
  const [country, setCountry] = useState('');
  const [video, setVideo] = useState(0);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    const tick = () => setTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    tick(); const id = setInterval(tick, 1000);
    if (API) fetch(`${API}/api/home`).then(r => r.ok ? r.json() : Promise.reject()).then(setData).catch(() => {});
    return () => clearInterval(id);
  }, []);

  const bySport = data.events.filter(e => e.sport === sport.toLowerCase());
  const rows = bySport.filter(e => e.status === status && (!country || e.country === country));

  async function join(e) {
    e.preventDefault();
    try {
      const r = await fetch(`${API}/api/subscribe`, { method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ email: new FormData(e.target).get('email') }) });
      setMsg(r.ok ? 'Thanks, you are subscribed.' : 'Could not subscribe. Check the email.');
      if (r.ok) e.target.reset();
    } catch { setMsg('Service unavailable.'); }
  }

  return (<>
    <div className="top wrap"><span>THE DIGITAL HOME OF EQUESTRIAN SPORTS</span>
      <span>{['instagram','youtube','facebook','tiktok','x'].map(n => <Icon key={n} n={n} />)}</span></div>
    <header className="wrap">
      <img src="/logos/logo-eievtv.png" alt="EIEV.TV" width="160" />
      <nav className={menu ? 'open' : ''}>{['Home', ...SPORTS, 'EIEV TV', 'News', 'Contact'].map(x =>
        <a key={x} href={x === 'News' ? '#news' : x === 'EIEV TV' ? '#tv' : x === 'Contact' ? '#footer' : x === 'Home' ? '#' : '#events'}
          onClick={() => { if (SPORTS.includes(x)) setSport(x); setMenu(false); }}>{x}</a>)}</nav>
      <a className="live" href="#live">● WATCH LIVE</a>
      <button className="burger" onClick={() => setMenu(!menu)} aria-label="Menu"><Icon n="menu" /></button>
    </header>
    <div className="strip wrap"><span className="tag">● OFF AIR</span> MY TIME <b>{time}</b></div>
    <main className="wrap">
      <section id="live" className="split">
        <div className="card">
          <div className="screen"><Icon n="play" /><p>Watching: {data.channels[channel].name}<br />The live stream will appear here</p></div>
          <div className="channels">{data.channels.map((c, i) =>
            <button key={c.name} className={i === channel ? 'on' : ''} onClick={() => setChannel(i)}>
              <img src={`/channel-logos/${c.logo}.png`} alt="" />{c.name}</button>)}</div>
        </div>
        <aside><h3>EIEV TV News</h3>{data.videos.slice(0, 4).map((v, i) =>
          <a key={v.title} className="item" href="#tv"><img className="thumb" src={`/thumbs/v${i}.jpg`} alt="" /><span>{v.title}<small>{v.length}</small></span></a>)}</aside>
      </section>

      <section id="events"><h2>Events Calendar</h2>
        <div className="tabs">{SPORTS.map(s => <button key={s} className={s === sport ? 'on' : ''} onClick={() => setSport(s)}>{s}</button>)}</div>
        <div className="tabs">{['upcoming','passed'].map(s => <button key={s} className={s === status ? 'on' : ''} onClick={() => setStatus(s)}>
          {s} ({bySport.filter(e => e.status === s).length})</button>)}
          <select aria-label="Country" value={country} onChange={e => setCountry(e.target.value)}>
            <option value="">All countries</option>{[...new Set(data.events.map(e => e.country))].map(c => <option key={c}>{c}</option>)}</select></div>
        <div className="card">{rows.length ? rows.map((e, i) =>
          <div className="row" key={e.round}><b>{e.round}</b><img src={`/flags/${e.flag}.svg`} alt={e.country} />
            <span>{e.name}<small>{e.country} · {e.place}</small></span><span>{e.date}</span><span>{e.category}</span>
            <em className="tag">{status === 'passed' ? 'PASSED' : i === 0 ? 'NEXT RACE' : 'UPCOMING'}</em></div>)
          : <p className="empty">No races listed.</p>}</div>
      </section>

      <section id="tv"><h2>EIEV TV</h2><div className="tv">
        <div>{data.videos.map((v, i) => <button key={v.title} className={`item ${i === video ? 'sel' : ''}`} onClick={() => setVideo(i)}>
          <img className="thumb" src={`/thumbs/v${i}.jpg`} alt="" /><span>{v.title}<small>{v.length}</small></span></button>)}</div>
        <div className="screen card poster" style={{ backgroundImage: `linear-gradient(#0006,#0006),url(/thumbs/v${video}.jpg)` }}><Icon n="play" /><p>Now playing: {data.videos[video].title}</p></div>
      </div></section>

      <section id="news"><h2>News</h2><div className="news">{data.news.map((n, i) =>
        <article key={n}><img className="thumb" src={`/thumbs/n${i}.jpg`} alt="" /><small>NEWS</small><h4>{n}</h4></article>)}</div></section>

      <section><h2>Our Partners</h2><div className="partners">{data.partners.map(p =>
        <img key={p} src={`/partner-logos/${p}.png`} alt={p.replaceAll('-', ' ')} />)}</div></section>
    </main>
    <footer id="footer" className="wrap">
      <div><img src="/logos/logo-eievtv.png" alt="EIEV.TV" width="160" /><p>The digital home of equestrian sports — live racing, results and storytelling from the Emirates and beyond.</p></div>
      <div><h4>SPORT</h4>{SPORTS.map(s => <p key={s}>{s}</p>)}</div>
      <form onSubmit={join}><h4>RACE ALERTS</h4><input name="email" type="email" placeholder="you@example.com" required /><button className="on">Join</button><p>{msg}</p></form>
    </footer>
  </>);
}
