import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useState } from 'react'
import { Info, ListTree, Copy, ArrowLeft } from 'lucide-react'
import { Shell, Crumbs, Back, Icon, copyText, NotFound } from '../ui'
import { useBook, STORY_CATS, STORIES, lessonKey } from '../store'

export function LessonTiles({ subjectId, lessons }) {
  const { prefs } = useBook()
  return <div className="lgrid">{lessons.map((l, i) => { const st = prefs.status[lessonKey(subjectId, l.id)]; return <Link key={l.id} to={`/lesson/${subjectId}/${l.id}`} className={'ltile' + (st === 'تم الشرح' ? ' taught' : '')}><span className="n">{i + 1}</span><span>{l.title}</span>{st && st !== 'جديد' && <span className="st">{st}</span>}</Link> })}</div>
}
export function StoryLibrary() {
  const { subjects } = useBook(); const ls = subjects.find(s => s.id === 'stories')?.lessons ?? []
  return <div className="grid2" style={{ marginTop: '1.25rem' }}>{STORY_CATS.map(c => <article key={c.id} className="scard">
    {c.id === 'quran' ? <div className="qicon"><Icon name="BookOpen" /></div> : <img src={`${import.meta.env.BASE_URL}${c.id === 'prophets' ? 'stories-prophets' : 'stories-islamic'}.jpg`} alt="" />}
    <div className="b stack2"><h2 className="h2">{c.title}</h2><p className="sm muted">{STORIES.filter(s => s.category === c.id && ls.some(l => l.id === s.id)).length} قصة</p><Link to={`/stories/${c.id}`} className="btn sec">فتح القسم <ArrowLeft /></Link></div>
  </article>)}</div>
}
export default function Subject() {
  const { subjectId } = useParams(); const [sp] = useSearchParams(); const { subjects } = useBook(); const [msg, setMsg] = useState('')
  const s = subjects.find(x => x.id === subjectId); if (!s) return <NotFound />
  const groups = s.groups ?? [], g = sp.get('group') ? groups.find(x => x.id === sp.get('group')) : undefined
  const inG = new Set(groups.flatMap(x => x.lessonIds)), others = s.lessons.filter(l => !inG.has(l.id))
  const gl = g ? g.lessonIds.map(i => s.lessons.find(l => l.id === i)).filter(Boolean) : []
  const copy = async () => { const ok = await copyText([`${s.title} — عدد الدروس: ${s.lessons.length}`, ...s.lessons.map((l, i) => `${i + 1}. ${l.title}`)].join('\n')); setMsg(ok ? 'ok' : 'err'); setTimeout(() => setMsg(''), 2500) }
  return <Shell>
    <Crumbs items={[{ label: 'الرئيسية', to: '/' }, { label: s.title, to: g ? `/subject/${s.id}` : undefined }, ...(g ? [{ label: g.title }] : [])]} />
    <Back to="/">رجوع</Back>
    <header className="row between" style={{ marginTop: '.75rem', flexWrap: 'nowrap' }}>
      <div className="row" style={{ flexWrap: 'nowrap', minWidth: 0 }}><span className="subj-ic"><Icon name={s.icon} /></span><div><h1 className="h1">{s.title}</h1><p className="sm muted">{s.lessons.length} درسًا</p></div></div>
      <div className="row"><button className="btn out sm" onClick={copy}><Copy /> نسخ عناوين الدروس</button>{msg && <span role="status" className={'xs ' + (msg === 'ok' ? '' : 'bad')} style={{ color: msg === 'ok' ? 'var(--primary)' : undefined }}>{msg === 'ok' ? 'تم نسخ عناوين الدروس بنجاح' : 'تعذّر نسخ العناوين'}</span>}</div>
    </header>
    {s.note && <p className="note"><Info />{s.note}</p>}
    {s.id === 'stories' ? <StoryLibrary /> : groups.length && !g ? <>
      <h2 className="h2 row" style={{ marginTop: '1.25rem' }}><ListTree style={{ width: '1.2rem', color: 'var(--gold)' }} /> الأقسام</h2>
      <ul className="glist">{groups.map((x, i) => <li key={x.id}><Link to={`/subject/${s.id}?group=${x.id}`}><span className="n">{i + 1}</span><b>{x.title}</b><span className="xs muted">{x.lessonIds.length} درسًا</span></Link></li>)}</ul>
      {others.length > 0 && <section style={{ marginTop: '1.5rem' }}><h2 className="h2">دروس أخرى</h2><LessonTiles subjectId={s.id} lessons={others} /></section>}
    </> : g ? <>
      <Back to={`/subject/${s.id}`}>كل الأقسام</Back><h2 className="h2" style={{ marginTop: '.5rem' }}>{g.title}</h2><LessonTiles subjectId={s.id} lessons={gl} />
    </> : <LessonTiles subjectId={s.id} lessons={s.lessons} />}
  </Shell>
}
