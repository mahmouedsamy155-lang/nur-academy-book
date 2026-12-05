import { Link } from 'react-router-dom'
export function LessonList({ subjectId, lessons }) {
  return <ol className="glist">{lessons.map((l, i) => <li key={l.id}><Link to={`/lesson/${subjectId}/${l.id}`}><span className="n">{i + 1}</span><b>{l.title}</b></Link></li>)}</ol>
}
