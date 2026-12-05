import { Link, NavLink } from 'react-router-dom'
import * as L from 'lucide-react'
import { useEffect } from 'react'

export const Icon = ({ name, ...p }) => { const C = L[name] || L.BookOpen; return <C {...p} /> }
const NAV = [['/', 'الرئيسية', L.BookOpen], ['/search', 'البحث', L.Search], ['/favorites', 'المفضلة', L.Star], ['/today', 'خطة اليوم', L.CalendarCheck], ['/plans', 'الخطط', L.CalendarDays], ['/schedule', 'الخطة الذكية', L.Sparkles], ['/admin', 'لوحة التحكم', L.Settings]]
export const Logo = ({ className, style }) => <img className={className} style={style} src={`${import.meta.env.BASE_URL}logo.png`} alt="شعار أكاديمية نور الدين" />
export function Shell({ children }) {
  useEffect(() => { window.scrollTo(0, 0) }, [])
  return <>
    <header className="top"><div>
      <Link to="/" className="brand"><Logo /><span>كتاب أكاديمية نور الدين</span></Link>
      <nav className="nav">{[...NAV].reverse().map(([to, label, I]) => <NavLink key={to} to={to} end={to === '/'} aria-label={label} title={label}><I strokeWidth={1.7} /></NavLink>)}</nav>
    </div></header>
    <main className="wrap">{children}</main>
    <footer>أكاديمية نور الدين — لتعليم القرآن الكريم والعلوم الشرعية</footer>
  </>
}
export const Crumbs = ({ items }) => <nav className="crumbs" aria-label="مسار التنقل">{items.map((it, i) => <span key={i} className="row" style={{ gap: '.25rem', flexWrap: 'nowrap' }}>{i > 0 && <L.ChevronRight />}{it.to ? <Link to={it.to}>{it.label}</Link> : <span className="cur">{it.label}</span>}</span>)}</nav>
export const Back = ({ to, children }) => <Link to={to} className="back"><L.ArrowRight />{children}</Link>
export const Switch = ({ checked, onChange, label }) => <button type="button" role="switch" aria-checked={checked} aria-label={label} className={'sw' + (checked ? ' on' : '')} onClick={() => onChange(!checked)} />
export async function copyText(t) {
  try { if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(t); return true }
    const e = document.createElement('textarea'); e.value = t; e.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(e); e.select(); const ok = document.execCommand('copy'); e.remove(); return ok } catch { return false }
}
export const NotFound = () => <Shell><div className="center" style={{ padding: '4rem 0' }}><h1 className="h1" style={{ fontSize: '3rem' }}>404</h1><p className="muted" style={{ marginTop: '.5rem' }}>الصفحة غير موجودة.</p><Link to="/" className="btn" style={{ marginTop: '1rem' }}>الرئيسية</Link></div></Shell>
