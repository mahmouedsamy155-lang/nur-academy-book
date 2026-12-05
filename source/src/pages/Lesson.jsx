import { Link, useParams } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { Minus, Plus, Star, Copy, BookOpenCheck, NotebookPen, UserRound, Image as ImageIcon } from 'lucide-react'
import { Shell, Crumbs, Back, Switch, copyText, NotFound } from '../ui'
import { useBook, lessonKey, STORIES, LEVELS, getSections, loadSubjectContent } from '../store'
import { saveLessonImage } from '../lib/lessonImage'
const STATUSES = ['جديد', 'قيد الشرح', 'تم الشرح', 'يحتاج مراجعة']
const blankStudent = { studentName: '', level: '', taught: false, understanding: 3, needsReview: false, notes: '' }
export default function Lesson() {
  const { subjectId, lessonId } = useParams(); const { subjects, prefs, setPrefs, toggleFavorite } = useBook(); const [msg, setMsg] = useState(''), [imgMsg, setImgMsg] = useState(''), [imgBusy, setImgBusy] = useState(false)
  const s = subjects.find(x => x.id === subjectId), l = s?.lessons.find(x => x.id === lessonId)
  useEffect(() => { if (s && l) setPrefs(p => ({ ...p, lastLesson: { subjectId, lessonId, title: `${s.title} > ${l.title}` } })) }, [subjectId, lessonId, s?.title, l?.title])
  const [lz, setLz] = useState(null), [lzErr, setLzErr] = useState(false)
  useEffect(() => {
    setLz(null); setLzErr(false); if (!l) return
    if (l.lazy) { fetch(import.meta.env.BASE_URL + l.lazy).then(r => r.json()).then(j => setLz(j[l.id] || [])).catch(() => setLzErr(true)); return }
    if (l.sections) { setLz(l.sections); return }
    const cached = getSections(subjectId, lessonId)
    if (cached) { setLz(cached); return }
    loadSubjectContent(subjectId).then(c => setLz(c[l.id] || [])).catch(() => setLzErr(true))
  }, [subjectId, lessonId, l?.id, l?.lazy, l?.sections])
  if (!s || !l) return <NotFound />
  const secs = lz || []
  const key = lessonKey(subjectId, lessonId), fav = prefs.favorites.includes(key), st = prefs.status[key] ?? 'جديد', stu = prefs.students[key] ?? blankStudent
  const idx = s.lessons.findIndex(x => x.id === lessonId)
  const story = subjectId === 'stories' ? STORIES.find(x => x.id === lessonId) : undefined
  const list = story ? s.lessons.filter(x => { const t = STORIES.find(y => y.id === x.id); return t?.category === story.category && (story.category !== 'prophets' || t.prophetId === story.prophetId) }) : s.lessons
  const fi = list.findIndex(x => x.id === lessonId), prev = list[fi - 1], next = list[fi + 1]
  const grp = (s.groups ?? []).find(g => g.lessonIds.includes(lessonId))
  const back = story?.prophetId ? { to: `/prophets/${story.prophetId}`, label: 'قصص النبي' } : story ? { to: `/stories/${story.category}`, label: 'قصص القسم' } : grp ? { to: `/subject/${subjectId}?group=${grp.id}`, label: grp.title } : { to: `/subject/${subjectId}`, label: s.title }
  const setStu = (v) => setPrefs(p => ({ ...p, students: { ...p.students, [key]: { ...stu, ...v } } }))
  const copy = async () => { const out = [`كتاب أكاديمية نور الدين — ${s.title}`, `الدرس ${idx + 1}: ${l.title}`]; for (const x of secs) { out.push('', x.label); for (const p of x.paragraphs) if (p.trim()) out.push(p) } const ok = await copyText(out.join('\n')); setMsg(ok ? 'ok' : 'err'); setTimeout(() => setMsg(''), 2500) }
  const saveImg = async () => {
    if (!secs.length || imgBusy) return
    setImgBusy(true); setImgMsg('')
    try {
      const r = await saveLessonImage({ subject: s.title, title: l.title, index: idx + 1, sections: secs })
      setImgMsg(r.shared ? 'تم تجهيز الصورة للمشاركة' : r.pages > 1 ? `تم حفظ ${r.pages} صور` : 'تم حفظ الصورة')
    } catch { setImgMsg('تعذّر إنشاء الصورة') }
    setImgBusy(false); setTimeout(() => setImgMsg(''), 3500)
  }
  const crumbs = story
    ? [{ label: 'الرئيسية', to: '/' }, { label: 'القصص الإسلامية', to: '/subject/stories' }, { label: back.label, to: back.to }, { label: l.title }]
    : grp
      ? [{ label: 'الرئيسية', to: '/' }, { label: s.title, to: `/subject/${subjectId}` }, { label: grp.title }, { label: l.title }]
      : [{ label: 'الرئيسية', to: '/' }, { label: s.title, to: `/subject/${subjectId}` }, { label: l.title }]
  // never show the same name twice in a row (e.g. section "الوضوء" > lesson "الوضوء")
  for (let i = crumbs.length - 1; i > 0; i--) if (crumbs[i].label === crumbs[i - 1].label) crumbs.splice(i, 1)
  const scale = (d) => setPrefs(p => ({ ...p, fontScale: Math.min(1.6, Math.max(.85, +(p.fontScale + d).toFixed(2))) }))
  return <Shell>
    <Crumbs items={crumbs} />
    <div className="row between" style={{ marginTop: '.75rem' }}>
      <Back to={back.to}>{back.label}</Back>
      <div className="row" style={{ gap: '.15rem' }}>
        <button className="btn ghost ic" aria-label="تصغير الخط" onClick={() => scale(-.1)}><Minus /></button><span className="xs muted">حجم الخط</span>
        <button className="btn ghost ic" aria-label="تكبير الخط" onClick={() => scale(.1)}><Plus /></button>
        <button className="btn ghost ic" aria-label={fav ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'} onClick={() => toggleFavorite(key)}><Star style={fav ? { fill: 'var(--gold)', color: 'var(--gold)' } : undefined} /></button>
      </div>
    </div>
    <header className="card gold lesson-head">
      <p className="xs muted">{s.title} — الدرس {idx + 1}</p>
      <h1 className="h1 lesson-title">{l.title}</h1>
    </header>
    <nav className="pn pn3 nav-top">{prev ? <Link to={`/lesson/${subjectId}/${prev.id}`} className="btn sec">{story ? 'القصة السابقة' : 'الدرس السابق'}</Link> : <span />}
      <button type="button" className="btn out imgbtn" onClick={saveImg} disabled={imgBusy || !secs.length}><ImageIcon /> {imgBusy ? 'جارٍ التجهيز…' : 'حفظ الدرس كصورة'}</button>
      {next ? <Link to={`/lesson/${subjectId}/${next.id}`} className="btn">{story ? 'القصة التالية' : 'الدرس التالي'}</Link> : <span />}</nav>
    {imgMsg && <p role="status" className="xs" style={{ color: 'var(--primary)', marginTop: '.35rem' }}>{imgMsg}</p>}
    <div className={'stack' + (prefs.readingMode ? ' read' : '')} style={{ marginTop: '1.25rem', fontSize: `${prefs.fontScale}rem` }}>
      {!lz && <p className="sm muted">{lzErr ? 'تعذّر تحميل الدرس. تأكد من الاتصال ثم أعد المحاولة.' : 'جارٍ تحميل الدرس…'}</p>}
      {secs.map(sec => <section key={sec.label} className="sec"><h2><BookOpenCheck />{sec.label}</h2><div className="stack2">{sec.paragraphs.map((p, i) => <p key={i} className={p.includes('﴿') ? 'ayah' : ''}>{p || '—'}</p>)}</div></section>)}
    </div>
    <div className="row lesson-tools">
      <label className="row sm muted"><Switch checked={prefs.readingMode} onChange={v => setPrefs(p => ({ ...p, readingMode: v }))} label="وضع القراءة المريح" /> وضع القراءة المريح</label>
      <button className="btn out sm" onClick={copy}><Copy /> نسخ الدرس</button>
      {msg && <span role="status" className="xs" style={{ color: 'var(--primary)' }}>{msg === 'ok' ? 'تم نسخ الدرس بنجاح' : 'تعذّر نسخ الدرس'}</span>}
    </div>
    <nav className="pn pn3">{prev ? <Link to={`/lesson/${subjectId}/${prev.id}`} className="btn sec">{story ? 'القصة السابقة' : 'الدرس السابق'}</Link> : <span />}
      <button type="button" className="btn out imgbtn" onClick={saveImg} disabled={imgBusy || !secs.length}><ImageIcon /> {imgBusy ? 'جارٍ التجهيز…' : 'حفظ الدرس كصورة'}</button>
      {next ? <Link to={`/lesson/${subjectId}/${next.id}`} className="btn">{story ? 'القصة التالية' : 'الدرس التالي'}</Link> : <span />}</nav>
    <section className="card lesson-meta">
      <div className="row"><span className="badge">{l.level}</span>{STATUSES.map(x => <button key={x} className={'chip' + (x === st ? ' on' : '')} onClick={() => setPrefs(p => ({ ...p, status: { ...p.status, [key]: x } }))}>{x}</button>)}</div>
    </section>
    <section className="card" style={{ marginTop: '1.5rem' }}><h2 className="h2 row"><NotebookPen style={{ width: '1.2rem', color: 'var(--gold)' }} /> ملاحظاتي</h2><p className="xs muted" style={{ marginTop: '.25rem' }}>خاصة بالمعلم ولا تظهر للطالب، وتُحفظ على هذا الجهاز.</p>
      <textarea className="inp" style={{ marginTop: '.75rem' }} rows={5} placeholder="اكتب ملاحظاتك على الدرس…" value={prefs.notes[key] ?? ''} onChange={e => setPrefs(p => ({ ...p, notes: { ...p.notes, [key]: e.target.value } }))} /></section>
    <section className="card" style={{ marginTop: '1rem' }}><h2 className="h2 row"><UserRound style={{ width: '1.2rem', color: 'var(--gold)' }} /> متابعة الطالب</h2>
      <div className="grid2" style={{ marginTop: '1rem' }}>
        <label className="field"><span>اسم الطالب</span><input className="inp" value={stu.studentName} onChange={e => setStu({ studentName: e.target.value })} /></label>
        <div className="field"><span>المستوى</span><div className="row">{LEVELS.map(x => <button key={x} className={'chip' + (stu.level === x ? ' on' : '')} onClick={() => setStu({ level: x })}>{x}</button>)}</div></div>
        <label className="row sm"><Switch checked={stu.taught} onChange={v => setStu({ taught: v })} label="تم شرح الدرس" /> تم شرح الدرس</label>
        <label className="row sm"><Switch checked={stu.needsReview} onChange={v => setStu({ needsReview: v })} label="يحتاج مراجعة" /> يحتاج مراجعة</label>
        <label className="field" style={{ gridColumn: '1/-1' }}><span>درجة الفهم: {stu.understanding} / 5</span><input type="range" min={1} max={5} value={stu.understanding} style={{ accentColor: 'var(--gold)' }} onChange={e => setStu({ understanding: Number(e.target.value) })} /></label>
        <label className="field" style={{ gridColumn: '1/-1' }}><span>ملاحظات المعلم على الطالب</span><textarea className="inp" rows={3} value={stu.notes} onChange={e => setStu({ notes: e.target.value })} /></label>
      </div></section>
  </Shell>
}
