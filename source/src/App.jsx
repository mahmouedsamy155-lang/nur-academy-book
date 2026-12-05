import { Routes, Route, NavLink, Link, useParams, Navigate } from 'react-router-dom'
import { useState, useMemo } from 'react'
import { library, useStore, set, lessonKey, allLessons, norm } from './store'

const Nav = () => (
  <header className="top"><Link to="/" className="brand"><img src={import.meta.env.BASE_URL+"logo.png"} alt="" /><b>كتاب أكاديمية نور الدين</b></Link>
    <nav>{[['/', 'الرئيسية'], ['/search', 'البحث'], ['/favorites', 'المفضلة'], ['/today', 'خطة اليوم'], ['/plans', 'الخطط'], ['/smart', 'الخطة الذكية'], ['/dashboard', 'لوحة التحكم']].map(([to, t]) => <NavLink key={to} to={to} end={to === '/'}>{t}</NavLink>)}</nav></header>)

const LessonCard = ({ l }) => { const st = useStore(); const done = st.status[l.key] === 'done'
  return <Link className={'card lesson' + (done ? ' done' : '')} to={`/lesson/${l.sid}/${l.id}`}><span>{l.title}</span><small>{l.subject} · {l.level}{l.draft ? ' · قيد الإعداد' : ''}{done ? ' ✓' : ''}</small></Link> }

function Home() { const st = useStore(); const last = st.lastLesson && allLessons.find(l => l.key === st.lastLesson)
  const done = Object.values(st.status).filter(v => v === 'done').length
  return <main><h1>المواد</h1><p className="muted">لتعليم القرآن الكريم والعلوم الشرعية · أنجزت {done} من {allLessons.length} درسًا</p>
    {last && <Link className="card resume" to={`/lesson/${last.sid}/${last.id}`}>تابع من حيث توقفت: {last.title}</Link>}
    <div className="grid">{library.map(s => <Link key={s.id} to={`/subject/${s.id}`} className="card subj"><h3>{s.title}</h3><p>{s.description}</p><small>{s.lessons.length} درسًا</small></Link>)}</div></main> }

function Subject() { const { sid } = useParams(); const s = library.find(x => x.id === sid); const [lv, setLv] = useState('')
  if (!s) return <Navigate to="/" />
  const L = s.lessons.map(l => ({ ...l, sid: s.id, subject: s.title, key: lessonKey(s.id, l.id) })).filter(l => !lv || l.level === lv)
  const byId = Object.fromEntries(L.map(l => [l.id, l]))
  return <main><h1>{s.title}</h1><p className="muted">{s.description}</p>{s.note && <p className="note">{s.note}</p>}
    <div className="chips">{['', 'مبتدئ', 'متوسط', 'متقدم'].map(x => <button key={x} className={lv === x ? 'on' : ''} onClick={() => setLv(x)}>{x || 'الكل'}</button>)}</div>
    {s.groups ? s.groups.map(g => { const items = g.lessonIds.map(i => byId[i]).filter(Boolean); return items.length ? <section key={g.id}><h2>{g.title}</h2><div className="list">{items.map(l => <LessonCard key={l.key} l={l} />)}</div></section> : null })
      : <div className="list">{L.map(l => <LessonCard key={l.key} l={l} />)}</div>}</main> }

function Lesson() { const { sid, lid } = useParams(); const st = useStore(); const s = library.find(x => x.id === sid); const i = s?.lessons.findIndex(l => l.id === lid)
  if (!s || i < 0) return <Navigate to="/" />
  const l = s.lessons[i], key = lessonKey(sid, lid), fav = st.favorites.includes(key), done = st.status[key] === 'done'
  if (st.lastLesson !== key) setTimeout(() => set({ lastLesson: key }), 0)
  const nb = (d) => s.lessons[i + d]
  return <main className="lesson-page" style={{ fontSize: `${st.fontScale}rem` }}>
    <Link to={`/subject/${sid}`} className="muted">← {s.title}</Link><h1>{l.title}</h1><small className="muted">{l.level}</small>
    <div className="bar"><button onClick={() => set({ favorites: fav ? st.favorites.filter(k => k !== key) : [...st.favorites, key] })}>{fav ? '★ في المفضلة' : '☆ أضف للمفضلة'}</button>
      <button className={done ? 'on' : ''} onClick={() => set({ status: { ...st.status, [key]: done ? 'todo' : 'done' } })}>{done ? '✓ تم' : 'علّم كمُنجز'}</button>
      <button onClick={() => set({ fontScale: Math.min(1.8, st.fontScale + .1) })}>أ+</button><button onClick={() => set({ fontScale: Math.max(.8, st.fontScale - .1) })}>أ-</button>
      <button onClick={() => window.print()}>طباعة</button></div>
    {l.sections.map((sec, k) => <section key={k} className={'sec' + (sec.draft ? ' draft' : '')}><h2>{sec.label}</h2>{sec.paragraphs.map((p, j) => <p key={j}>{p}</p>)}</section>)}
    <section className="sec"><h2>ملاحظاتي</h2><textarea value={st.notes[key] || ''} placeholder="اكتب ملاحظاتك هنا" onChange={e => set({ notes: { ...st.notes, [key]: e.target.value } })} /></section>
    <div className="pn">{nb(-1) ? <Link to={`/lesson/${sid}/${nb(-1).id}`}>→ {nb(-1).title}</Link> : <span />}{nb(1) && <Link to={`/lesson/${sid}/${nb(1).id}`}>{nb(1).title} ←</Link>}</div></main> }

function Search() { const [q, setQ] = useState(''); const nq = norm(q)
  const res = useMemo(() => nq.length < 2 ? [] : allLessons.map(l => { const t = norm(l.title).includes(nq) ? 3 : 0; const b = l.draft ? 0 : (norm(l.sections.map(s => s.label + ' ' + s.paragraphs.join(' ')).join(' ')).includes(nq) ? 1 : 0); return [l, t + b] }).filter(x => x[1]).sort((a, b) => b[1] - a[1]).slice(0, 60).map(x => x[0]), [nq])
  return <main><h1>البحث</h1><input className="q" autoFocus placeholder="ابحث في العناوين والمحتوى…" value={q} onChange={e => setQ(e.target.value)} />
    {nq.length >= 2 && <p className="muted">{res.length} نتيجة</p>}<div className="list">{res.map(l => <LessonCard key={l.key} l={l} />)}</div></main> }

function Favorites() { const st = useStore(); const L = st.favorites.map(k => allLessons.find(l => l.key === k)).filter(Boolean)
  return <main><h1>المفضلة</h1>{L.length ? <div className="list">{L.map(l => <LessonCard key={l.key} l={l} />)}</div> : <p className="muted">لم تضف دروسًا بعد.</p>}</main> }

const today = () => new Date().toISOString().slice(0, 10)
function Plans() { const st = useStore(); const [name, setName] = useState(''); const [sid, setSid] = useState(library[0].id); const [per, setPer] = useState(1)
  const add = () => { if (!name.trim()) return; const s = library.find(x => x.id === sid); set({ plans: [...st.plans, { id: Date.now(), name, sid, perDay: +per, start: today(), keys: s.lessons.filter(l => !l.draft).map(l => lessonKey(sid, l.id)) }] }); setName('') }
  return <main><h1>الخطط</h1><div className="form"><input placeholder="اسم الخطة" value={name} onChange={e => setName(e.target.value)} />
    <select value={sid} onChange={e => setSid(e.target.value)}>{library.map(s => <option key={s.id} value={s.id}>{s.title}</option>)}</select>
    <label>دروس في اليوم <input type="number" min="1" max="10" value={per} onChange={e => setPer(e.target.value)} /></label><button onClick={add}>إنشاء خطة</button></div>
    {st.plans.map(p => { const d = p.keys.filter(k => st.status[k] === 'done').length; return <div key={p.id} className="card"><b>{p.name}</b> <small>{library.find(s => s.id === p.sid).title} · {p.perDay}/يوم · {d}/{p.keys.length}</small><div className="prog"><i style={{ width: `${d / p.keys.length * 100}%` }} /></div><button onClick={() => set({ plans: st.plans.filter(x => x.id !== p.id) })}>حذف</button></div> })}</main> }

const planToday = (p, st) => { const days = Math.max(0, Math.floor((new Date(today()) - new Date(p.start)) / 864e5)); const pending = p.keys.filter(k => st.status[k] !== 'done'); const due = Math.min(p.keys.length, (days + 1) * p.perDay) - (p.keys.length - pending.length); return pending.slice(0, Math.max(due, 0) || p.perDay) }
function Today() { const st = useStore(); const items = st.plans.flatMap(p => planToday(p, st).map(k => ({ p, l: allLessons.find(l => l.key === k) }))).filter(x => x.l)
  return <main><h1>خطة اليوم</h1>{items.length ? <div className="list">{items.map(({ p, l }) => <div key={l.key}><small className="muted">{p.name}</small><LessonCard l={l} /></div>)}</div> : <p className="muted">لا توجد دروس اليوم. أنشئ خطة من صفحة الخطط.</p>}</main> }

function Smart() { const st = useStore(); const [lvl, setLvl] = useState('مبتدئ')
  const pend = allLessons.filter(l => st.status[l.key] !== 'done' && !l.draft && l.level === lvl)
  const pick = []; const bySub = {}; pend.forEach(l => (bySub[l.sid] = bySub[l.sid] || []).push(l)); const ks = Object.keys(bySub); let i = 0
  while (pick.length < 5 && ks.some(k => bySub[k].length)) { const k = ks[i++ % ks.length]; if (bySub[k].length) pick.push(bySub[k].shift()) }
  return <main><h1>الخطة الذكية</h1><p className="muted">اقتراح 5 دروس متنوعة من المواد غير المنجزة.</p>
    <div className="chips">{['مبتدئ', 'متوسط', 'متقدم'].map(x => <button key={x} className={lvl === x ? 'on' : ''} onClick={() => setLvl(x)}>{x}</button>)}</div>
    <div className="list">{pick.map(l => <LessonCard key={l.key} l={l} />)}</div></main> }

function Dashboard() { const st = useStore(); const done = Object.values(st.status).filter(v => v === 'done').length
  const drafts = allLessons.filter(l => l.draft)
  return <main><h1>لوحة التحكم</h1><div className="grid stats"><div className="card"><h3>{allLessons.length}</h3><small>إجمالي الدروس</small></div><div className="card"><h3>{done}</h3><small>دروس منجزة</small></div><div className="card"><h3>{st.favorites.length}</h3><small>في المفضلة</small></div><div className="card"><h3>{drafts.length}</h3><small>دروس قيد الإعداد</small></div></div>
    <h2>التقدم لكل مادة</h2>{library.map(s => { const d = s.lessons.filter(l => st.status[lessonKey(s.id, l.id)] === 'done').length; const dr = s.lessons.filter(l => l.draft).length; return <div key={s.id} className="card"><b>{s.title}</b> <small>{d}/{s.lessons.length}{dr ? ` · ${dr} قيد الإعداد` : ''}</small><div className="prog"><i style={{ width: `${d / s.lessons.length * 100}%` }} /></div></div> })}
    <button onClick={() => { const b = new Blob([JSON.stringify(st, null, 1)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'noor-backup.json'; a.click() }}>تصدير نسخة احتياطية من بياناتي</button></main> }

export default function App() { return <><Nav /><Routes><Route path="/" element={<Home />} /><Route path="/subject/:sid" element={<Subject />} /><Route path="/lesson/:sid/:lid" element={<Lesson />} /><Route path="/search" element={<Search />} /><Route path="/favorites" element={<Favorites />} /><Route path="/plans" element={<Plans />} /><Route path="/today" element={<Today />} /><Route path="/smart" element={<Smart />} /><Route path="/dashboard" element={<Dashboard />} /></Routes><footer>أكاديمية نور الدين — لتعليم القرآن الكريم والعلوم الشرعية</footer></> }
