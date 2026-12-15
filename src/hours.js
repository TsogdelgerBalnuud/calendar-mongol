import { SolarDay, SolarTime } from 'tyme4ts'
import { beijingDate, timeZone } from './index.js'
import { checkedIndex, cycleName, forDisplay, words as locale, zh } from './grammar.js'
import { stems, branches } from './cycle-keys.js'
import { words } from './hour-words.js'

export { words }
const source = 'tyme4ts@1.5.6'
const clock = new Intl.DateTimeFormat('en-GB', {
  timeZone, hourCycle: 'h23', numberingSystem: 'latn',
  hour: '2-digit', minute: '2-digit', second: '2-digit'
})

function settings(options) {
  const { style = 'cycle', withUnit = true, font = 'onon' } = options
  if (typeof options !== 'object' || Array.isArray(options) ||
      Object.keys(options).some(k => !['style', 'withUnit', 'font'].includes(k)) ||
      !['cycle', 'branch'].includes(style) || typeof withUnit !== 'boolean' ||
      !['onon', 'standard'].includes(font)) throw new RangeError('Invalid hour options')
  return { style, withUnit, font }
}

const two = n => String(n).padStart(2, '0')
function dateOf(d) {
  return [String(d.getYear()).padStart(4, '0'), two(d.getMonth()), two(d.getDay())].join('-')
}
// Wall time in Asia/Shanghai. Never parse it as a time in the host's zone.
const stamp = t => dateOf(t) + 'T' + two(t.getHour()) + ':' + two(t.getMinute())

function rowFor(hour, { style, withUnit, font }) {
  const pair = hour.getSixtyCycle()
  const cycleIndex = pair.getIndex()
  const branchKey = 'branch.' + branches[pair.getEarthBranch().getIndex()]
  const branch = zh[branchKey]
  const cycle = zh['stem.' + stems[pair.getHeavenStem().getIndex()]] + branch
  const name = style === 'cycle' ? cycleName(cycleIndex) : locale[branchKey]
  const raw = name + (withUnit ? ' ' + words.hour : '')
  const chinese = (style === 'cycle' ? cycle : branch) + (withUnit ? '时' : '')
  const luckIndex = checkedIndex(hour.getTwelveStar().getEcliptic().getLuck().getIndex(), 2)
  const luck = luckIndex === 0 ? words.good : words.bad
  const start = hour.getSolarTime()
  return {
    index: hour.getIndexInDay(), cycleIndex, cycle, branch,
    start: stamp(start), end: stamp(start.next(7200)),
    label: { zh: chinese, raw, display: forDisplay(raw, font), status: 'composed' },
    luck: { zh: '吉凶'[luckIndex], raw: luck, display: forDisplay(luck, font), status: 'approved' }
  }
}

export function hours(date = new Date(), options = {}) {
  const opts = settings(options)
  const iso = typeof date === 'string' ? date : beijingDate(date)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) throw new RangeError('Use YYYY-MM-DD or pass a Date')
  const day = SolarDay.fromYmd(...iso.split('-').map(Number)).getSixtyCycleDay()
  return { iso, zone: timeZone, source, rows: day.getHours().map(h => rowFor(h, opts)) }
}

export function currentHour(instant = new Date(), options = {}) {
  const opts = settings(options)
  const iso = beijingDate(instant)
  const parts = Object.fromEntries(clock.formatToParts(instant).map(p => [p.type, Number(p.value)]))
  const time = SolarTime.fromYmdHms(...iso.split('-').map(Number), parts.hour, parts.minute, parts.second)
  const current = time.getSixtyCycleHour()
  const civil = time.getSolarDay()
  // Tyme starts its twelve-hour table the previous evening. Follow its day
  // pillar for the table, keeping the civil date for the calendar header.
  const today = civil.getSixtyCycleDay()
  const table = current.getDay().getIndex() === today.getSixtyCycle().getIndex()
    ? today : civil.next(1).getSixtyCycleDay()
  const slot = table.getHours()[current.getIndexInDay()]
  return { iso, tableIso: dateOf(table.getSolarDay()), zone: timeZone, source, row: rowFor(slot, opts) }
}
