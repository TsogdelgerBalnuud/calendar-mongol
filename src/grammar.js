// Date morphology is intentionally limited to the reviewed vocabulary.
// The case table has no dependency on Tyme, system language, or the DOM.
import {words as w} from './words.js'
export {words, zh} from './words.js'

const keys = {
  year:['unit.year','case.year.gen'],
  cycleYear:['case.cycleYear.base','case.cycleYear.gen'],
  month:['unit.month','case.month.gen'],
  week:['label.week','case.week.gen']
}
export function unit(kind, form='base') {
  if (!Object.hasOwn(keys,kind) || !['base','gen'].includes(form)) throw new RangeError('Unknown unit or case')
  return w[keys[kind][form==='gen'?1:0]]
}

// A stem may contain its own separated suffix. Only the final head changes.
export function asGenitive(phrase, kind) {
  const base=unit(kind), gen=unit(kind,'gen')
  if (phrase===gen || phrase.endsWith(' '+gen)) return phrase
  if (phrase===base || phrase.endsWith(' '+base)) return phrase.slice(0,-base.length)+gen
  throw new RangeError('Expected final '+kind+' unit')
}

export function checkedIndex(n, size) {
  if (!Number.isInteger(n) || n<0 || n>=size) throw new RangeError('Index must be 0..'+(size-1))
  return n
}
const stems='jia yi bing ding wu ji geng xin ren gui'.split(' ')
const branches='zi chou yin mao chen si wu wei shen you xu hai'.split(' ')
const days='sun mon tue wed thu fri sat'.split(' ')
export function cycleName(index, use='day') {
  checkedIndex(index,60)
  if (!['day','year','yearGen'].includes(use)) throw new RangeError('Invalid cycle form')
  const stem=w['stem.'+stems[index%10]], branch=w['branch.'+branches[index%12]]
  if (use==='day') return stem+' '+branch
  const year=index%12===8 ? w['zodiac.monkey.year'] : branch+' '+unit('cycleYear')
  return stem+' '+(use==='yearGen' ? asGenitive(year,'cycleYear') : year)
}

export function weekdayName(index, style='common', addWeekUnit=false) {
  const day=days[checkedIndex(index,7)]
  if (style==='common') return w['week.'+day]
  if (!['trad1','trad2'].includes(style)) throw new RangeError('Invalid weekday style')
  return w['week.'+style+'.'+day]+(addWeekUnit?' '+unit('week'):'')
}

export function monthName(n, kind='solar', leap=false) {
  checkedIndex(n-1,12)
  if (typeof n!=='number'||!['solar','lunar'].includes(kind)||leap&&kind!=='lunar') throw new RangeError('Invalid month')
  const name=w[kind+'.month.'+n]
  return leap ? w['format.leapMonth'].replace('{monthName}',name) : name
}

// Compose only the groups requested. Reordering independent columns never
// inflects a label. Connected phrases permit only reviewed dependencies.
export function dateText(parts, {fields=['year','month','day'], layout='joined', separator}={}) {
  const order=['year','month','day']
  if (!Array.isArray(fields)||!fields.length||new Set(fields).size!==fields.length||
      fields.some(f=>!order.includes(f))||!['joined','columns'].includes(layout))
    throw new RangeError('Invalid date layout')
  return fields.map((f,i)=>{
    const value=parts[f+'Text'], next=fields[i+1]
    if (typeof value!=='string'||!value) throw new RangeError('Missing '+f+'Text')
    if (layout==='columns'||!next) return value
    if (f==='year'&&next==='month') return asGenitive(value,parts.kind==='lunar'?'cycleYear':'year')
    if (f==='month'&&next==='day') return asGenitive(value,'month')
    throw new RangeError('Use columns for detached or reordered fields')
  }).join(separator??(layout==='columns'?'\n':' '))
}

export function withWeek(date, week, {first=false, separator}={}) {
  if (!week) return date
  const pair=first?[week,date]:[date,week]
  return separator===undefined
    ? w['format.solarWeek'].replace('{solarDate}',pair[0]).replace('{weekday}',pair[1])
    : pair.join(separator)
}

export function withLabel(key, content, mode='inline') {
  if (!content) return ''
  if (!['lunar','solar','term'].includes(key)||!['inline','column','hidden'].includes(mode)) throw new RangeError('Invalid label')
  if (mode==='hidden') return content
  if (mode==='inline'&&key==='term') return w['format.term'].replace('{term}',content)
  return w['label.'+key]+(mode==='column'?'\n':' ')+content
}

// Render only. Keep the input for copying, storage and comparison.
export function forDisplay(text, profile='legacy') {
  if (profile==='standard') return text
  if (profile!=='legacy' && profile!=='onon') throw new RangeError('Invalid font profile')
  // Only the suffix separator changes. Keep the vowel separator in ᠰᠠᠷ᠎ᠠ.
  const spaced=text.replace(/\u180E(ᠶᠢᠨ|ᠦᠨ|ᠤᠨ|ᠤ|ᠦ|ᠲᠦ)(?![\u180B-\u180F\u1820-\u18AA])/gu,'\u202F$1')
  if (profile==='legacy') return spaced
  // Onon Sonin Sans 0.21 shows a boxed FVS3 in "eight". Its default I
  // already has the requested form. Its final GA also defaults to the
  // feminine form in these two words, whereas FVS2 renders a dotted GA.
  return spaced
    .replace(/(^|[^\u180B-\u18AA])ᠨᠠᠢ\u180D(ᠮᠠᠨ|ᠮᠠᠳᠤᠭᠠᠷ)(?![\u180B-\u18AA])/gu,'$1ᠨᠠᠢ$2')
    .replace(/(^|[^\u180B-\u18AA])(ᠪᠢᠯᠢᠭ|ᠪᠢᠴᠢᠭ)\u180C(?![\u180B-\u18AA])/gu,'$1$2')
}
