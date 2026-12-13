export type Unit = 'year'|'cycleYear'|'month'|'week'
export type WeekStyle = 'common'|'trad1'|'trad2'
export type Field = 'year'|'month'|'day'
export interface DateParts {
  kind: 'solar'|'lunar'
  yearText: string
  monthText: string
  dayText: string
}
export interface DateLayout {
  fields?: readonly Field[]
  layout?: 'joined'|'columns'
  separator?: string
}
export const words: Readonly<Record<string, string>>
export const zh: Readonly<Record<string, string>>
export function unit(kind: Unit, form?: 'base'|'gen'): string
export function asGenitive(phrase: string, kind: Unit): string
export function cycleName(index: number, use?: 'day'|'year'|'yearGen'): string
export function weekdayName(index: number, style?: WeekStyle, addWeekUnit?: boolean): string
export function monthName(n: number, kind?: 'solar'|'lunar', leap?: boolean): string
export function dateText(parts: DateParts, options?: DateLayout): string
export function withWeek(date: string, week: string, options?: {first?:boolean; separator?:string}): string
export function withLabel(key:'lunar'|'solar'|'term', content:string, mode?:'inline'|'column'|'hidden'): string
/** Use the original text for storage and copying. Onon targets Sonin Sans 0.21. */
export function forDisplay(text:string, profile?:'legacy'|'standard'|'onon'): string
export function checkedIndex(n:number,size:number):number
