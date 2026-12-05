import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App.jsx'
import { StoreProvider, loadAllContent } from './store.jsx'
import './index.css'
createRoot(document.getElementById('root')).render(<HashRouter><StoreProvider><App /></StoreProvider></HashRouter>)
// warm the offline cache after first paint, without delaying the start
const warm = () => { loadAllContent().catch(() => { }) }
if (typeof requestIdleCallback === 'function') requestIdleCallback(warm, { timeout: 15000 })
else setTimeout(warm, 8000)
if ('serviceWorker' in navigator) window.addEventListener('load', () => { const had = !!navigator.serviceWorker.controller; let r=false; navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !r) { r = true; location.reload() } }); navigator.serviceWorker.register(import.meta.env.BASE_URL + 'sw.js', { updateViaCache: 'none' }) })
