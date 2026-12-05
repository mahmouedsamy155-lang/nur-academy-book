import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App.jsx'
import { StoreProvider, loadSubjectContent } from './store.jsx'
import './index.css'
createRoot(document.getElementById('root')).render(<HashRouter><StoreProvider><App /></StoreProvider></HashRouter>)
// warm the offline cache after first paint, without delaying the start
const warm = async () => {
  // load one subject at a time so parsing never blocks a navigation
  const { subjects } = (await import('./data/index.json')).default
  const ids = subjects.filter(s => s.hasContent).map(s => s.id)
  for (const id of ids) { await loadSubjectContent(id).catch(() => { }); await new Promise(r => setTimeout(r, 120)) }
}
if (typeof requestIdleCallback === 'function') requestIdleCallback(warm, { timeout: 15000 })
else setTimeout(warm, 8000)
if ('serviceWorker' in navigator) window.addEventListener('load', () => { const had = !!navigator.serviceWorker.controller; let r=false; navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !r) { r = true; location.reload() } }); navigator.serviceWorker.register(import.meta.env.BASE_URL + 'sw.js', { updateViaCache: 'none' }) })
