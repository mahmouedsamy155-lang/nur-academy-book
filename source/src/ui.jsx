import { Link, NavLink } from 'react-router-dom'
import { Search, LayoutGrid, Settings, ChevronRight, ArrowRight, BookOpen, ShieldCheck, Scale, BookMarked, Heart, HeartHandshake, LibraryBig, Moon, Compass, AudioLines, Sparkles } from 'lucide-react'
import { useEffect, useState } from 'react'

const ICONS = { Search, LayoutGrid, Settings, BookOpen, ShieldCheck, Scale, BookMarked, Heart, HeartHandshake, LibraryBig, Moon, Compass, AudioLines, Sparkles }
export const Icon = ({ name, ...p }) => { const C = ICONS[name] || BookOpen; return <C {...p} /> }
export const Logo = ({ className, style }) => <img className={className} style={style} src={`${import.meta.env.BASE_URL}logo.png`} alt="شعار أكاديمية نور الدين" />
function useInitTheme() {
  useEffect(() => {
    let t = 'light'
    try { t = localStorage.getItem('nur-theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') } catch { }
    document.documentElement.dataset.theme = t
  }, [])
}
export function Shell({ children }) {
  useInitTheme()
  useEffect(() => { window.scrollTo(0, 0) }, [])
  return <>
    <header className="top"><div>
      <Link to="/" className="brand"><Logo /><span>كتاب أكاديمية نور الدين</span></Link>
      <nav className="nav" aria-label="التنقل">
        <NavLink to="/search" aria-label="البحث" title="البحث"><Search strokeWidth={1.6} /></NavLink>
        <NavLink to="/more" aria-label="منوعات" title="منوعات"><LayoutGrid strokeWidth={1.6} /></NavLink>
        <NavLink to="/settings" aria-label="الإعدادات" title="الإعدادات"><Settings strokeWidth={1.6} /></NavLink>
      </nav>
    </div></header>
    <main className="wrap">{children}</main>
    <footer>أكاديمية نور الدين — لتعليم القرآن الكريم والعلوم الشرعية</footer>
  </>
}
export const Crumbs = ({ items }) => <nav className="crumbs" aria-label="مسار التنقل">{items.map((it, i) => <span key={i} className="row" style={{ gap: '.25rem', flexWrap: 'nowrap' }}>{i > 0 && <ChevronRight />}{it.to ? <Link to={it.to}>{it.label}</Link> : <span className="cur">{it.label}</span>}</span>)}</nav>
export const Back = ({ to, children }) => <Link to={to} className="back"><ArrowRight />{children}</Link>
export const Switch = ({ checked, onChange, label }) => <button type="button" role="switch" aria-checked={checked} aria-label={label} className={'sw' + (checked ? ' on' : '')} onClick={() => onChange(!checked)} />
export async function copyText(t) {
  try { if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(t); return true }
    const e = document.createElement('textarea'); e.value = t; e.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(e); e.select(); const ok = document.execCommand('copy'); e.remove(); return ok } catch { return false }
}
export const NotFound = () => <Shell><div className="center" style={{ padding: '4rem 0' }}><h1 className="h1" style={{ fontSize: '3rem' }}>404</h1><p className="muted" style={{ marginTop: '.5rem' }}>الصفحة غير موجودة.</p><Link to="/" className="btn" style={{ marginTop: '1rem' }}>الرئيسية</Link></div></Shell>
