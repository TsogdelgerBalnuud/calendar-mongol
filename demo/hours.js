import { calendarDay, zh, timeZone } from '../src/index.js'
import { hours, currentHour } from '../src/hours.js'
import { branches, stems } from '../src/cycle-keys.js'

const $ = id => document.getElementById(id)
const date = $('date')
const beijingClock = new Intl.DateTimeFormat('en-GB', {timeZone, hourCycle:'h23', hour:'2-digit', minute:'2-digit'})
let onon = false, active = -1, live = false, lastDate = date.value
let table, now, minute
const md = iso => Number(iso.slice(5,7)) + ' 月 ' + Number(iso.slice(8,10)) + ' 日'
const hh = stamp => stamp.slice(11,13)
const dateLabel = iso => iso.slice(0,4) + ' 年 ' + Number(iso.slice(5,7)) + ' 月'
const write = (id, text) => { $(id).textContent = text }
const word = (text, name) => {
  const el = document.createElement('span')
  el.className = name
  el.textContent = text
  if (name.includes('mn')) el.lang = 'mn-Mong-CN'
  return el
}

function slot(row) {
  const b = document.createElement('button')
  b.className = 'slot'
  b.dataset.index = row.index
  b.setAttribute('aria-label', row.label.zh + ' ' + row.start.replace('T',' ') + ' 至 ' +
    row.end.replace('T',' ') + ' ' + row.luck.zh)
  const color = row.luck.zh === '吉' ? 'good' : 'bad'
  const time = document.createElement('time')
  time.textContent = hh(row.start) + '–' + hh(row.end)
  b.append(time, word(row.label.zh,'cn'), word(row.label.display,'mn name'), word('','rule ' + color),
    word(row.luck.display,'mn luck ' + color), word(row.luck.zh,'cn badge ' + color))
  b.onclick = () => {
    active = active === row.index ? -1 : row.index
    detail()
  }
  return b
}

function detail() {
  const index = active === -1 && now ? now.row.index : active
  for (const button of $('grid').children) {
    button.setAttribute('aria-pressed', String(Number(button.dataset.index) === index))
    if (now?.row.index === Number(button.dataset.index)) button.setAttribute('aria-current','time')
  }
  if (index < 0) {
    write('detail', '子时从前一晚 23:00 开始，至当日 01:00 结束。')
    return
  }
  const {start, end, cycle, luck} = table.rows[index]
  const summary = document.createElement('strong')
  const tag = now && index === now.row.index ? '此刻 ' + minute + '　' : ''
  summary.textContent = tag + cycle + '时 · ' + luck.zh
  const duration = md(start) + ' ' + start.slice(11) + ' 至 ' + (start.slice(0,10) !== end.slice(0,10) ? md(end) + ' ' : '') + end.slice(11)
  $('detail').replaceChildren(summary, duration)
}

function render() {
  const font = $('font').value === 'onon' && onon ? 'onon' : 'standard'
  const opts = {font, style:$('style').value, withUnit:$('unit').checked}
  const instant = new Date()
  minute = beijingClock.format(instant)
  now = live ? currentHour(instant, opts) : null
  if (now) date.value = now.iso
  if (!date.value || !date.validity.valid) {
    date.value = lastDate
    write('message','请选择 1901 至 2099 年的有效公历日期。')
    return
  }
  const c = calendarDay(date.value)
  lastDate = c.iso
  table = hours(now ? now.tableIso : c.iso, opts)
  document.body.dataset.font = font
  $('prev').disabled = date.value === date.min
  $('next').disabled = date.value === date.max
  $('now').setAttribute('aria-pressed', String(live))
  $('spare').hidden = true
  write('message', '')
  write('day', String(c.solar.day))
  write('month', dateLabel(c.iso) + ' · 星期' + '日一二三四五六'[c.week.index])
  const lunar = c.lunar
  const pillar = zh['stem.' + stems[c.dayIndex % 10]] + zh['branch.' + branches[c.dayIndex % 12]]
  write('lunar', '农历' + (lunar.isLeap ? '闰' : '') + zh['lunar.month.'+lunar.month] + zh['lunar.day.'+lunar.day] +
    ' · ' + pillar + '日' + (c.term ? ' · ' + c.term.zh : ''))
  write('range', table.iso === c.iso ? '北京时间 · ' + md(table.rows[0].start) + ' 23:00 起'
    : '北京时间 · 已进入 ' + md(table.iso) + '的子时')
  $('grid').classList.toggle('mono', !$('zh').checked)
  $('grid').replaceChildren(...table.rows.map(slot))
  write('profile', font === 'onon' ? 'Onon Sonin Sans' :
    ($('font').value === 'onon' ? '本机未加载 Onon，已用 ' : '') + 'Noto Sans Mongolian 3.002')
  for (const b of document.querySelectorAll('[data-iso]')) {
    b.setAttribute('aria-current', b.dataset.iso === date.value ? 'date' : 'false')
  }
  detail()
  $('copy').disabled = false
}

function choose(iso) {
  active = -1
  live = !iso
  if (iso) date.value = iso
  render()
}

async function init() {
  try {
    const faces = await document.fonts.load('32px Onon','ᠴᠠᠭ')
    onon = faces.some(face => face.status === 'loaded')
  } catch { /* Noto is embedded in this page. */ }
  $('prev').onclick = () => { date.stepDown(); choose(date.value) }
  $('next').onclick = () => { date.stepUp(); choose(date.value) }
  $('now').onclick = () => choose()
  date.onchange = () => choose(date.value || lastDate)
  for (const id of ['style','unit','zh','font']) $(id).onchange = render
  for (const b of document.querySelectorAll('[data-iso]')) b.onclick = () => choose(b.dataset.iso)
  $('copy').onclick = async () => {
    const raw = table.rows.map(row => row.label.raw + ' ' + row.luck.raw).join('\n')
    try {
      await navigator.clipboard.writeText(raw)
      write('message', '已复制十二行蒙古文原文。')
    } catch {
      $('spare').value = raw
      $('spare').hidden = false
      $('spare').select()
      write('message', '请复制下方已选中的十二行原文。')
    }
  }
  render()
  function tick() {
    if (live && !document.hidden && minute !== beijingClock.format(new Date())) render()
    setTimeout(tick, 60000 - Date.now() % 60000 + 25)
  }
  document.addEventListener('visibilitychange', () => { if (live && !document.hidden) render() })
  window.addEventListener('pageshow', () => { if (live) render() })
  tick()
}
init()
