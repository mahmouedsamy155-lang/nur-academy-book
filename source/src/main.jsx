import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App.jsx'
import { StoreProvider } from './store.jsx'
import './index.css'
createRoot(document.getElementById('root')).render(<HashRouter><StoreProvider><App /></StoreProvider></HashRouter>)
if ('serviceWorker' in navigator) window.addEventListener('load', () => { const had = !!navigator.serviceWorker.controller; let r=false; navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !r) { r = true; location.reload() } }); navigator.serviceWorker.register(import.meta.env.BASE_URL + 'sw.js', { updateViaCache: 'none' }) })
