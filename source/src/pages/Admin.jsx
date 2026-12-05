import { useState } from 'react'
import { Plus, Trash2, ArrowUp, ArrowDown, X } from 'lucide-react'
import { Shell, Crumbs } from '../ui'
import { useBook, uid, blankLesson, lessonKey, LEVELS } from '../store'

export default function Admin() {
  const { subjects, overrides, setOverrides } = useBook()
  const [subjId, setSubjId] = useState('')
  const [lessonId, setLessonId] = useState('')
  const [newSubj, setNewSubj] = useState('')
  const [newLesson, setNewLesson] = useState('')
  const [newGroup, setNewGroup] = useState('')
  const subject = subjects.find(s => s.id === subjId)
  const lesson = subject?.lessons.find(l => l.id === lessonId)

  const patchSubject = (id, p) => setOverrides(o => ({ ...o, subjectPatch: { ...o.subjectPatch, [id]: { ...(o.subjectPatch[id] || {}), ...p } } }))
  const patchLesson = (sid, lid, p) => setOverrides(o => { const k = lessonKey(sid, lid); return { ...o, lessonPatch: { ...o.lessonPatch, [k]: { ...(o.lessonPatch[k] || {}), ...p } } } })
  const groups = subject?.groups ?? []
  const setGroups = (gs) => patchSubject(subject.id, { groups: gs })

  const move = (arr, i, d) => { const a = [...arr]; const j = i + d; if (j < 0 || j >= a.length) return a;[a[i], a[j]] = [a[j], a[i]]; return a }
  const moveLesson = (lid, d) => {
    const ids = subject.lessons.map(l => l.id), i = ids.indexOf(lid)
    setOverrides(o => ({ ...o, order: { ...o.order, [subject.id]: move(ids, i, d) } }))
  }

  return <Shell>
    <Crumbs items={[{ label: 'الرئيسية', to: '/' }, { label: 'لوحة التحكم' }]} />
    <h1 className="h1">لوحة التحكم</h1>
    <p className="sm muted" style={{ marginTop: '.5rem' }}>كل التعديلات تُحفظ على هذا الجهاز ويعمل الكتاب بدون إنترنت، ويمكن مزامنتها مستقبلًا.</p>

    <section className="card" style={{ marginTop: '1.25rem' }}>
      <h2 className="h2" style={{ fontSize: '1.1rem' }}>المواد</h2>
      <div className="row" style={{ marginTop: '.75rem' }}>
        {subjects.map(s => <button key={s.id} type="button" className={'chip' + (s.id === subjId ? ' on' : '')} onClick={() => { setSubjId(s.id); setLessonId('') }}>{s.title} ({s.lessons.length})</button>)}
      </div>
      <div className="row" style={{ marginTop: '.75rem', flexWrap: 'nowrap' }}>
        <input className="inp" style={{ maxWidth: '16rem' }} value={newSubj} onChange={e => setNewSubj(e.target.value)} placeholder="اسم مادة جديدة" />
        <button className="btn" style={{ flexShrink: 0 }} onClick={() => { const t = newSubj.trim(); if (!t) return; const id = uid('s'); setOverrides(o => ({ ...o, extraSubjects: [...o.extraSubjects, { id, title: t, icon: 'book', description: 'مادة مضافة من لوحة التحكم.', note: '', groups: [], lessons: [] }] })); setNewSubj(''); setSubjId(id); setLessonId('') }}><Plus /> إضافة مادة</button>
      </div>
    </section>

    {subject && <section className="card" style={{ marginTop: '1.25rem' }}>
      <h2 className="h2" style={{ fontSize: '1.1rem' }}>تعديل مادة: {subject.title}</h2>
      <div className="grid2" style={{ marginTop: '.75rem' }}>
        <label className="field"><span>اسم المادة</span><input className="inp" value={subject.title} onChange={e => patchSubject(subject.id, { title: e.target.value })} /></label>
        <label className="field"><span>الوصف</span><input className="inp" value={subject.description} onChange={e => patchSubject(subject.id, { description: e.target.value })} /></label>
        <label className="field" style={{ gridColumn: '1 / -1' }}><span>تنبيه علمي (اختياري)</span><input className="inp" value={subject.note ?? ''} onChange={e => patchSubject(subject.id, { note: e.target.value })} /></label>
      </div>
      <button className="btn danger" style={{ marginTop: '1rem' }} onClick={() => { setOverrides(o => ({ ...o, deletedSubjects: [...o.deletedSubjects, subject.id] })); setSubjId(''); setLessonId('') }}><Trash2 /> حذف المادة</button>

      <h3 className="h3" style={{ marginTop: '1.5rem' }}>الدروس</h3>
      <div className="row" style={{ marginTop: '.5rem' }}>
        {subject.lessons.map((l, i) => <button key={l.id} type="button" className={'chip' + (l.id === lessonId ? ' on' : '')} onClick={() => setLessonId(l.id)}>{i + 1}. {l.title}</button>)}
      </div>
      <div className="row" style={{ marginTop: '.75rem', flexWrap: 'nowrap' }}>
        <input className="inp" style={{ maxWidth: '16rem' }} value={newLesson} onChange={e => setNewLesson(e.target.value)} placeholder="عنوان درس جديد" />
        <button className="btn" style={{ flexShrink: 0 }} onClick={() => { const t = newLesson.trim(); if (!t) return; const id = `c${Date.now()}`; setOverrides(o => ({ ...o, extraLessons: { ...o.extraLessons, [subject.id]: [...(o.extraLessons[subject.id] ?? []), blankLesson(id, t)] } })); setNewLesson(''); setLessonId(id) }}><Plus /> إضافة درس</button>
      </div>
    </section>}

    {subject && <section className="card" style={{ marginTop: '1.25rem' }}>
      <h2 className="h2" style={{ fontSize: '1.1rem' }}>الأقسام والوحدات</h2>
      <p className="xs muted" style={{ marginTop: '.25rem' }}>الأقسام تظهر أولًا عند فتح المادة، وكل قسم يعرض دروسه فقط. استخدم «إضافة قسم» لإنشاء جزء جديد للتفسير أو وحدة جديدة لأي مادة، ثم أضف إليه الدروس من القائمة.</p>
      <div className="stack" style={{ marginTop: '.75rem' }}>
        {groups.map((g, gi) => <div key={g.id} style={{ border: '1px solid var(--border)', borderRadius: '1rem', padding: '.75rem' }}>
          <div className="row">
            <input className="inp" style={{ maxWidth: '16rem', height: '2.25rem' }} value={g.title} aria-label="اسم القسم" onChange={e => setGroups(groups.map((x, i) => i === gi ? { ...x, title: e.target.value } : x))} />
            <span className="xs muted">{g.lessonIds.length} درسًا</span>
            <span className="row" style={{ marginInlineStart: 'auto' }}>
              <button className="btn sec ic sm" aria-label="تقديم القسم" onClick={() => setGroups(move(groups, gi, -1))}><ArrowUp style={{ width: '1rem' }} /></button>
              <button className="btn sec ic sm" aria-label="تأخير القسم" onClick={() => setGroups(move(groups, gi, 1))}><ArrowDown style={{ width: '1rem' }} /></button>
              <button className="btn danger ic sm" aria-label="حذف القسم" onClick={() => setGroups(groups.filter((_, i) => i !== gi))}><Trash2 style={{ width: '1rem' }} /></button>
            </span>
          </div>
          {g.lessonIds.length ? <div className="row" style={{ marginTop: '.5rem', gap: '.35rem' }}>
            {g.lessonIds.map(lid => { const l = subject.lessons.find(x => x.id === lid); return <span key={lid} className="chip" style={{ cursor: 'default' }}>{l ? l.title : lid}
              <button type="button" aria-label={`إزالة ${l ? l.title : lid} من القسم`} style={{ border: 0, background: 'none', cursor: 'pointer', color: 'var(--muted-fg)', padding: 0 }} onClick={() => setGroups(groups.map((x, i) => i === gi ? { ...x, lessonIds: x.lessonIds.filter(y => y !== lid) } : x))}>×</button></span> })}
          </div> : <p className="xs muted" style={{ marginTop: '.5rem' }}>لا توجد دروس في هذا القسم بعد.</p>}
          <select className="sel-i" style={{ marginTop: '.5rem', maxWidth: '18rem', height: '2.25rem' }} value="" aria-label="إضافة درس إلى القسم" onChange={e => { if (e.target.value) setGroups(groups.map((x, i) => i === gi ? { ...x, lessonIds: [...x.lessonIds, e.target.value] } : x)) }}>
            <option value="">إضافة درس إلى القسم…</option>
            {subject.lessons.filter(l => !g.lessonIds.includes(l.id)).map(l => <option key={l.id} value={l.id}>{l.title}</option>)}
          </select>
        </div>)}
      </div>
      <div className="row" style={{ marginTop: '.75rem', flexWrap: 'nowrap' }}>
        <input className="inp" style={{ maxWidth: '16rem' }} value={newGroup} onChange={e => setNewGroup(e.target.value)} placeholder="اسم قسم جديد" />
        <button className="btn" style={{ flexShrink: 0 }} onClick={() => { const t = newGroup.trim(); if (!t) return; setGroups([...groups, { id: uid('u'), title: t, lessonIds: [] }]); setNewGroup('') }}><Plus /> إضافة قسم</button>
      </div>
    </section>}

    {subject && lesson && <section className="card gold" style={{ marginTop: '1.25rem' }}>
      <div className="row between"><h2 className="h2" style={{ fontSize: '1.1rem' }}>تحرير الدرس: {lesson.title}</h2>
        <div className="row">
          <button className="btn sec ic sm" aria-label="تقديم" onClick={() => moveLesson(lesson.id, -1)}><ArrowUp style={{ width: '1rem' }} /></button>
          <button className="btn sec ic sm" aria-label="تأخير" onClick={() => moveLesson(lesson.id, 1)}><ArrowDown style={{ width: '1rem' }} /></button>
          <button className="btn danger ic sm" aria-label="حذف الدرس" onClick={() => { setOverrides(o => ({ ...o, deletedLessons: [...o.deletedLessons, lessonKey(subject.id, lesson.id)] })); setLessonId('') }}><Trash2 style={{ width: '1rem' }} /></button>
          <button className="btn ghost ic sm" aria-label="إغلاق" onClick={() => setLessonId('')}><X style={{ width: '1rem' }} /></button>
        </div></div>
      <div className="grid2" style={{ marginTop: '.75rem' }}>
        <label className="field"><span>عنوان الدرس</span><input className="inp" value={lesson.title} onChange={e => patchLesson(subject.id, lesson.id, { title: e.target.value })} /></label>
        <label className="field"><span>المستوى</span>
          <select className="sel-i" value={lesson.level} onChange={e => patchLesson(subject.id, lesson.id, { level: e.target.value })}>
            {LEVELS.map(l => <option key={l} value={l}>{l}</option>)}</select></label>
      </div>
      <p className="xs muted" style={{ marginTop: '.5rem' }}>الحفظ تلقائي أثناء الكتابة.</p>
      <div className="stack" style={{ marginTop: '.75rem' }}>
        {lesson.sections.map((sec, si) => <label key={si} className="field">
          <span style={{ fontWeight: 700, color: 'var(--primary)' }}>{sec.label}</span>
          <textarea className="inp" rows={Math.min(8, Math.max(3, sec.paragraphs.join('\n').split('\n').length + 1))} value={sec.paragraphs.join('\n')} placeholder="كل سطر فقرة مستقلة…"
            onChange={e => patchLesson(subject.id, lesson.id, { sections: lesson.sections.map((x, i) => i === si ? { ...x, paragraphs: e.target.value.split('\n') } : x) })} />
        </label>)}
      </div>
    </section>}
  </Shell>
}
