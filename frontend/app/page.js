'use client';
import { useEffect, useState } from 'react';
import local from './data.json';
const API = process.env.NEXT_PUBLIC_API_URL;
const SPORTS = ['Endurance', 'Jumping', 'Flat Racing', 'Camel Racing'];
const AR = { Home:'الرئيسية', Endurance:'القدرة', Jumping:'قفز الحواجز', 'Flat Racing':'سباقات السرعة', 'Camel Racing':'سباقات الهجن', 'EIEV TV':'تلفزيون EIEV', News:'الأخبار', Contact:'اتصل بنا', 'WATCH LIVE':'شاهد البث المباشر', 'OFF AIR':'خارج البث', 'MY TIME':'توقيتي', 'THE DIGITAL HOME OF EQUESTRIAN SPORTS':'الموطن الرقمي لرياضات الفروسية', 'EIEV TV News':'أخبار EIEV', 'Events Calendar':'روزنامة السباقات', '2026 / 27 SEASON':'موسم 2026 / 27', upcoming:'القادمة', passed:'السابقة', 'RIDERS CLIPS':'مقاطع الفرسان', COUNTRY:'الدولة', 'All countries':'كل الدول', ROUND:'الجولة', RACE:'السباق', DATE:'التاريخ', CATEGORY:'الفئة', STATUS:'الحالة', 'NEXT RACE':'السباق التالي', UPCOMING:'قادم', PASSED:'انتهى', 'No races listed.':'لا توجد سباقات.', 'FULL SEASON CALENDAR':'روزنامة الموسم الكاملة', 'WATCH ON':'شاهد على', FEEDS:'قنوات', 'Our Partners':'شركاؤنا', SPORT:'الرياضة', WATCH:'شاهد', 'RACE ALERTS':'تنبيهات السباقات', Join:'اشترك', 'Watching:':'تشاهد:', 'The live stream will appear here':'سيظهر البث المباشر هنا', UPDATING:'يتم التحديث', Yesterday:'أمس', '5 days ago':'قبل 5 أيام', 'ALL VIDEOS':'كل الفيديوهات', PLAYLIST:'قائمة التشغيل', 'NOW PLAYING':'يعرض الآن', 'ALL NEWS':'كل الأخبار', NEWS:'أخبار', 'EMAIL ADDRESS':'البريد الإلكتروني', 'Start lists, live links and results, the morning of every ride.':'قوائم الانطلاق وروابط البث والنتائج، صباح كل سباق.', 'Search races, videos, news':'ابحث في السباقات والفيديو والأخبار', 'No results.':'لا توجد نتائج.', 'ALL EIEV TV NEWS':'كل الأخبار' };
const CODES = { Bahrain:'BRN', Qatar:'QAT', Kuwait:'KUW' };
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
  const [ar, setAr] = useState(false);
  const [search, setSearch] = useState(false);
  const [q, setQ] = useState('');
  const t = x => (ar && AR[x]) || x;
  useEffect(() => { document.documentElement.dir = ar ? 'rtl' : 'ltr'; document.documentElement.lang = ar ? 'ar' : 'en'; }, [ar]);
  useEffect(() => { if (!msg) return; const id = setTimeout(() => setMsg(''), 4000); return () => clearTimeout(id); }, [msg]);

  useEffect(() => {
    const tick = () => setTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    tick(); const id = setInterval(tick, 1000);
    if (API) fetch(`${API}/api/home`).then(r => r.ok ? r.json() : Promise.reject()).then(setData).catch(() => {});
    return () => clearInterval(id);
  }, []);

  const bySport = data.events.filter(e => e.sport === sport.toLowerCase());
  const rows = bySport.filter(e => e.status === status && (!country || e.country === country));

  const hits = q.trim() ? [...data.events.map(e => [e.name + ' · ' + e.country, '#events']), ...data.videos.map(v => [v.title, '#tv']), ...data.news.map(n => [n, '#news'])]
    .filter(h => h[0].toLowerCase().includes(q.trim().toLowerCase())).slice(0, 8) : [];

  async function join(e) {
    e.preventDefault();
    try {
      const form = e.target;
      const r = await fetch(`${API}/api/subscribe`, { method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ email: new FormData(e.target).get('email') }) });
      setMsg(r.ok ? 'Thanks, you are subscribed.' : 'Could not subscribe. Check the email.');
      if (r.ok) form.reset();
    } catch { setMsg('Service unavailable.'); }
  }

  return (<>
    <div className="top wrap"><span>{t('THE DIGITAL HOME OF EQUESTRIAN SPORTS')}</span>
      <span>{['instagram','youtube','facebook','tiktok','x'].map(n => <Icon key={n} n={n} />)}</span></div>
    <header className="wrap">
      <img src="/logos/logo-eievtv.png" alt="EIEV.TV" width="160" />
      <nav className={menu ? 'open' : ''}>{['Home', ...SPORTS, 'EQUINFC', 'EQUIN.C', 'EIEV TV', 'News', 'Contact'].map(x =>
        <a key={x} className={x === 'Home' ? 'home' : ''} href={x === 'News' ? '#news' : x === 'EIEV TV' ? '#tv' : x === 'Contact' ? '#footer' : x === 'Home' ? '#' : '#events'}
          onClick={() => { if (SPORTS.includes(x)) setSport(x); setMenu(false); }}>{t(x)}{x === 'EIEV TV' && <Icon n="external" />}</a>)}</nav>
      <div className="actions"><button onClick={() => setAr(!ar)}>{ar ? 'English' : 'العربية'}</button>
      <button onClick={() => { setSearch(!search); setQ(''); }} aria-label="Search"><Icon n="search" /></button>
      <a className="live" href="#live">● {t('WATCH LIVE')}</a></div>
      <button className="burger" onClick={() => setMenu(!menu)} aria-label="Menu"><Icon n="menu" /></button>
    </header>
    {search && <div className="search wrap"><input autoFocus value={q} onChange={e => setQ(e.target.value)} placeholder={t('Search races, videos, news')} />
      {hits.map((h, i) => <a key={i} href={h[1]} onClick={() => setSearch(false)}>{h[0]}</a>)}{q.trim() && !hits.length && <p>{t('No results.')}</p>}</div>}
    <div className="strip wrap"><span className="tag">● {t('OFF AIR')}</span> {t('MY TIME')} <b>{time}</b></div>
    <main className="wrap">
      <section id="live" className="split">
        <div className="card">
          <div className="screen live-screen"><div className="badges"><span className="tag">● {t('OFF AIR')}</span><span className="tag">{t('Watching:')} <b>{data.channels[channel].name}</b></span></div>
            <Icon n="play" /><p>{t('The live stream will appear here')}</p></div>
          <div className="label"><span>{t('WATCH ON')}</span><span>{data.channels.length} {t('FEEDS')}</span></div>
          <div className="channels">{data.channels.map((c, i) =>
            <button key={c.name} className={i === channel ? 'on' : ''} onClick={() => setChannel(i)}>
              <img src={`/channel-logos/${c.logo}.png`} alt="" />{c.name}</button>)}</div>
        </div>
        <aside><div className="bar"><h3>{t('EIEV TV News')}</h3><span className="updating">● {t('UPDATING')}</span></div>
          {data.videos.slice(0, 4).map((v, i) => <a key={v.title} className={i ? 'item' : 'item feature'} href="#tv" onClick={() => setVideo(i)}>
            <img className="thumb" src={i ? `/thumbs/v${i}.jpg` : '/thumbs/big0.jpg'} alt="" /><span>{v.title}<small>{t(i ? '5 days ago' : 'Yesterday')} · {v.length}</small></span></a>)}
          <a className="item" href="#news"><img className="thumb" src="/thumbs/n0.jpg" alt="" /><span>{data.news[0]}<small>7 Dec 2026 · {t('News')}</small></span></a>
          <a className="all" href="#news">{t('ALL EIEV TV NEWS')} →</a></aside>
      </section>

      <section id="events"><h2>{t('Events Calendar')}</h2><span className="tag">{t('2026 / 27 SEASON')}</span>
        <div className="tabs">{SPORTS.map(s => <button key={s} className={s === sport ? 'on' : ''} onClick={() => setSport(s)}>{t(s)}</button>)}</div>
        <div className="tabs">{['upcoming','passed'].map(s => <button key={s} className={s === status ? 'on' : ''} onClick={() => setStatus(s)}>
          {t(s)} ({bySport.filter(e => e.status === s).length})</button>)}
          <a className="clips" href="#tv"><i>▶</i>{t('RIDERS CLIPS')}</a>
          <label className="country">{t('COUNTRY')}
          <select aria-label="Country" value={country} onChange={e => setCountry(e.target.value)}>
            <option value="">{t('All countries')}</option>{[...new Set(data.events.map(e => e.country))].map(c => <option key={c}>{c}</option>)}</select></label></div>
        <div className="card">{rows.length > 0 && <div className="row head">{['ROUND','','RACE','DATE','CATEGORY','STATUS'].map((h, i) => <span key={i}>{h && t(h)}</span>)}</div>}{rows.length ? rows.map((e, i) =>
          <div className={`row ${status === 'upcoming' && i === 0 ? 'next' : ''}`} key={e.round}><b>{e.round}</b><img src={`/flags/${e.flag}.svg`} alt={e.country} />
            <span>{e.name}<small>{e.place === e.country || !CODES[e.country] ? e.country : CODES[e.country] + ' · ' + e.country}{CODES[e.country] ? '' : ' · ' + e.place}</small></span><span>{e.date}</span><span>{e.category}</span>
            <em className="tag">● {t(status === 'passed' ? 'PASSED' : i === 0 ? 'NEXT RACE' : 'UPCOMING')}</em></div>)
          : <p className="empty">{t('No races listed.')}</p>}<button className="full" onClick={() => { setCountry(''); setStatus('upcoming'); }}>{t('FULL SEASON CALENDAR')} →</button></div>
      </section>

      <section id="tv"><div className="head red"><h2>{t('EIEV TV')}</h2><a href="#tv">{t('ALL VIDEOS')}</a></div><div className="tv">
        <div><h5>{t('PLAYLIST')}</h5>{data.videos.map((v, i) => <button key={v.title} className={`item ${i === video ? 'sel' : ''}`} onClick={() => setVideo(i)}>
          <span className="shot"><img className="thumb" src={`/thumbs/v${i}.jpg`} alt="" /><em>{v.length}</em></span><span>{v.title}</span></button>)}</div>
        <div className="playing"><h5>{t('NOW PLAYING')}</h5><div className="screen card poster" style={{ backgroundImage: `linear-gradient(#0004,#0004),url(/thumbs/${video ? 'v' + video : 'big0'}.jpg)` }}>
          <i className="play"><Icon n="play" /></i><em>{data.videos[video].length}</em></div></div>
      </div></section>

      <section id="news"><div className="head"><h2>{t('News')}</h2><a href="#news">{t('ALL NEWS')} →</a></div>
        <div className="newsgrid">
          <article className="lead-story"><img src="/thumbs/n0.jpg" alt="" /><p><span className="tag">{t('NEWS')}</span> 7 Dec 2026</p><h4>{data.news[0]}</h4></article>
          <div><div className="pair">{data.news.slice(1, 3).map((n, i) => <article key={n}><img src={`/thumbs/n${i + 1}.jpg`} alt="" /><small>{t('NEWS')}</small><h4>{n}</h4></article>)}</div>
            {data.news.slice(3).map((n, i) => <article key={n} className="small"><div><small>{t('NEWS')}</small><h4>{n}</h4></div><img src={`/thumbs/n${i + 3}.jpg`} alt="" /></article>)}</div>
        </div></section>

      <section className="sponsors"><h2>{t('Our Partners')}</h2>
        {[data.partners.slice(0, 4), data.partners.slice(4)].map((group, i) =>
          <div key={i} className={i ? 'band' : 'lead'}>{group.map(p =>
            <img key={p} src={`/partner-logos/${p}.png`} alt={p.replaceAll('-', ' ')} />)}</div>)}
      </section>
    </main>
    <footer id="footer" className="wrap">
      <div><img src="/logos/logo-eievtv.png" alt="EIEV.TV" width="160" /><p>The digital home of equestrian sports — live racing, results and storytelling from the Emirates and beyond.</p></div>
      <div><h4>{t('SPORT')}</h4>{SPORTS.map(s => <p key={s}>{t(s)}</p>)}</div>
      <div><h4>{t('WATCH')}</h4>{['EIEV TV','Riders Clips','EQUIN.C'].map(s => <p key={s}>{t(s)}{s === 'EIEV TV' && <Icon n="external" />}</p>)}</div>
      <div><h4>EIEV</h4>{['Contact','About EIEV','Media Accreditation'].map(s => <p key={s}>{t(s)}</p>)}</div>
      <form onSubmit={join}><h4>{t('RACE ALERTS')}</h4><p>{t('Start lists, live links and results, the morning of every ride.')}</p><label htmlFor="email">{t('EMAIL ADDRESS')}</label><input id="email" name="email" type="email" placeholder="you@example.com" required /><button className="on">{t('Join')}</button><p>{msg}</p></form>
    </footer>
  </>);
}
