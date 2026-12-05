import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarDays, CalendarCheck, Plus, Copy, Pencil, Trash2, X, Check, Users } from 'lucide-react'
import { Shell } from '../ui'
import { useBook, uid, todayStr, dayName, DAYS, markDone, lateItems, suggestNext, lastLogOf, progressOf, lessonTitleOf, subjectTitleOf } from '../store'

const studentsOf = (t) => t.split(/[،,\n]/).map(x => x.trim()).filter(Boolean)

export function Today() {
  const { subjects, planner, setPlanner } = useBook()
  const t = todayStr()
  const todays = planner.plans.filter(p => p.date === t)
  const late = lateItems(planner.plans)
  const done = (planId, s, l) => setPlanner(pl => markDone(pl, planId, s, l))
  return <Shell>
    <div className="row between"><h1 className="h1">خطة اليوم</h1><Link to="/plans" className="btn sec sm"><CalendarDays /> كل الخطط</Link></div>
    {todays.length === 0 && <div className="card center sm muted" style={{ marginTop: '1.25rem' }}>لا توجد خطط لهذا اليوم. أضِف خطة من صفحة الخطط.</div>}
    <div className="stack" style={{ marginTop: '1.25rem' }}>
      {todays.map(p => { const g = planner.groups.find(x => x.id === p.groupId); return <section key={p.id} className="card stack2">
        <div><h2 className="h3">{g?.name ?? 'مجموعة محذوفة'}</h2><p className="xs muted">الطلاب: {p.students.join(' · ') || '—'}</p></div>
        <ul className="stack2">{p.items.map(i => <li key={`${i.subjectId}/${i.lessonId}`} className="item">
          <Link to={`/lesson/${i.subjectId}/${i.lessonId}`} className="sm" style={{ fontWeight: 600 }}>{subjectTitleOf(subjects, i.subjectId)} — {lessonTitleOf(subjects, i.subjectId, i.lessonId)}</Link>
          {i.done ? <span className="row xs" style={{ color: 'var(--primary)', flexWrap: 'nowrap' }}><Check style={{ width: '1rem' }} /> تم الشرح</span> :
            <button className="btn sec sm" onClick={() => done(p.id, i.subjectId, i.lessonId)}>تم الشرح ✅</button>}
        </li>)}</ul>
        {p.notes && <p className="xs muted">ملاحظات: {p.notes}</p>}
      </section> })}
      {late.length > 0 && <section className="card stack2">
        <h2 className="h3">⚠️ دروس لم يتم شرحها</h2>
        <ul className="stack2">{late.map(({ plan: p, item: i }) => <li key={`${p.id}${i.subjectId}/${i.lessonId}`} className="item">
          <span className="sm"><span className="xs muted">{p.date} · </span>{subjectTitleOf(subjects, i.subjectId)} — {lessonTitleOf(subjects, i.subjectId, i.lessonId)}</span>
          <button className="btn sec sm" onClick={() => done(p.id, i.subjectId, i.lessonId)}>تم الشرح</button>
        </li>)}</ul>
      </section>}
    </div>
  </Shell>
}

const blankPlan = () => ({ groupId: '', students: [], day: dayName(todayStr()), date: todayStr(), items: [], notes: '', time: '', teacher: '', manual: true })

export function Plans() {
  const { subjects, planner, setPlanner } = useBook()
  const [gName, setGName] = useState(''); const [gStudents, setGStudents] = useState('')
  const [form, setForm] = useState(null)
  const [recordId, setRecordId] = useState(null)
  const [weekGroup, setWeekGroup] = useState('')
  const [subj, setSubj] = useState(''); const [les, setLes] = useState('')
  const t = todayStr()
  const record = planner.groups.find(g => g.id === recordId)
  const weekG = planner.groups.find(g => g.id === weekGroup) ?? planner.groups[0]
  const all = useMemo(() => [...planner.plans].sort((a, b) => b.date.localeCompare(a.date)), [planner.plans])
  const late = lateItems(planner.plans)
  const selSubject = subjects.find(s => s.id === subj)
  const formGroup = planner.groups.find(g => g.id === form?.groupId)

  const savePlan = () => {
    if (!form?.groupId || form.items.length === 0) return
    setPlanner(pl => form.id
      ? { ...pl, plans: pl.plans.map(p => p.id === form.id ? { ...form } : p) }
      : { ...pl, plans: [...pl.plans, { ...form, id: uid('p'), manual: true }] })
    setForm(null)
  }

  return <Shell>
    <div className="row between"><h1 className="h1 row" style={{ flexWrap: 'nowrap' }}><CalendarDays style={{ color: 'var(--gold)' }} /> خطط المجموعات والدروس</h1>
      <div className="row"><Link to="/today" className="btn sec sm"><CalendarCheck /> خطة اليوم</Link>
        <button className="btn sm" onClick={() => setForm(form ? null : blankPlan())}><Plus /> إضافة خطة</button></div></div>

    <section className="card" style={{ marginTop: '1.25rem' }}>
      <h2 className="h2 row" style={{ fontSize: '1.1rem', flexWrap: 'nowrap' }}><Users style={{ width: '1.25rem', color: 'var(--gold)' }} /> المجموعات والطلاب</h2>
      <div className="grid3" style={{ marginTop: '.75rem', alignItems: 'end' }}>
        <input className="inp" value={gName} onChange={e => setGName(e.target.value)} placeholder="اسم المجموعة" />
        <input className="inp" value={gStudents} onChange={e => setGStudents(e.target.value)} placeholder="أسماء الطلاب مفصولة بفاصلة: أحمد، محمد، ياسين" />
        <button className="btn sec" onClick={() => { const n = gName.trim(); if (!n) return; setPlanner(pl => ({ ...pl, groups: [...pl.groups, { id: uid('g'), name: n, students: studentsOf(gStudents) }] })); setGName(''); setGStudents('') }}>إضافة مجموعة</button>
      </div>
      <ul className="stack2" style={{ marginTop: '.75rem' }}>
        {planner.groups.map(g => <li key={g.id} className="item">
          <span className="sm"><b style={{ color: 'var(--primary)' }}>{g.name}</b> <span className="muted"> — {g.students.length ? g.students.join(' · ') : 'لا يوجد طلاب'}</span></span>
          <span className="row">
            <button className="btn ghost sm" onClick={() => setRecordId(g.id)}>عرض السجل</button>
            <button className="btn ghost sm" style={{ color: 'var(--destructive)' }} aria-label="حذف المجموعة" onClick={() => setPlanner(pl => ({ ...pl, groups: pl.groups.filter(x => x.id !== g.id) }))}><Trash2 style={{ width: '1rem' }} /></button>
          </span>
        </li>)}
        {planner.groups.length === 0 && <li className="sm muted">أضف مجموعة أولًا ثم أنشئ خططها.</li>}
      </ul>
    </section>

    {form && <section className="card" style={{ marginTop: '1.25rem' }}>
      <div className="row between"><h2 className="h2" style={{ fontSize: '1.1rem' }}>{form.id ? 'تعديل الخطة' : 'خطة جديدة'}</h2>
        <button className="btn ghost ic" aria-label="إغلاق" onClick={() => setForm(null)}><X /></button></div>
      <div className="grid3" style={{ marginTop: '.75rem' }}>
        <label className="field"><span>المجموعة</span>
          <select className="sel-i" value={form.groupId} onChange={e => { const g = planner.groups.find(x => x.id === e.target.value); setForm({ ...form, groupId: e.target.value, students: g?.students ?? [] }) }}>
            <option value="">اختر المجموعة</option>{planner.groups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}</select></label>
        <label className="field"><span>التاريخ</span><input type="date" className="inp" value={form.date} onChange={e => setForm({ ...form, date: e.target.value, day: dayName(e.target.value) })} /></label>
        <label className="field"><span>اليوم</span>
          <select className="sel-i" value={form.day} onChange={e => setForm({ ...form, day: e.target.value })}>{DAYS.map(d => <option key={d} value={d}>{d}</option>)}</select></label>
      </div>
      {formGroup && <div style={{ marginTop: '1rem' }}>
        <div className="row between"><span className="sm muted">الطلاب</span>
          <button className="btn ghost sm" onClick={() => setForm({ ...form, students: form.students.length === formGroup.students.length ? [] : [...formGroup.students] })}>{form.students.length === formGroup.students.length ? 'إلغاء تحديد الكل' : 'اختيار جميع الطلاب'}</button></div>
        <div className="row" style={{ marginTop: '.5rem' }}>
          {formGroup.students.map(s => { const on = form.students.includes(s); return <button key={s} type="button" className={'chip' + (on ? ' sel' : '')} onClick={() => setForm({ ...form, students: on ? form.students.filter(x => x !== s) : [...form.students, s] })}>{s}</button> })}
          {formGroup.students.length === 0 && <span className="sm muted">لا يوجد طلاب في هذه المجموعة.</span>}
        </div>
      </div>}
      <div style={{ marginTop: '1rem' }}>
        <span className="sm muted">المواد والدروس (من الكتاب)</span>
        <div className="grid3" style={{ marginTop: '.5rem', alignItems: 'end' }}>
          <select className="sel-i" value={subj} onChange={e => { setSubj(e.target.value); setLes('') }}>
            <option value="">اختر المادة</option>{subjects.map(s => <option key={s.id} value={s.id}>{s.title}</option>)}</select>
          <select className="sel-i" value={les} disabled={!selSubject} onChange={e => setLes(e.target.value)}>
            <option value="">اختر الدرس</option>{selSubject?.lessons.map(l => <option key={l.id} value={l.id}>{l.title}</option>)}</select>
          <button className="btn sec" onClick={() => { if (!subj || !les || form.items.some(i => i.subjectId === subj && i.lessonId === les)) return; setForm({ ...form, items: [...form.items, { subjectId: subj, lessonId: les, done: false }] }); setLes('') }}>إضافة درس</button>
        </div>
        {form.groupId && subj && <p className="xs muted" style={{ marginTop: '.5rem' }}>الدرس المقترح (اختياري): {suggestNext(subjects, planner.log, form.groupId, subj)?.title ?? 'لا يوجد'}</p>}
        <ul className="stack2" style={{ marginTop: '.75rem' }}>{form.items.map(i => <li key={`${i.subjectId}/${i.lessonId}`} className="item sm">
          <span><b style={{ color: 'var(--primary)' }}>{subjectTitleOf(subjects, i.subjectId)}</b> ← {lessonTitleOf(subjects, i.subjectId, i.lessonId)}</span>
          <button className="btn ghost ic" style={{ color: 'var(--destructive)' }} aria-label="حذف الدرس من الخطة" onClick={() => setForm({ ...form, items: form.items.filter(x => !(x.subjectId === i.subjectId && x.lessonId === i.lessonId)) })}><X style={{ width: '1rem' }} /></button>
        </li>)}</ul>
      </div>
      <label className="field" style={{ marginTop: '1rem' }}><span>ملاحظات</span>
        <textarea className="inp" rows={2} value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} /></label>
      <button className="btn" style={{ marginTop: '1rem' }} disabled={!form.groupId || form.items.length === 0} onClick={savePlan}>حفظ الخطة</button>
    </section>}

    {record && <section className="card" style={{ marginTop: '1.25rem' }}>
      <div className="row between"><h2 className="h2" style={{ fontSize: '1.1rem' }}>سجل دروس {record.name}</h2>
        <button className="btn ghost ic" aria-label="إغلاق" onClick={() => setRecordId(null)}><X /></button></div>
      <p className="xs muted" style={{ marginTop: '.25rem' }}>متابعة تقدم {record.name} — الطلاب: {record.students.join(' · ') || '—'}</p>
      <ul className="stack2" style={{ marginTop: '.75rem' }}>
        {progressOf(subjects, planner.log, record.id).map(p => <li key={p.id} className="item sm">
          <span><b style={{ color: 'var(--primary)' }}>{p.title}</b> <span className="muted">— {p.done} من {p.total}</span></span>
          <span className="xs muted">آخر درس: {lastLogOf(planner.log, record.id, p.id) ? lessonTitleOf(subjects, p.id, lastLogOf(planner.log, record.id, p.id).lessonId) : '—'} — المقترح: {suggestNext(subjects, planner.log, record.id, p.id)?.title ?? 'اكتملت المادة'}</span>
        </li>)}
      </ul>
      <h3 className="h3 sm" style={{ marginTop: '1rem' }}>الخطط المسجلة</h3>
      <ul className="stack2" style={{ marginTop: '.5rem' }}>
        {planner.plans.filter(p => p.groupId === record.id).sort((a, b) => b.date.localeCompare(a.date)).map(p => <li key={p.id} className="sm muted">{p.date} · {p.day}: {p.items.map(i => `${subjectTitleOf(subjects, i.subjectId)} ← ${lessonTitleOf(subjects, i.subjectId, i.lessonId)}${i.done ? ' ✅' : ''}`).join(' ، ')}</li>)}
        {planner.plans.filter(p => p.groupId === record.id).length === 0 && <li className="sm muted">لا خطة</li>}
      </ul>
    </section>}

    {planner.groups.length > 0 && weekG && <section className="card" style={{ marginTop: '1.25rem' }}>
      <div className="row between"><h2 className="h2" style={{ fontSize: '1.1rem' }}>الخطة الأسبوعية</h2>
        <select className="sel-i" style={{ maxWidth: '14rem' }} value={weekG.id} onChange={e => setWeekGroup(e.target.value)}>{planner.groups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}</select></div>
      <div className="grid2" style={{ marginTop: '.75rem' }}>
        {DAYS.map(d => { const ps = planner.plans.filter(p => p.groupId === weekG.id && p.day === d); return <div key={d} style={{ border: '1px solid var(--border)', borderRadius: '1rem', padding: '.75rem' }}>
          <div className="row between"><span className="h3 sm">{d}</span>
            <button className="btn ghost ic sm" aria-label="إضافة خطة" onClick={() => setForm({ ...blankPlan(), groupId: weekG.id, students: weekG.students, day: d })}><Plus style={{ width: '1rem' }} /></button></div>
          <ul className="stack2" style={{ marginTop: '.25rem' }}>
            {ps.flatMap(p => p.items.map(i => <li key={`${p.id}${i.subjectId}${i.lessonId}`} className="xs muted">{subjectTitleOf(subjects, i.subjectId)} ← {lessonTitleOf(subjects, i.subjectId, i.lessonId)}{i.done ? ' ✅' : ''}</li>))}
            {ps.length === 0 && <li className="xs muted">لا خطة</li>}
          </ul>
        </div> })}
      </div>
    </section>}

    <section style={{ marginTop: '1.25rem' }} className="stack">
      <h2 className="h2" style={{ fontSize: '1.1rem' }}>جميع الخطط</h2>
      {all.length === 0 && <p className="sm muted">لا توجد خطط بعد.</p>}
      {all.map(p => { const g = planner.groups.find(x => x.id === p.groupId); return <article key={p.id} className="card">
        <div className="row between">
          <div><h3 className="h3 sm">{p.day} — {p.date} — {g?.name ?? 'مجموعة محذوفة'}</h3>
            <p className="xs muted">الطلاب: {p.students.join(' · ') || '—'}</p></div>
          <div className="row">
            <button className="btn ghost sm" onClick={() => { const { id, ...rest } = p; setForm({ ...rest, items: p.items.map(i => ({ ...i, done: false, doneAt: null })) }) }}><Copy style={{ width: '1rem' }} /> نسخ</button>
            <button className="btn ghost sm" onClick={() => setForm({ ...p })}><Pencil style={{ width: '1rem' }} /> تعديل</button>
            <button className="btn ghost sm" style={{ color: 'var(--destructive)' }} aria-label="حذف الخطة" onClick={() => setPlanner(pl => ({ ...pl, plans: pl.plans.filter(x => x.id !== p.id) }))}><Trash2 style={{ width: '1rem' }} /></button>
          </div>
        </div>
        <ul className="stack2" style={{ marginTop: '.75rem' }}>{p.items.map(i => <li key={`${i.subjectId}/${i.lessonId}`} className="item sm">
          <Link to={`/lesson/${i.subjectId}/${i.lessonId}`} style={{ fontWeight: 600, color: 'var(--primary)' }}>{subjectTitleOf(subjects, i.subjectId)} ← {lessonTitleOf(subjects, i.subjectId, i.lessonId)}</Link>
          {i.done ? <span className="xs" style={{ color: 'var(--primary)' }}>تم الشرح ✅</span> :
            <button className="btn sec sm" onClick={() => setPlanner(pl => markDone(pl, p.id, i.subjectId, i.lessonId))}><Check style={{ width: '1rem' }} /> تم الشرح</button>}
        </li>)}</ul>
        {p.notes && <p className="xs muted" style={{ marginTop: '.5rem' }}>ملاحظات: {p.notes}</p>}
      </article> })}
    </section>

    <section className="card" style={{ marginTop: '1.25rem' }}>
      <h2 className="h2" style={{ fontSize: '1.1rem' }}>⚠️ دروس لم يتم شرحها</h2>
      {late.length === 0 ? <p className="sm muted" style={{ marginTop: '.5rem' }}>لا يوجد دروس متأخرة.</p> :
        <ul className="stack2" style={{ marginTop: '.75rem' }}>{late.map(({ plan: p, item: i }) => <li key={`${p.id}${i.subjectId}/${i.lessonId}`} className="item sm">
          <span><span className="xs muted">{p.date} · </span>{subjectTitleOf(subjects, i.subjectId)} ← {lessonTitleOf(subjects, i.subjectId, i.lessonId)}</span>
          <button className="btn sec sm" onClick={() => setPlanner(pl => markDone(pl, p.id, i.subjectId, i.lessonId))}>تم الشرح</button>
        </li>)}</ul>}
    </section>
  </Shell>
}
