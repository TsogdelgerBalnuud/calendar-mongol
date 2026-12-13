import type {SolarDay} from 'tyme4ts'
import type {WeekStyle,DateParts} from './grammar.js'
export type {Unit,WeekStyle,Field,DateParts,DateLayout} from './grammar.js'
export {words,zh,unit,asGenitive,cycleName,weekdayName,monthName,dateText,withWeek,withLabel,forDisplay} from './grammar.js'
export const timeZone:'Asia/Shanghai'
export type DateInput = string|number|Date
export interface CalendarOptions {
  weekday?: WeekStyle
  addWeekUnit?: boolean
  longMonth?: boolean
}
export interface LineOptions extends CalendarOptions {
  weekFirst?: boolean
  extras?: boolean
}
export interface CalendarDate extends DateParts {
  year:number
  month:number
  day:number
  text:string
}
export interface CalendarMark { index:number; key:string; text:string; zh:string }
export interface CalendarResult {
  iso:string
  solar:CalendarDate & {kind:'solar'}
  lunar:CalendarDate & {kind:'lunar'; yearIndex:number; isLeap:boolean}
  week:{index:number; text:string}
  dayIndex:number
  cycleDay:string
  term:CalendarMark|null
  phase:CalendarMark|null
  dog:CalendarMark|null
  nine:CalendarMark|null
}
export function beijingDate(instant?:Date|number):string
export function calendarDay(value?:DateInput, options?:CalendarOptions):CalendarResult
export function fromSolarDay(s:SolarDay, options?:CalendarOptions):CalendarResult
export function calendarLines(value?:DateInput, options?:LineOptions):string[]
