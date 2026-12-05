import { Link } from 'react-router-dom'
import * as L from 'lucide-react'
import { Shell } from '../ui'
const ITEMS = [['/favorites', 'المفضلة', L.Star], ['/today', 'خطة اليوم', L.CalendarCheck], ['/plans', 'الخطط', L.CalendarDays], ['/schedule', 'الخطة الذكية', L.Sparkles], ['/sources', 'المراجع', L.Library], ['/report', 'تقرير المحتوى', L.ClipboardList], ['/admin', 'لوحة التحكم', L.PenSquare]]
export default function More() {
  return <Shell>
    <h1 className="h1">منوعات</h1>
    <div className="tiles" style={{ marginTop: '1rem' }}>{ITEMS.map(([to, label, I]) => <Link key={to} to={to} className="tile"><I strokeWidth={1.7} /><b>{label}</b></Link>)}</div>
  </Shell>
}
