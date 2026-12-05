// Render a lesson as a clean shareable PNG (no references, no key-points section).
const W = 1080
const PAD = 64
const CARD_PAD = 56
const MAX_H = 14000
const C = {
  bg: '#FAF6EC', card: '#FFFDF7', primary: '#B4892F', gold: '#D4AF37',
  goldSoft: '#F1E4C2', text: '#2B2822', muted: '#6E6757', border: '#E9DCBC',
}
const EXCLUDE = ['أهم النقاط', 'المراجع', 'المصادر', 'ملاحظات المعلم']

const AR = '"Amiri","Amiri Quran",serif'

async function ensureFonts() {
  try {
    await Promise.all([
      document.fonts.load(`700 46px ${AR}`), document.fonts.load(`400 30px ${AR}`),
      document.fonts.load(`700 32px ${AR}`), document.fonts.load(`400 24px ${AR}`),
    ])
    await document.fonts.ready
  } catch { }
}

function wrap(ctx, text, maxW) {
  const words = String(text || '').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean)
  if (!words.length) return ['']
  const lines = []
  let cur = ''
  for (const w of words) {
    const t = cur ? cur + ' ' + w : w
    if (ctx.measureText(t).width <= maxW) { cur = t; continue }
    if (cur) lines.push(cur)
    if (ctx.measureText(w).width > maxW) {
      let part = ''
      for (const ch of w) {
        if (ctx.measureText(part + ch).width > maxW) { lines.push(part); part = ch } else part += ch
      }
      cur = part
    } else cur = w
  }
  if (cur) lines.push(cur)
  return lines
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

function buildBlocks(sections) {
  const blocks = []
  for (const sec of sections || []) {
    if (!sec || EXCLUDE.includes(sec.label)) continue
    const paras = (sec.paragraphs || []).map(p => (p || '').trim()).filter(Boolean)
    if (!paras.length) continue
    blocks.push({ kind: 'head', text: sec.label })
    for (const p of paras) blocks.push({ kind: 'para', text: p, ayah: p.includes('﴿') })
  }
  return blocks
}

function layout(ctx, blocks, width) {
  const items = []
  for (const b of blocks) {
    if (b.kind === 'head') {
      ctx.font = `700 32px ${AR}`
      const lines = wrap(ctx, b.text, width - 24)
      items.push({ ...b, lines, font: `700 32px ${AR}`, lh: 50, color: C.primary, gapBefore: 34, gapAfter: 6, h: lines.length * 50 + 40 })
    } else {
      const size = b.ayah ? 33 : 30
      ctx.font = `400 ${size}px ${AR}`
      const lh = b.ayah ? 58 : 54
      const lines = wrap(ctx, b.text, width)
      items.push({ ...b, lines, font: `400 ${size}px ${AR}`, lh, color: b.ayah ? C.primary : C.text, gapBefore: 6, gapAfter: 4, h: lines.length * lh + 10 })
    }
  }
  return items
}

function paginate(items, cap) {
  const pages = []
  let cur = [], used = 0
  const flush = () => { if (cur.length) { pages.push(cur); cur = []; used = 0 } }
  for (const it of items) {
    const need = it.gapBefore + it.h + it.gapAfter
    if (it.h <= cap && used + need <= cap) { cur.push(it); used += need; continue }
    if (it.h <= cap) { flush(); cur.push(it); used = need; continue }
    flush()
    let rest = it.lines.slice()
    while (rest.length) {
      const fit = Math.max(1, Math.floor((cap - 30) / it.lh))
      const take = rest.slice(0, fit)
      rest = rest.slice(fit)
      cur.push({ ...it, lines: take, h: take.length * it.lh + 10 })
      used = it.gapBefore + take.length * it.lh + 10
      if (rest.length) flush()
    }
  }
  flush()
  return pages.length ? pages : [[]]
}

function drawPage(items, meta, pageNo, pageCount) {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  canvas.width = W
  const titleLines = wrap(ctx, meta.title, W - PAD * 2)
  const headerH = 320 + Math.max(0, titleLines.length - 1) * 56
  const footerH = 120
  let bodyH = 0
  for (const it of items) bodyH += it.gapBefore + it.h + it.gapAfter
  canvas.height = Math.min(MAX_H, Math.max(760, headerH + bodyH + footerH))

  // background
  ctx.fillStyle = C.bg
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  const g = ctx.createRadialGradient(W * 0.2, -80, 40, W * 0.2, -80, 700)
  g.addColorStop(0, 'rgba(212,175,55,.20)')
  g.addColorStop(1, 'rgba(212,175,55,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, canvas.width, 620)

  // card
  const cardX = 28, cardY = 28, cardW = W - 56, cardH = canvas.height - 56
  ctx.save()
  ctx.shadowColor = 'rgba(150,115,45,.18)'
  ctx.shadowBlur = 26
  ctx.shadowOffsetY = 10
  roundRect(ctx, cardX, cardY, cardW, cardH, 36)
  ctx.fillStyle = C.card
  ctx.fill()
  ctx.restore()
  ctx.lineWidth = 2
  ctx.strokeStyle = C.border
  roundRect(ctx, cardX, cardY, cardW, cardH, 36)
  ctx.stroke()

  ctx.direction = 'rtl'
  ctx.textAlign = 'right'
  ctx.textBaseline = 'alphabetic'
  const right = W - PAD
  const contentW = W - PAD * 2

  // brand
  let y = 28 + CARD_PAD + 34
  ctx.font = `700 26px ${AR}`
  ctx.fillStyle = C.gold
  ctx.fillText('أكاديمية نور الدين', right, y)

  // title
  y += 26
  ctx.font = `700 46px ${AR}`
  ctx.fillStyle = C.primary
  for (const line of titleLines) { y += 56; ctx.fillText(line, right, y) }

  // meta line
  y += 40
  ctx.font = `400 24px ${AR}`
  ctx.fillStyle = C.muted
  ctx.fillText(`${meta.subject} — الدرس ${meta.index}${pageCount > 1 ? ` · صفحة ${pageNo} من ${pageCount}` : ''}`, right, y)

  // divider
  y += 22
  ctx.strokeStyle = C.gold
  ctx.lineWidth = 2
  ctx.beginPath(); ctx.moveTo(right, y); ctx.lineTo(W - PAD - contentW + 120, y); ctx.stroke()
  ctx.beginPath(); ctx.moveTo(W - PAD - 60, y - 5); ctx.lineTo(W - PAD - 45, y); ctx.lineTo(W - PAD - 60, y + 5); ctx.closePath()
  ctx.fillStyle = C.gold; ctx.fill()

  y += 26
  // body
  for (const it of items) {
    y += it.gapBefore
    if (it.kind === 'head') {
      // gold accent bar + heading + dashed rule (same language as the app)
      ctx.fillStyle = C.gold
      roundRect(ctx, right - 5, y - 27, 5, 32, 2.5); ctx.fill()
      ctx.font = it.font
      ctx.fillStyle = it.color
      let hy = y
      for (const line of it.lines) { ctx.fillText(line, right - 22, hy); hy += it.lh }
      y += it.lines.length * it.lh + 8
      ctx.save()
      ctx.strokeStyle = 'rgba(212,175,55,.55)'
      ctx.lineWidth = 2
      ctx.setLineDash([7, 7])
      ctx.beginPath(); ctx.moveTo(right, y); ctx.lineTo(right - contentW, y); ctx.stroke()
      ctx.restore()
      y += 10
    } else {
      ctx.font = it.font
      ctx.fillStyle = it.color
      for (const line of it.lines) { y += it.lh; ctx.fillText(line, right, y) }
      y += 6
    }
    y += it.gapAfter
  }

  // footer
  ctx.font = `400 22px ${AR}`
  ctx.fillStyle = C.muted
  ctx.textAlign = 'center'
  ctx.fillText('أكاديمية نور الدين — لتعليم القرآن الكريم والعلوم الشرعية', W / 2, canvas.height - 56)
  return canvas
}

function toBlob(canvas) {
  return new Promise(res => canvas.toBlob(b => res(b), 'image/png'))
}

function download(blob, name) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url; a.download = name
  document.body.appendChild(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 4000)
}

export async function buildCanvases({ subject, title, index, sections }) {
  await ensureFonts()
  const scratch = document.createElement('canvas').getContext('2d')
  const blocks = buildBlocks(sections)
  if (!blocks.length) throw new Error('empty')
  const items = layout(scratch, blocks, W - PAD * 2)
  const cap = MAX_H - 440
  const pages = paginate(items, cap)
  const meta = { subject, title, index }
  return pages.map((pageItems, i) => drawPage(pageItems, meta, i + 1, pages.length))
}

export async function saveLessonImage(meta0) {
  const files = await buildCanvases(meta0)
  const { subject, title } = meta0
  const safe = (title || 'درس').replace(/[\\/:*?"<>|]/g, '').slice(0, 60)
  const blobs = []
  for (let i = 0; i < files.length; i++) blobs.push(await toBlob(files[i]))
  const shareFiles = blobs.map((b, i) => new File([b], `${safe}${files.length > 1 ? '-' + (i + 1) : ''}.png`, { type: 'image/png' }))
  try {
    if (navigator.canShare && navigator.canShare({ files: shareFiles })) {
      await navigator.share({ files: shareFiles, title: `${subject} — ${title}` })
      return { shared: true, pages: files.length }
    }
  } catch { /* fall through to download */ }
  shareFiles.forEach((f, i) => download(blobs[i], f.name))
  return { shared: false, pages: files.length }
}
