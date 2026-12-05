import { Link } from 'react-router-dom'
import { Shell, Logo, Icon } from '../ui'
import { useBook } from '../store'
const ORDER = ['aqeedah', 'fiqh', 'hadith', 'seerah', 'stories', 'shamail', 'adab', 'adhkar', 'akhlaq', 'tafsir', 'tajweed']
export default function Home() {
  const { subjects, prefs } = useBook()
  const list = [...ORDER.map(id => subjects.find(s => s.id === id)).filter(Boolean), ...subjects.filter(s => !ORDER.includes(s.id))]
  const last = prefs.lastLesson
  return <Shell>
    <section className="hero"><Logo /><div><h1>كتاب أكاديمية نور الدين</h1><p className="muted">لتعليم القرآن الكريم والعلوم الشرعية</p></div></section>
    <div className="homerow"><h2 className="h2">المواد</h2><span className="xs muted">{list.length} مادة</span></div>
    <div className="tiles">{list.map(s => <Link key={s.id} to={`/subject/${s.id}`} className="tile"><Icon name={s.icon} strokeWidth={1.6} /><b>{s.title}</b><small>{s.lessons.length} درسًا</small></Link>)}</div>
    {last && <Link to={`/lesson/${last.subjectId}/${last.lessonId}`} className="card gold row between resume"><span><span className="xs muted">تابع من حيث توقفت</span><br /><b className="h3">{last.title}</b></span><span className="btn sec sm">متابعة</span></Link>}
  </Shell>
}
