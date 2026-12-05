import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react'
import lib from './data/index.json'

export const KEY = 'noor-aldeen-book-v1'
export const LEVELS = ['مبتدئ', 'متوسط', 'متقدم']
export const SECTION_LABELS = lib.sectionLabels
export const STORY_CATS = lib.storyCats
export const PROPHETS = lib.prophets
export const STORIES = lib.stories
export const DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت']
export const lessonKey = (s, l) => `${s}/${l}`
// ---- lesson content: fetched on demand (index carries titles only) ----
const BASE = import.meta.env.BASE_URL
const contentCache = new Map()
const contentListeners = new Set()
const notify = () => contentListeners.forEach(f => f())
export const getSections = (subjectId, lessonId) => contentCache.get(subjectId)?.[lessonId]
export function loadSubjectContent(subjectId) {
  const hit = contentCache.get(subjectId)
  if (hit) return Promise.resolve(hit)
  const meta = lib.subjects.find(s => s.id === subjectId)
  if (!meta || !meta.hasContent) { contentCache.set(subjectId, {}); return Promise.resolve({}) }
  return fetch(`${BASE}lib/${subjectId}.json`).then(r => { if (!r.ok) throw new Error('load') ; return r.json() })
    .then(j => { contentCache.set(subjectId, j); notify(); return j })
}
export const loadAllContent = () => Promise.all(lib.subjects.filter(s => s.hasContent).map(s => loadSubjectContent(s.id).catch(() => null)))
export function useContentTick() {
  const [, set] = useState(0)
  useEffect(() => { const f = () => set(v => v + 1); contentListeners.add(f); return () => { contentListeners.delete(f) } }, [])
}

export const uid = (p) => `${p}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
export const todayStr = () => { const e = new Date(); return `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, '0')}-${String(e.getDate()).padStart(2, '0')}` }
export const dayName = (d) => DAYS[new Date(`${d}T00:00:00`).getDay()] ?? ''

const empty = {
  overrides: { subjectPatch: {}, extraSubjects: [], deletedSubjects: [], lessonPatch: {}, extraLessons: {}, deletedLessons: [], order: {} },
  prefs: { favorites: [], notes: {}, status: {}, students: {}, fontScale: 1, readingMode: false, lastLesson: null },
  planner: { groups: [], plans: [], log: [], smart: [] },
}
function load() {
  try {
    const t = JSON.parse(localStorage.getItem(KEY) || 'null'); if (!t) return empty
    return { overrides: { ...empty.overrides, ...(t.overrides || {}) }, prefs: { ...empty.prefs, ...(t.prefs || {}) }, planner: { ...empty.planner, ...(t.planner || {}) } }
  } catch { return empty }
}
export function blankLesson(id, title) { return { id, title, level: 'مبتدئ', chars: 0, sections: SECTION_LABELS.map(label => ({ label, paragraphs: [''] })) } }

function applyOverrides(o) {
  const base = [...lib.subjects, ...o.extraSubjects].filter(s => !o.deletedSubjects.includes(s.id))
  return base.map(s => {
    const p = o.subjectPatch[s.id] || {}
    let lessons = [...s.lessons, ...(o.extraLessons[s.id] || [])].filter(l => !o.deletedLessons.includes(lessonKey(s.id, l.id)))
      .map(l => ({ ...l, ...(o.lessonPatch[lessonKey(s.id, l.id)] || {}) }))
    const ord = o.order[s.id]
    if (ord) lessons = [...lessons].sort((a, b) => { const x = ord.indexOf(a.id), y = ord.indexOf(b.id); return (x === -1 ? 9999 : x) - (y === -1 ? 9999 : y) })
    return { ...s, ...p, lessons }
  })
}
export function searchBook(subjects, q) {
  const n = q.trim(); if (n.length < 2) return []
  const out = []
  for (const s of subjects) for (const l of s.lessons) {
    const hit = l.title.includes(n) || s.title.includes(n); let snippet
    const secs = l.sections || getSections(s.id, l.id) || []
    if (!hit) for (const sec of secs) { const p = sec.paragraphs.find(x => x.includes(n)); if (p) { const i = Math.max(0, p.indexOf(n) - 40); snippet = `${sec.label}: ${p.slice(i, i + 160)}…`; break } }
    if (hit || snippet) out.push({ subjectId: s.id, subjectTitle: s.title, lessonId: l.id, lessonTitle: l.title, path: `${s.title} > ${l.title}`, snippet })
    if (out.length > 60) return out
  }
  return out
}
const isPlaceholder = (p) => !p.trim() || p.startsWith('قيد الإعداد') || p.startsWith('أن يفهم الطالب موضوع «')
export const realChars = (l) => (l.lazy || !l.sections) ? (l.chars ?? 0) : l.sections.reduce((n, s) => n + s.paragraphs.filter(p => !isPlaceholder(p)).join(' ').length, 0)
export const lessonStatus = (l) => { const c = realChars(l); return c === 0 ? 'عنوان فقط' : c > 2000 ? 'مكتمل' : 'مختصر' }

const Ctx = createContext(null)
export function StoreProvider({ children }) {
  const [st, setSt] = useState(load)
  useEffect(() => {
    const id = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(st)) } catch { } }, 350)
    return () => clearTimeout(id)
  }, [st])
  const setPrefs = useCallback(f => setSt(t => ({ ...t, prefs: f(t.prefs) })), [])
  const setOverrides = useCallback(f => setSt(t => ({ ...t, overrides: f(t.overrides) })), [])
  const setPlanner = useCallback(f => setSt(t => ({ ...t, planner: f(t.planner) })), [])
  const toggleFavorite = useCallback(k => setPrefs(p => ({ ...p, favorites: p.favorites.includes(k) ? p.favorites.filter(x => x !== k) : [...p.favorites, k] })), [setPrefs])
  const replaceAll = useCallback(v => setSt({ overrides: { ...empty.overrides, ...(v.overrides || {}) }, prefs: { ...empty.prefs, ...(v.prefs || {}) }, planner: { ...empty.planner, ...(v.planner || {}) } }), [])
  const subjects = useMemo(() => applyOverrides(st.overrides), [st.overrides])
  const value = useMemo(() => ({ subjects, prefs: st.prefs, planner: st.planner, overrides: st.overrides, setPrefs, setOverrides, setPlanner, toggleFavorite, replaceAll, raw: st }), [subjects, st, setPrefs, setOverrides, setPlanner, toggleFavorite, replaceAll])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
export const useBook = () => useContext(Ctx)

// ---- planner logic (same behaviour as the original app) ----
export const lessonTitleOf = (subjects, s, l) => subjects.find(x => x.id === s)?.lessons.find(x => x.id === l)?.title ?? l
export const subjectTitleOf = (subjects, s) => subjects.find(x => x.id === s)?.title ?? s
export const doneIds = (log, g, s) => [...new Set(log.filter(e => e.groupId === g && e.subjectId === s).map(e => e.lessonId))]
export const lastLogOf = (log, g, s) => [...log].filter(e => e.groupId === g && e.subjectId === s).sort((a, b) => a.at.localeCompare(b.at)).pop()
export function suggestNext(subjects, log, g, s) { const sub = subjects.find(x => x.id === s); if (!sub) return; const d = new Set(doneIds(log, g, s)); return sub.lessons.find(l => !d.has(l.id)) }
export function lateItems(plans) { const t = todayStr(), r = []; for (const p of plans) if (!(p.date > t)) for (const i of p.items) if (!i.done) r.push({ plan: p, item: i }); return r.sort((a, b) => b.plan.date.localeCompare(a.plan.date)) }
export function markDone(pl, planId, s, l) {
  const p = pl.plans.find(x => x.id === planId); if (!p) return pl
  const at = new Date().toISOString(), g = pl.groups.find(x => x.id === p.groupId)
  const dup = pl.log.some(e => e.groupId === p.groupId && e.subjectId === s && e.lessonId === l && e.date === p.date)
  const ent = { id: uid('t'), groupId: p.groupId, groupName: g?.name ?? '', subjectId: s, lessonId: l, date: p.date, students: p.students, notes: p.notes, at }
  return { ...pl, plans: pl.plans.map(x => x.id === planId ? { ...x, items: x.items.map(i => i.subjectId === s && i.lessonId === l ? { ...i, done: true, doneAt: at } : i) } : x), log: dup ? pl.log : [...pl.log, ent] }
}
export function progressOf(subjects, log, g) { return subjects.map(s => ({ id: s.id, title: s.title, done: doneIds(log, g, s.id).length, total: s.lessons.length })) }

export const addDays = (d, n) => { const t = new Date(`${d}T00:00:00`); t.setDate(t.getDate() + n); return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}` }
export const addMonths = (d, n) => { const t = new Date(`${d}T00:00:00`); t.setMonth(t.getMonth() + n); return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}` }
const MAXS = 400
function datesFor(days, from, to) { const r = []; if (!days.length) return r; let i = from, a = 0; while (i <= to && a < 2000 && r.length < MAXS) { if (days.includes(dayName(i))) r.push(i); i = addDays(i, 1); a++ } return r }
export const isLocked = (p, t) => p.date < t || p.manual ? true : p.items.some(i => i.done)
function doneSet(plans, log, g, s) { const r = new Set(); for (const e of log) if (e.groupId === g && e.subjectId === s) r.add(e.lessonId); for (const p of plans) if (p.groupId === g) for (const i of p.items) if (i.subjectId === s) r.add(i.lessonId); return r }
export function generate(sp, subjects, pl, t = todayStr()) {
  const act = sp.subjects.filter(x => !x.paused && subjects.some(s => s.id === x.subjectId)); if (!act.length || !sp.days.length) return []
  const locked = pl.plans.filter(p => p.groupId === sp.groupId && isLocked(p, t)), idx = {}, used = {}
  for (const x of act) { const s = subjects.find(y => y.id === x.subjectId); idx[x.subjectId] = Math.max(0, s.lessons.findIndex(l => l.id === x.startLessonId)); used[x.subjectId] = doneSet(locked, pl.log, sp.groupId, x.subjectId) }
  const from = t > sp.startDate ? t : sp.startDate, to = sp.months > 0 ? addMonths(sp.startDate, sp.months) : addMonths(from, 6)
  const dates = datesFor(sp.days, from, to), taken = new Set(locked.map(p => p.date)), out = []; let ptr = 0
  for (const d of dates) {
    if (taken.has(d)) continue
    let r = null
    for (let a = 0; a < act.length && !r; a++) {
      const x = act[(ptr + a) % act.length], s = subjects.find(y => y.id === x.subjectId); let u = idx[x.subjectId] ?? 0
      while (u < s.lessons.length && used[x.subjectId].has(s.lessons[u].id)) u++
      if (u >= s.lessons.length) { idx[x.subjectId] = u; continue }
      const les = s.lessons[u]; idx[x.subjectId] = u + 1; used[x.subjectId].add(les.id); ptr = (ptr + a + 1) % act.length
      r = { date: d, day: dayName(d), subjectId: x.subjectId, lessonId: les.id, time: sp.time }
    }
    if (!r) break; out.push(r)
  }
  return out
}
export const toPlans = (sp, rows) => rows.map(r => ({ id: uid('p'), groupId: sp.groupId, students: sp.students, day: r.day, date: r.date, items: [{ subjectId: r.subjectId, lessonId: r.lessonId, done: false }], notes: '', time: r.time, teacher: sp.teacher, smartId: sp.id, manual: false }))
export function rebuild(pl, sp, subjects, t = todayStr()) { const keep = pl.plans.filter(p => p.groupId !== sp.groupId || isLocked(p, t)); const rows = generate(sp, subjects, { ...pl, plans: keep }, t); return { ...pl, plans: [...keep, ...toPlans(sp, rows)] } }
export const upcoming = (plans, g, t = todayStr()) => plans.filter(p => p.groupId === g && p.date >= t).sort((a, b) => a.date.localeCompare(b.date))
