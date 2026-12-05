import { useState, useEffect } from 'react'
import library from './data/library.json'
export { library }
const KEY = 'noor-aldeen-book-v2'
const init = { favorites: [], notes: {}, status: {}, fontScale: 1, plans: [], lastLesson: null }
let state = (() => { try { return { ...init, ...JSON.parse(localStorage.getItem(KEY) || '{}') } } catch { return init } })()
const subs = new Set()
export const set = (patch) => { state = { ...state, ...patch }; localStorage.setItem(KEY, JSON.stringify(state)); subs.forEach(f => f(state)) }
export function useStore() { const [s, setS] = useState(state); useEffect(() => { subs.add(setS); return () => subs.delete(setS) }, []); return s }
export const lessonKey = (sid, lid) => sid + '/' + lid
export const allLessons = library.flatMap(s => s.lessons.map(l => ({ ...l, sid: s.id, subject: s.title, key: lessonKey(s.id, l.id) })))
export const norm = (t) => (t || '').replace(/[\u064B-\u065F\u0670]/g, '').replace(/[إأآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
