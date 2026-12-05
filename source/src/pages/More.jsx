import { Link } from 'react-router-dom'
import { Star, CalendarCheck, CalendarDays, Sparkles, Library, ClipboardList, PenSquare } from 'lucide-react'
import { Shell, Crumbs } from '../ui'
const ITEMS = [['/favorites', 'المفضلة', Star], ['/today', 'خطة اليوم', CalendarCheck], ['/plans', 'الخطط', CalendarDays], ['/schedule', 'الخطة الذكية', Sparkles], ['/sources', 'المراجع', Library], ['/report', 'تقرير المحتوى', ClipboardList], ['/admin', 'لوحة التحكم', PenSquare]]
export default function More() {
  return <Shell>
    <Crumbs items={[{ label: 'الرئيسية', to: '/' }, { label: 'منوعات' }]} />
    <h1 className="h1">منوعات</h1>
    <div className="tiles" style={{ marginTop: '1rem' }}>{ITEMS.map(([to, label, I]) => <Link key={to} to={to} className="tile"><I strokeWidth={1.7} /><b>{label}</b></Link>)}</div>
  </Shell>
}
