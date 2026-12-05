import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Sparkles, CalendarDays, CalendarCheck, Plus, X, Check, ArrowUp, ArrowDown, Pause, Play, Trash2 } from 'lucide-react'
import { Shell } from '../ui'
import { useBook, uid, todayStr, dayName, DAYS, markDone, generate, toPlans, rebuild, upcoming, lessonTitleOf, subjectTitleOf } from '../store'

const MONTHS = [{ value: 1, label: 'شهر' }, { value: 3, label: '3 أشهر' }, { value: 6, label: '6 أشهر' }, { value: 12, label: 'سنة' }, { value: 0, label: 'مفتوحة بدون نهاية' }]
const newSmart = (groupId, students) => ({ id: uid('s'), groupId, students, days: [], startDate: todayStr(), time: '17:00', teacher: '', subjects: [], months: 3, createdAt: new Date().toISOString() })

function PlanCard({ plan: p, subjects, groups, onEdit, onDone }) {
  const g = groups.find(x => x.id === p.groupId)
  return <div className="item">
    <span className="sm">
      <b style={{ color: 'var(--primary)' }}>{p.date} · {p.day} {p.time ? `· ${p.time}` : ''}</b>
      {' — '}{p.items.map(i => `${subjectTitleOf(subjects, i.subjectId)}: ${lessonTitleOf(subjects, i.subjectId, i.lessonId)}`).join(' ، ')}
      {p.manual && <span className="xs" style={{ color: 'var(--gold)' }}> (تعديل يدوي)</span>}
      <span className="xs muted"> · الطلاب: {p.students.join('، ') || '—'}{p.teacher ? ` · المعلم: ${p.teacher}` : ''}{g ? '' : ' · مجموعة محذوفة'}</span>
    </span>
    <span className="row">
      {onEdit && <button className="btn ghost sm" onClick={() => onEdit(p)}>تعديل</button>}
      {p.items.every(i => i.done) ? <span className="xs" style={{ color: 'var(--primary)' }}>تم الشرح ✅</span> :
        <button className="btn sec sm" onClick={() => onDone(p)}><Check style={{ width: '1rem' }} /> تم الشرح</button>}
    </span>
  </div>
}

export default function Schedule() {
  const { subjects, planner, setPlanner } = useBook()
  const [groupId, setGroupId] = useState(planner.groups[0]?.id ?? '')
  const [draft, setDraft] = useState(null)
  const [preview, setPreview] = useState(null)
  const [edit, setEdit] = useState(null)
  const [addSubj, setAddSubj] = useState('')
  const t = todayStr()
  const group = planner.groups.find(g => g.id === groupId)
  const saved = planner.smart.find(s => s.groupId === groupId)
  const sp = draft ?? saved ?? (group ? newSmart(group.id, group.students) : null)
  const upd = (f) => setDraft(d => f({ ...(d ?? sp), groupId }))
  const rows = useMemo(() => preview ? generate(preview, subjects, planner, t) : [], [preview, subjects, planner, t])
  const future = useMemo(() => upcoming(planner.plans, groupId, t), [planner.plans, groupId, t])
  const todayPlans = future.filter(p => p.date === t)
  const nextPlan = future.find(p => p.date > t)

  const saveSmart = (spFinal) => setPlanner(pl => ({
    ...pl,
    smart: pl.smart.some(x => x.id === spFinal.id) ? pl.smart.map(x => x.id === spFinal.id ? spFinal : x) : [...pl.smart.filter(x => x.groupId !== spFinal.groupId), spFinal],
  }))

  const accept = () => {
    const final = preview
    setPlanner(pl => rebuild({ ...pl, smart: pl.smart.some(x => x.id === final.id) ? pl.smart.map(x => x.id === final.id ? final : x) : [...pl.smart.filter(x => x.groupId !== final.groupId), final] }, final, subjects, t))
    setDraft(null); setPreview(null)
  }

  const markAll = (p) => setPlanner(pl => { let r = pl; for (const i of p.items) r = markDone(r, p.id, i.subjectId, i.lessonId); return r })

  const applyEdit = (rebuildAfter) => {
    if (!edit || !sp) return
    const students = edit.students.split(/[،,\n]/).map(x => x.trim()).filter(Boolean)
    setPlanner(pl => {
      let r = { ...pl, plans: pl.plans.map(p => p.id === edit.planId ? { ...p, date: edit.date, day: dayName(edit.date), time: edit.time, teacher: edit.teacher, students, manual: true, items: [{ subjectId: edit.subjectId, lessonId: edit.lessonId, done: false }] } : p) }
      if (rebuildAfter) r = rebuild(r, sp, subjects, edit.date > t ? edit.date : t)
      return r
    })
    setEdit(null)
  }

  const editSubject = subjects.find(s => s.id === edit?.subjectId)

  return <Shell>
    <div className="row between"><h1 className="h1 row" style={{ flexWrap: 'nowrap' }}><Sparkles style={{ color: 'var(--gold)' }} /> الخطة التعليمية الذكية</h1>
      <div className="row"><Link to="/plans" className="btn sec sm"><CalendarDays /> الخطط اليدوية</Link><Link to="/today" className="btn sec sm"><CalendarCheck /> خطة اليوم</Link></div></div>

    {planner.groups.length === 0 ? <section className="card sm muted" style={{ marginTop: '1.25rem' }}>
      أضِف مجموعة أولًا من صفحة <Link to="/plans" style={{ color: 'var(--primary)', textDecoration: 'underline' }}>الخطط</Link> ثم عُد لإنشاء خطة ذكية.
    </section> : <>
      <section className="card" style={{ marginTop: '1.25rem' }}>
        <label className="field" style={{ maxWidth: '18rem' }}><span>المجموعة</span>
          <select className="sel-i" value={groupId} onChange={e => { setGroupId(e.target.value); setDraft(null); setPreview(null) }}>
            {planner.groups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}</select></label>
        <p className="xs muted" style={{ marginTop: '.5rem' }}>الطلاب: {group?.students.join(' · ') || '—'}</p>
      </section>

      {sp && <section className="card stack" style={{ marginTop: '1.25rem' }}>
        <h2 className="h2" style={{ fontSize: '1.1rem' }}>إعدادات الخطة</h2>
        <div className="grid3">
          <label className="field"><span>تاريخ البداية</span><input type="date" className="inp" value={sp.startDate} onChange={e => upd(x => ({ ...x, startDate: e.target.value }))} /></label>
          <label className="field"><span>وقت الحصة</span><input type="time" className="inp" value={sp.time} onChange={e => upd(x => ({ ...x, time: e.target.value }))} /></label>
          <label className="field"><span>المعلم</span><input className="inp" value={sp.teacher} placeholder="اسم المعلم" onChange={e => upd(x => ({ ...x, teacher: e.target.value }))} /></label>
          <label className="field"><span>مدة الخطة</span>
            <select className="sel-i" value={sp.months} onChange={e => upd(x => ({ ...x, months: Number(e.target.value) }))}>
              {MONTHS.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}</select></label>
        </div>
        <div>
          <span className="sm muted">أيام الحضور الأسبوعية</span>
          <div className="row" style={{ marginTop: '.5rem' }}>
            {DAYS.map(d => { const on = sp.days.includes(d); return <button key={d} type="button" className={'chip' + (on ? ' sel' : '')} onClick={() => upd(x => ({ ...x, days: on ? x.days.filter(y => y !== d) : [...x.days, d] }))}>{d}</button> })}
          </div>
        </div>
        <div>
          <span className="sm muted">المواد وترتيبها وبداية كل مادة</span>
          <div className="row" style={{ marginTop: '.5rem', flexWrap: 'nowrap' }}>
            <select className="sel-i" value={addSubj} onChange={e => setAddSubj(e.target.value)}>
              <option value="">اختر مادة لإضافتها</option>
              {subjects.filter(s => !sp.subjects.some(x => x.subjectId === s.id)).map(s => <option key={s.id} value={s.id}>{s.title}</option>)}
            </select>
            <button className="btn sec" style={{ flexShrink: 0 }} onClick={() => { if (!addSubj) return; const s = subjects.find(x => x.id === addSubj); upd(x => ({ ...x, subjects: [...x.subjects, { subjectId: addSubj, startLessonId: s?.lessons[0]?.id ?? '', paused: false }] })); setAddSubj('') }}><Plus /> إضافة مادة</button>
          </div>
          <ul className="stack2" style={{ marginTop: '.75rem' }}>
            {sp.subjects.map((x, i) => { const s = subjects.find(y => y.id === x.subjectId); return <li key={x.subjectId} className="item">
              <div className="row between" style={{ width: '100%' }}>
                <span className="sm" style={{ fontWeight: 700, color: 'var(--primary)' }}>{i + 1}. {s?.title ?? x.subjectId}{x.paused && <span className="xs muted"> (موقوفة مؤقتًا)</span>}</span>
                <span className="row">
                  <button className="btn ghost ic sm" aria-label="تحريك للأعلى" onClick={() => upd(v => { const a = [...v.subjects]; if (i > 0) [a[i - 1], a[i]] = [a[i], a[i - 1]]; return { ...v, subjects: a } })}><ArrowUp style={{ width: '1rem' }} /></button>
                  <button className="btn ghost ic sm" aria-label="تحريك للأسفل" onClick={() => upd(v => { const a = [...v.subjects]; if (i < a.length - 1) [a[i], a[i + 1]] = [a[i + 1], a[i]]; return { ...v, subjects: a } })}><ArrowDown style={{ width: '1rem' }} /></button>
                  <button className="btn ghost ic sm" aria-label={x.paused ? 'استئناف المادة' : 'إيقاف المادة مؤقتًا'} onClick={() => upd(v => ({ ...v, subjects: v.subjects.map(y => y.subjectId === x.subjectId ? { ...y, paused: !y.paused } : y) }))}>{x.paused ? <Play style={{ width: '1rem' }} /> : <Pause style={{ width: '1rem' }} />}</button>
                  <button className="btn ghost ic sm" style={{ color: 'var(--destructive)' }} aria-label="حذف المادة من الخطة" onClick={() => upd(v => ({ ...v, subjects: v.subjects.filter(y => y.subjectId !== x.subjectId) }))}><Trash2 style={{ width: '1rem' }} /></button>
                </span>
              </div>
              <label className="field xs" style={{ width: '100%' }}><span>بداية الدروس</span>
                <select className="sel-i" value={x.startLessonId} onChange={e => upd(v => ({ ...v, subjects: v.subjects.map(y => y.subjectId === x.subjectId ? { ...y, startLessonId: e.target.value } : y) }))}>
                  {s?.lessons.map(l => <option key={l.id} value={l.id}>{l.title}</option>)}</select></label>
            </li> })}
            {sp.subjects.length === 0 && <li className="sm muted">أضِف المواد بالترتيب المطلوب.</li>}
          </ul>
        </div>
        <div className="row">
          <button className="btn" disabled={!sp.days.length || !sp.subjects.length} onClick={() => setPreview({ ...sp, students: group?.students ?? sp.students })}><Sparkles /> معاينة الخطة القادمة</button>
          {draft && <button className="btn ghost" onClick={() => setDraft(null)}>تجاهل التعديلات</button>}
        </div>
        <p className="xs muted">الحصص السابقة والمنتهية والمعدّلة يدويًا لا تتأثر بأي إعادة بناء — التعديل يبدأ من أول حصة مستقبلية.</p>
      </section>}

      {preview && <section className="card" style={{ marginTop: '1.25rem' }}>
        <h2 className="h2" style={{ fontSize: '1.1rem' }}>معاينة التغييرات — سيتم إنشاء {rows.length} حصة مستقبلية</h2>
        <div style={{ marginTop: '.75rem', maxHeight: '20rem', overflow: 'auto' }}>
          <table style={{ width: '100%', textAlign: 'right', fontSize: '.85rem', borderCollapse: 'collapse' }}>
            <thead className="muted"><tr><th style={{ padding: '.5rem' }}>التاريخ</th><th style={{ padding: '.5rem' }}>اليوم</th><th style={{ padding: '.5rem' }}>المادة</th><th style={{ padding: '.5rem' }}>الدرس</th><th style={{ padding: '.5rem' }}>الوقت</th></tr></thead>
            <tbody>
              {rows.map(r => <tr key={`${r.date}${r.subjectId}${r.lessonId}`} style={{ borderTop: '1px solid var(--border)' }}>
                <td style={{ padding: '.5rem' }}>{r.date}</td><td style={{ padding: '.5rem' }}>{r.day}</td>
                <td style={{ padding: '.5rem' }}>{subjectTitleOf(subjects, r.subjectId)}</td>
                <td style={{ padding: '.5rem' }}>{lessonTitleOf(subjects, r.subjectId, r.lessonId)}</td>
                <td style={{ padding: '.5rem' }}>{r.time}</td></tr>)}
              {rows.length === 0 && <tr><td colSpan={5} style={{ padding: '.5rem' }} className="muted">لا توجد حصص جديدة لتوليدها.</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="row" style={{ marginTop: '1rem' }}>
          <button className="btn" onClick={accept}>اعتماد التعديل</button>
          <button className="btn ghost" onClick={() => setPreview(null)}>إلغاء</button>
        </div>
      </section>}

      <section className="card stack" style={{ marginTop: '1.25rem' }}>
        <h2 className="h2" style={{ fontSize: '1.1rem' }}>درس اليوم</h2>
        {todayPlans.length === 0 ? <p className="sm muted">لا توجد حصة اليوم لهذه المجموعة.</p> :
          todayPlans.map(p => <PlanCard key={p.id} plan={p} subjects={subjects} groups={planner.groups} onDone={markAll} onEdit={p => setEdit({ planId: p.id, subjectId: p.items[0]?.subjectId ?? '', lessonId: p.items[0]?.lessonId ?? '', date: p.date, time: p.time ?? '', teacher: p.teacher ?? '', students: p.students.join('، ') })} />)}
        <h2 className="h2" style={{ fontSize: '1.1rem' }}>الحصة القادمة</h2>
        {nextPlan ? <PlanCard plan={nextPlan} subjects={subjects} groups={planner.groups} onDone={markAll} onEdit={p => setEdit({ planId: p.id, subjectId: p.items[0]?.subjectId ?? '', lessonId: p.items[0]?.lessonId ?? '', date: p.date, time: p.time ?? '', teacher: p.teacher ?? '', students: p.students.join('، ') })} /> :
          <p className="sm muted">لا توجد حصة قادمة.</p>}
      </section>

      <section className="card" style={{ marginTop: '1.25rem' }}>
        <h2 className="h2" style={{ fontSize: '1.1rem' }}>خطة الأيام القادمة</h2>
        <ul className="stack2" style={{ marginTop: '.75rem' }}>
          {future.map(p => <li key={p.id}><PlanCard plan={p} subjects={subjects} groups={planner.groups} onDone={markAll} onEdit={p => setEdit({ planId: p.id, subjectId: p.items[0]?.subjectId ?? '', lessonId: p.items[0]?.lessonId ?? '', date: p.date, time: p.time ?? '', teacher: p.teacher ?? '', students: p.students.join('، ') })} /></li>)}
          {future.length === 0 && <li className="sm muted">لا توجد حصص قادمة.</li>}
        </ul>
      </section>

      {edit && <section className="card stack" style={{ marginTop: '1.25rem' }}>
        <div className="row between"><h2 className="h2" style={{ fontSize: '1.1rem' }}>تعديل الحصة يدويًا</h2>
          <button className="btn ghost ic" aria-label="إغلاق" onClick={() => setEdit(null)}><X /></button></div>
        <div className="grid2">
          <label className="field"><span>المادة</span>
            <select className="sel-i" value={edit.subjectId} onChange={e => { const s = subjects.find(x => x.id === e.target.value); setEdit({ ...edit, subjectId: e.target.value, lessonId: s?.lessons[0]?.id ?? '' }) }}>
              {subjects.map(s => <option key={s.id} value={s.id}>{s.title}</option>)}</select></label>
          <label className="field"><span>الدرس</span>
            <select className="sel-i" value={edit.lessonId} onChange={e => setEdit({ ...edit, lessonId: e.target.value })}>
              {editSubject?.lessons.map(l => <option key={l.id} value={l.id}>{l.title}</option>)}</select></label>
          <label className="field"><span>التاريخ</span><input type="date" className="inp" value={edit.date} onChange={e => setEdit({ ...edit, date: e.target.value })} /></label>
          <label className="field"><span>الوقت</span><input type="time" className="inp" value={edit.time} onChange={e => setEdit({ ...edit, time: e.target.value })} /></label>
          <label className="field"><span>المعلم</span><input className="inp" value={edit.teacher} placeholder="اسم المعلم" onChange={e => setEdit({ ...edit, teacher: e.target.value })} /></label>
          <label className="field"><span>الطلاب (مفصولون بفاصلة)</span><input className="inp" value={edit.students} onChange={e => setEdit({ ...edit, students: e.target.value })} /></label>
        </div>
        <div className="row">
          <button className="btn" onClick={() => applyEdit(false)}>تعديل هذه الحصة فقط</button>
          <button className="btn sec" onClick={() => applyEdit(true)}>تعديل هذه الحصة وإعادة بناء ما بعدها</button>
        </div>
      </section>}
    </>}
  </Shell>
}
