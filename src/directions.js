import { SolarDay } from 'tyme4ts'
import { beijingDate, forDisplay, timeZone } from './index.js'
import { words } from './direction-words.js'

export { words }
const columns = {
  wealth:  ['财方',   stem => stem.getWealthDirection()],
  joy:     ['喜方',   stem => stem.getJoyDirection()],
  fortune: ['福方',   stem => stem.getMascotDirection()],
  yang:    ['阳贵方', stem => stem.getYangDirection()],
  yin:     ['阴贵方', stem => stem.getYinDirection()]
}
export const fields = Object.freeze(Object.keys(columns))

// Tyme 1.5.6 Direction indices are independent of the active display language.
// The centre (4) is outside the eight compass directions used here.
const compass = ['北','西南','东','东南',null,'西北','西','东北','南']

function translated(key, zh, font) {
  const raw = words[key]
  if (!raw) throw new RangeError('Unknown direction word')
  return { key, zh, raw, display: forDisplay(raw, font), status: 'approved' }
}

export function directions(date = new Date(), options = {}) {
  const { fields: selected = fields, style = 'short', font = 'onon' } = options
  if (Object.keys(options).some(k => !['fields','style','font'].includes(k)))
    throw new RangeError('Expected fields, style or font')
  if (!Array.isArray(selected) || new Set(selected).size !== selected.length ||
      Array.from(selected).some(k => !fields.includes(k)))
    throw new RangeError('Choose each direction field at most once')
  if (!['short','exact'].includes(style) || !['onon','standard'].includes(font))
    throw new RangeError('Unknown direction style or font profile')

  const iso = typeof date === 'string' ? date : beijingDate(date)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) throw new RangeError('Use YYYY-MM-DD or pass a Date')
  const day = SolarDay.fromYmd(...iso.split('-').map(Number)).getLunarDay()
  const stem = day.getSixtyCycle().getHeavenStem()
  const rows = selected.map(key => {
    const [name, resolve] = columns[key]
    const direction = compass[resolve(stem).getIndex()]
    if (!direction) throw new RangeError('Unexpected compass direction')
    const form = style === 'exact' && direction.length === 1 ? '正' + direction : direction
    return {
      key, direction,
      label: translated(key, name, font),
      value: translated(form, form, font),
      approved: true
    }
  })
  return { iso, zone: timeZone, source: 'tyme4ts@1.5.6', rows }
}
