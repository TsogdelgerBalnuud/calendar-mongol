import { SolarDay } from 'tyme4ts'
import { words, zh, unit, cycleName, weekdayName, monthName, dateText, withWeek, checkedIndex } from './grammar.js'
export { words, zh, unit, asGenitive, cycleName, weekdayName, monthName, dateText, withWeek, withLabel, forDisplay } from './grammar.js'

export const timeZone = 'Asia/Shanghai'
const clock = new Intl.DateTimeFormat('en-GB', { timeZone, calendar:'gregory', numberingSystem:'latn',
  year:'numeric', month:'2-digit', day:'2-digit' })
export function beijingDate(instant = new Date()) {
  if (!(instant instanceof Date) && typeof instant!=='number') throw new TypeError('Pass a Date or Unix milliseconds')
  const p = Object.fromEntries(clock.formatToParts(instant).map(x=>[x.type,x.value]))
  return [p.year.padStart(4,'0'),p.month,p.day].join('-')
}

// Keep the indexes explicit. Text and active locale in tyme4ts may change.
const terms = 'dongzhi xiaohan dahan lichun yushui jingzhe chunfen qingming guyu lixia xiaoman mangzhong xiazhi xiaoshu dashu liqiu chushu bailu qiufen hanlu shuangjiang lidong xiaoxue daxue'.split(' ')
const phases = ['new',null,'first',null,'full',null,'last',null]
const dogs = ['first','middle','last']
function mark(index,key) {
  if (!words[key]) throw new RangeError('Unknown calendar identifier: '+key)
  return { index, key, text:words[key], zh:zh[key] }
}

export function calendarDay(value=new Date(), options={}) {
  const iso=typeof value==='string' ? value : beijingDate(value)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) throw new RangeError('Use YYYY-MM-DD or pass a Date')
  const [y,m,d]=iso.split('-').map(Number)
  return fromSolarDay(SolarDay.fromYmd(y,m,d),options)
}

// Accept the host project's SolarDay directly, without patching Tyme.
export function fromSolarDay(s, {weekday='common',addWeekUnit=false,longMonth=false}={}) {
  const year=s.getYear(), month=s.getMonth(), day=s.getDay()
  const iso=[String(year).padStart(4,'0'),String(month).padStart(2,'0'),String(day).padStart(2,'0')].join('-')
  const index=s.getWeek().getIndex()
  const week={index,text:weekdayName(index,weekday,addWeekUnit)}
  const solar={kind:'solar',year,month,day,yearText:year+' '+unit('year'),
    monthText:longMonth?monthName(month):month+' '+unit('month'), dayText:String(day)}
  solar.text=dateText(solar)
  const ld=s.getLunarDay(), lm=ld.getLunarMonth()
  // Chinese New Year, not the Eight Characters boundary at Start of Spring.
  const yearIndex=lm.getLunarYear().getSixtyCycle().getIndex()
  const dayIndex=ld.getSixtyCycle().getIndex()
  const lunar={kind:'lunar',year:ld.getYear(),month:lm.getMonth(),day:ld.getDay(),isLeap:lm.isLeap(),
    yearIndex,yearText:cycleName(yearIndex,'year'),monthText:monthName(lm.getMonth(),'lunar',lm.isLeap()),
    dayText:words['lunar.day.'+ld.getDay()]}
  if (!lunar.dayText) throw new RangeError('Invalid lunar day from Tyme')
  lunar.text=dateText(lunar)
  const t=s.getTermDay(), p=s.getPhaseDay(), dogDay=s.getDogDay(), nineDay=s.getNineDay()
  let term=null, phase=null, dog=null, nine=null
  if (t.getDayIndex()===0) {
    const i=checkedIndex(t.getSolarTerm().getIndex(),24)
    term=mark(i,'term.'+terms[i])
  }
  if (p.getDayIndex()===0) {
    const i=checkedIndex(p.getPhase().getIndex(),8)
    if (phases[i]) phase=mark(i,'phase.'+phases[i])
  }
  if (dogDay?.getDayIndex()===0) {
    const i=checkedIndex(dogDay.getDog().getIndex(),3)
    dog=mark(i,'dog.'+dogs[i])
  }
  if (nineDay?.getDayIndex()===0) {
    const i=checkedIndex(nineDay.getNine().getIndex(),9)
    nine=mark(i,'nine.'+(i+1))
  }
  return {iso,solar,lunar,week,dayIndex,cycleDay:cycleName(dayIndex),term,phase,dog,nine}
}

// Default standalone calendar: date and weekday, lunar date, today's term.
// No weather, inferred pastoral notices, festivals or automatic publishing.
export function calendarLines(value=new Date(), options={}) {
  const c=calendarDay(value,options)
  const lines=[withWeek(c.solar.text,c.week.text,{first:options.weekFirst}),c.lunar.text]
  if (c.term) lines.push(c.term.text)
  if (options.extras) for (const item of [c.phase,c.dog,c.nine]) if (item) lines.push(item.text)
  return lines
}
