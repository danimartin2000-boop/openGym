// The picture of Muscle evolution for Stories (9:16) or a feed (1:1), drawn on the device like the
// workout card: the muscles that moved most, a bar per month, the change in percent, and the best
// lifts of the range. Nothing is uploaded; ShareCardSheet shows it and hands it to the share sheet.
import { FORMATS, cardPalette, roundRect } from './card-draw.js'
import { makeCanvas, toPng } from './share-image.js'
import { CARD_FONT } from './workout-card.js'
import { trendOf } from './muscle-evolution.js'

const pct = n => (n > 0 ? '+' : '') + n + ' %'

/**
 * `model` is { title, sub, months: [labels], muscles: [{ name, sets: [n] }], records: [{ name, value }] }
 * already in the user's words and units. Resolves to a PNG blob, or null without a canvas.
 */
export async function evolutionCardImage(model, { format = 'story', style = 'dark', acc } = {}) {
  const { width: W, height: H } = FORMATS[format] || FORMATS.story
  const c = makeCanvas(W, H, CARD_FONT)
  if (!c) return null
  const { ctx } = c
  const col = cardPalette(style, acc)
  const story = format === 'story'
  const pad = 72
  ctx.fillStyle = col.bg
  ctx.fillRect(0, 0, W, H)
  // A soft glow of the accent behind the title, the look of a training app's recap.
  const glow = ctx.createRadialGradient(W * 0.8, 0, 0, W * 0.8, 0, W * 0.9)
  glow.addColorStop(0, col.light ? 'rgba(0,0,0,0)' : hexA(col.acc, 0.28))
  glow.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, W, H)

  let y = story ? 190 : 120
  ctx.textAlign = 'left'
  ctx.fillStyle = col.accText
  ctx.font = `700 ${story ? 34 : 28}px ${CARD_FONT}`
  ctx.fillText(String(model.sub || '').toUpperCase(), pad, y)
  y += story ? 92 : 72
  ctx.fillStyle = col.label
  ctx.font = `800 ${story ? 96 : 72}px ${CARD_FONT}`
  ctx.fillText(model.title, pad, y)
  y += story ? 70 : 44

  const muscles = (model.muscles || []).slice(0, story ? 5 : 3)
  const rowH = story ? 220 : 170
  const max = Math.max(1, ...muscles.flatMap(m => m.sets))
  for (const m of muscles) {
    ctx.fillStyle = col.surface
    roundRect(ctx, pad, y, W - pad * 2, rowH - 24, 36)
    ctx.fill()
    const ix = pad + 40
    ctx.fillStyle = col.label
    ctx.font = `700 ${story ? 46 : 40}px ${CARD_FONT}`
    ctx.fillText(m.name, ix, y + 70)
    const tr = trendOf(m.sets)
    if (tr !== null) {
      ctx.textAlign = 'right'
      ctx.fillStyle = tr >= 0 ? col.accText : col.label2
      ctx.font = `800 ${story ? 46 : 40}px ${CARD_FONT}`
      ctx.fillText(pct(tr), W - pad - 40, y + 70)
      ctx.textAlign = 'left'
    }
    // One bar per month, the last one in the accent.
    const n = m.sets.length
    const bw = (W - pad * 2 - 80) / n
    const top = y + 96, bh = rowH - 24 - 96 - 28
    m.sets.forEach((v, i) => {
      const h = Math.max(6, (v / max) * bh)
      ctx.fillStyle = i === n - 1 ? col.acc : col.tile
      roundRect(ctx, ix + i * bw + 6, top + bh - h, bw - 12, h, 10)
      ctx.fill()
    })
    y += rowH
  }

  // The month names under the last card, once.
  if (muscles.length && story) {
    const n = model.months.length
    const bw = (W - pad * 2 - 80) / n
    ctx.fillStyle = col.label2
    ctx.font = `600 26px ${CARD_FONT}`
    ctx.textAlign = 'center'
    model.months.forEach((mo, i) => ctx.fillText(mo, pad + 40 + i * bw + bw / 2, y + 8))
    ctx.textAlign = 'left'
    y += 70
  }

  const records = (model.records || []).slice(0, story ? 3 : 0)
  if (records.length) {
    ctx.fillStyle = col.label2
    ctx.font = `700 30px ${CARD_FONT}`
    ctx.fillText(String(model.recordsTitle || '').toUpperCase(), pad, y + 10)
    y += 40
    for (const r of records) {
      ctx.fillStyle = col.surface
      roundRect(ctx, pad, y, W - pad * 2, 104, 30)
      ctx.fill()
      ctx.fillStyle = col.label
      ctx.font = `600 36px ${CARD_FONT}`
      ctx.fillText(clip(ctx, r.name, W - pad * 2 - 320), pad + 36, y + 66)
      ctx.textAlign = 'right'
      ctx.fillStyle = col.accText
      ctx.font = `800 40px ${CARD_FONT}`
      ctx.fillText(r.value, W - pad - 36, y + 66)
      ctx.textAlign = 'left'
      y += 124
    }
  }

  ctx.fillStyle = col.label
  ctx.font = `900 ${story ? 44 : 36}px ${CARD_FONT}`
  if ('letterSpacing' in ctx) ctx.letterSpacing = '6px'
  ctx.fillText('FÍSICO', pad, H - (story ? 110 : 64))
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px'
  return toPng(c.canvas)
}

function clip(ctx, text, width) {
  let s = String(text || '')
  if (ctx.measureText(s).width <= width) return s
  while (s.length > 1 && ctx.measureText(s + '…').width > width) s = s.slice(0, -1)
  return s + '…'
}

function hexA(color, a) {
  const m = String(color).match(/^#([0-9a-f]{6})$/i)
  if (!m) return `rgba(163,230,53,${a})`
  const n = parseInt(m[1], 16)
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`
}
