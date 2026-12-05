import { Link, useParams, useSearchParams } from 'react-router-dom'
import { Search as SearchIcon, Star, ArrowLeft, BookOpen } from 'lucide-react'
import { Shell, Crumbs, Back, NotFound } from '../ui'
import { useEffect, useState } from 'react'
import { useBook, searchBook, lessonKey, STORIES, STORY_CATS, PROPHETS, lessonStatus, realChars, loadAllContent, useContentTick } from '../store'
import { LessonList } from './lists'

export function Search() {
  const [sp, setSp] = useSearchParams(); const q = sp.get('q') ?? ''; const { subjects } = useBook(); useContentTick()
  const [ready, setReady] = useState(false)
  useEffect(() => { let on = true; loadAllContent().then(() => { if (on) setReady(true) }); return () => { on = false } }, [])
  const res = searchBook(subjects, q)
  return <Shell><h1 className="h1">البحث</h1>
    <div style={{ position: 'relative', marginTop: '1rem' }}><SearchIcon style={{ position: 'absolute', insetInlineEnd: '.8rem', top: '50%', transform: 'translateY(-50%)', width: '1rem', color: 'var(--muted-fg)' }} />
      <input autoFocus className="inp big-search" value={q} onChange={e => setSp({ q: e.target.value }, { replace: true })} placeholder="مثال: الإقلاب، الصدق، أذكار الصباح…" /></div>
    {q.trim().length < 2 ? <p className="sm muted" style={{ marginTop: '1.5rem' }}>اكتب حرفين على الأقل لبدء البحث.</p> : res.length === 0 ? <p className="sm muted" style={{ marginTop: '1.5rem' }}>{ready ? 'لا توجد نتائج مطابقة.' : 'جارٍ تحميل فهرس البحث…'}</p> :
      <ul className="stack" style={{ marginTop: '1.25rem' }}>{res.map(r => <li key={r.subjectId + r.lessonId}><Link className="card" style={{ display: 'block', padding: '1rem', borderRadius: '1.1rem' }} to={`/lesson/${r.subjectId}/${r.lessonId}`}><p className="xs muted">{r.path}</p><p className="h3" style={{ marginTop: '.15rem' }}>{r.lessonTitle}</p>{r.snippet && <p className="sm muted" style={{ marginTop: '.25rem', lineHeight: 1.9 }}>{r.snippet}</p>}</Link></li>)}</ul>}
  </Shell>
}
export function Favorites() {
  const { subjects, prefs, toggleFavorite } = useBook()
  const items = subjects.flatMap(s => s.lessons.filter(l => prefs.favorites.includes(lessonKey(s.id, l.id))).map(l => ({ s, l })))
  return <Shell><h1 className="h1">دروسي المفضلة</h1>
    {!items.length ? <p className="sm muted" style={{ marginTop: '1.5rem' }}>لم تُضف دروسًا بعد. اضغط ⭐ داخل أي درس لإضافته هنا.</p> :
      <ul className="stack" style={{ marginTop: '1.25rem' }}>{items.map(({ s, l }) => <li key={s.id + l.id} className="card row" style={{ flexWrap: 'nowrap', padding: '1rem', borderRadius: '1.1rem' }}>
        <Link to={`/lesson/${s.id}/${l.id}`} style={{ flex: 1, minWidth: 0 }}><p className="xs muted">{s.title}</p><p className="h3">{l.title}</p></Link>
        <button className="btn ghost ic" aria-label="إزالة من المفضلة" onClick={() => toggleFavorite(lessonKey(s.id, l.id))}><Star style={{ fill: 'var(--gold)', color: 'var(--gold)' }} /></button></li>)}</ul>}
  </Shell>
}
export function StoryCategory() {
  const { category } = useParams(); const { subjects } = useBook(); const cat = STORY_CATS.find(c => c.id === category); if (!cat) return <NotFound />
  const ls = subjects.find(s => s.id === 'stories')?.lessons ?? [], mine = STORIES.filter(s => s.category === cat.id)
  return <Shell><Crumbs items={[{ label: 'الرئيسية', to: '/' }, { label: 'القصص الإسلامية', to: '/subject/stories' }, { label: cat.title }]} />
    <Back to="/subject/stories">القصص الإسلامية</Back><h1 className="h1" style={{ marginTop: '.5rem' }}>{cat.title}</h1>
    {cat.id === 'prophets' ? <ol className="stack2" style={{ marginTop: '1rem' }}>{PROPHETS.map(([id, name], i) => <li key={id} className="card row between" style={{ padding: '1rem' }}>
      <BookOpen style={{ color: 'var(--gold)', flexShrink: 0 }} />
      <div className="row" style={{ flex: 1 }}><span className="badge" style={{ borderRadius: '50%', width: '2rem', height: '2rem', justifyContent: 'center', alignItems: 'center' }}>{i + 1}</span><div><h2 className="h3">{name}</h2><p className="xs muted">{mine.filter(t => t.prophetId === id && ls.some(l => l.id === t.id)).length} قصة</p></div></div>
      <Link className="btn sec" to={`/prophets/${id}`}>قصص النبي <ArrowLeft /></Link></li>)}</ol>
      : <LessonList subjectId="stories" lessons={ls.filter(l => mine.some(t => t.id === l.id))} />}
  </Shell>
}
export function Prophet() {
  const { prophetId } = useParams(); const { subjects } = useBook(); const p = PROPHETS.find(([id]) => id === prophetId); if (!p) return <NotFound />
  const ls = subjects.find(s => s.id === 'stories')?.lessons.filter(l => STORIES.some(t => t.id === l.id && t.prophetId === prophetId)) ?? []
  return <Shell><Crumbs items={[{ label: 'الرئيسية', to: '/' }, { label: 'القصص الإسلامية', to: '/subject/stories' }, { label: 'قصص الأنبياء', to: '/stories/prophets' }, { label: p[1] }]} />
    <Back to="/stories/prophets">قصص الأنبياء عليهم السلام</Back><h1 className="h1" style={{ marginTop: '.5rem' }}>{p[1]}</h1><LessonList subjectId="stories" lessons={ls} /></Shell>
}
export function Report() {
  const { subjects } = useBook()
  const data = subjects.map(s => { const rows = s.lessons.map(l => ({ title: l.title, level: l.level, status: lessonStatus(l) })); return { subject: s.title, rows, done: rows.filter(r => r.status === 'مكتمل').length, brief: rows.filter(r => r.status === 'مختصر').length, empty: rows.filter(r => r.status === 'عنوان فقط').length } })
  const tot = data.reduce((a, b) => ({ lessons: a.lessons + b.rows.length, done: a.done + b.done, brief: a.brief + b.brief, empty: a.empty + b.empty }), { lessons: 0, done: 0, brief: 0, empty: 0 })
  const cls = { 'مكتمل': 'good', 'مختصر': 'mid', 'عنوان فقط': 'bad' }
  return <Shell><h1 className="h1">تقرير مراجعة المحتوى</h1>
    <p className="sm muted" style={{ marginTop: '.5rem', lineHeight: 2 }}>صفحة داخلية للمراجعة فقط: تعرض كل مادة ودروسها بالترتيب وحالة الشرح. المعيار: «مكتمل» شرح تفصيلي (أكثر من 2000 حرف)، «مختصر» شرح موجود لكنه يحتاج توسعة، «عنوان فقط» لا يوجد شرح (قالب).</p>
    <section className="grid2" style={{ marginTop: '1.25rem', gridTemplateColumns: 'repeat(2,1fr)' }}>{[['إجمالي الدروس', tot.lessons], ['مكتملة', tot.done], ['مختصرة', tot.brief], ['عنوان فقط', tot.empty]].map(([k, v]) => <div key={k} className="card center" style={{ padding: '1rem' }}><div className="h1">{v}</div><div className="xs muted">{k}</div></div>)}</section>
    {data.map(d => <section key={d.subject} style={{ marginTop: '2rem' }}><h2 className="h2">{d.subject}</h2><p className="xs muted">{d.rows.length} درسًا — مكتملة: {d.done} / مختصرة: {d.brief} / عنوان فقط: {d.empty}</p>
      <ol className="stack2" style={{ marginTop: '.75rem' }}>{d.rows.map((r, i) => <li key={i} className="srow"><span className="xs muted" style={{ width: '1.5rem' }}>{i + 1}.</span><b style={{ flex: 1, minWidth: 0 }}>{r.title}</b><span className="xs muted">{r.level}</span><span className={'badge ' + cls[r.status]}>{r.status}</span></li>)}</ol></section>)}
  </Shell>
}
