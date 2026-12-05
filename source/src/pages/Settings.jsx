import { useRef, useState, useEffect } from 'react'
import { Sun, Moon, Layers, Download, Upload, LogIn, LogOut, Trash2, Share2 } from 'lucide-react'
import { Shell, Crumbs } from '../ui'
import { useBook, KEY } from '../store'
const ACC = 'nur-account'
const cid = () => (window.NUR_CONFIG && window.NUR_CONFIG.googleClientId) || ''
function jwt(t) { try { return JSON.parse(decodeURIComponent(escape(atob(t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))))) } catch { return null } }
export default function Settings() {
  const { raw, replaceAll } = useBook()
  const [theme, setTheme] = useState(document.documentElement.dataset.theme || 'light')
  const [msg, setMsg] = useState('')
  const [acc, setAcc] = useState(() => { try { return JSON.parse(localStorage.getItem(ACC) || 'null') } catch { return null } })
  const file = useRef(), btn = useRef()
  const say = m => { setMsg(m); setTimeout(() => setMsg(''), 3500) }
  const applyTheme = t => { document.documentElement.dataset.theme = t; localStorage.setItem('nur-theme', t); setTheme(t) }
  const data = () => JSON.stringify({ app: 'nur-academy-book', version: 1, exportedAt: new Date().toISOString(), data: raw }, null, 2)
  const exportFile = () => { const b = new Blob([data()], { type: 'application/json' }), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `nur-backup-${new Date().toISOString().slice(0, 10)}.json`; a.click(); say('تم تنزيل النسخة الاحتياطية') }
  const share = async () => { try { const f = new File([data()], 'nur-backup.json', { type: 'application/json' }); if (navigator.canShare?.({ files: [f] })) await navigator.share({ files: [f], title: 'نسخة احتياطية - كتاب نور الدين' }); else if (navigator.share) await navigator.share({ title: 'نسخة احتياطية', text: data() }); else say('المشاركة غير مدعومة في هذا المتصفح، استخدم التنزيل') } catch { } }
  const importFile = e => { const f = e.target.files?.[0]; if (!f) return; const r = new FileReader(); r.onload = () => { try { const j = JSON.parse(r.result); const v = j.data || j; if (!v.prefs && !v.overrides && !v.planner) throw 0; replaceAll(v); say('تم استيراد البيانات بنجاح') } catch { say('ملف غير صالح') } }; r.readAsText(f); e.target.value = '' }
  const reset = () => { if (confirm('سيتم حذف كل بيانات هذا الجهاز (المفضلة والخطط والتعديلات). متابعة؟')) { localStorage.removeItem(KEY); location.reload() } }
  useEffect(() => {
    if (!cid() || acc) return
    const init = () => { if (!window.google?.accounts?.id || !btn.current) return; window.google.accounts.id.initialize({ client_id: cid(), callback: r => { const p = jwt(r.credential); if (p) { const a = { name: p.name, email: p.email, picture: p.picture }; localStorage.setItem(ACC, JSON.stringify(a)); setAcc(a) } } }); window.google.accounts.id.renderButton(btn.current, { theme: 'outline', size: 'large', text: 'signin_with', locale: 'ar' }) }
    if (window.google?.accounts?.id) init(); else { const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = init; document.head.appendChild(s) }
  }, [acc])
  const logout = () => { localStorage.removeItem(ACC); setAcc(null); window.google?.accounts?.id?.disableAutoSelect?.() }
  return <Shell>
    <Crumbs items={[{ label: 'الرئيسية', to: '/' }, { label: 'الإعدادات' }]} />
    <h1 className="h1">الإعدادات</h1>
    <section className="card" style={{ marginTop: '1.25rem' }}>
      <h2 className="h2" style={{ fontSize: '1.1rem' }}>المظهر</h2>
      <div className="row" style={{ marginTop: '.75rem' }}>
        <button className={'btn ' + (theme === 'light' ? '' : 'out')} onClick={() => applyTheme('light')}><Sun /> الوضع العادي</button>
        <button className={'btn ' + (theme === 'dark' ? '' : 'out')} onClick={() => applyTheme('dark')}><Moon /> الوضع الليلي</button>
        <button className={'btn ' + (theme === 'glass' ? '' : 'out')} onClick={() => applyTheme('glass')}><Layers /> الوضع الزجاجي</button>
      </div>
    </section>
    <section className="card" style={{ marginTop: '1rem' }}>
      <h2 className="h2" style={{ fontSize: '1.1rem' }}>الحساب</h2>
      {acc ? <div className="row between" style={{ marginTop: '.75rem' }}><span><b>{acc.name}</b><br /><span className="xs muted">{acc.email}</span></span><button className="btn out" onClick={logout}><LogOut /> تسجيل الخروج</button></div>
        : cid() ? <div style={{ marginTop: '.75rem' }}><div ref={btn} /></div>
          : <div style={{ marginTop: '.75rem' }}><button className="btn" disabled style={{ opacity: .55 }}><LogIn /> تسجيل الدخول بحساب جوجل</button><p className="xs muted" style={{ marginTop: '.5rem' }}>تسجيل الدخول والمزامنة بين الجهاز واللوحي يحتاج ربط حساب جوجل (Client ID) وقاعدة بيانات سحابية مجانية، ولم يتم تفعيله بعد. حتى ذلك الحين انقل بياناتك بين الأجهزة بالنسخة الاحتياطية أدناه.</p></div>}
    </section>
    <section className="card" style={{ marginTop: '1rem' }}>
      <h2 className="h2" style={{ fontSize: '1.1rem' }}>البيانات والنسخ الاحتياطي</h2>
      <p className="xs muted" style={{ marginTop: '.25rem' }}>بيانات هذا الجهاز: المفضلة، حالة الدروس، الخطط، وتعديلات لوحة التحكم.</p>
      <div className="row" style={{ marginTop: '.75rem' }}>
        <button className="btn" onClick={exportFile}><Download /> تنزيل نسخة احتياطية</button>
        <button className="btn sec" onClick={share}><Share2 /> مشاركة</button>
        <button className="btn sec" onClick={() => file.current.click()}><Upload /> استيراد / رفع البيانات</button>
        <button className="btn danger" onClick={reset}><Trash2 /> مسح بيانات الجهاز</button>
        <input ref={file} type="file" accept="application/json,.json" hidden onChange={importFile} />
      </div>
      {msg && <p role="status" className="sm" style={{ marginTop: '.75rem', color: 'var(--primary)' }}>{msg}</p>}
    </section>
  </Shell>
}
