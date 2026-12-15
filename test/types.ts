import {calendarDay, fromSolarDay, calendarLines, type CalendarResult} from 'calendar-mongol'
import {SolarDay} from 'tyme4ts'
import {dateText, asGenitive, monthName, forDisplay} from 'calendar-mongol/grammar'
const result: CalendarResult = calendarDay('2027-02-06', {weekday:'trad1',longMonth:true})
const time: string = dateText(result.lunar,{fields:['month','day']})
const year: number = fromSolarDay(SolarDay.fromYmd(2027,2,6)).lunar.year
const lines: string[] = calendarLines(new Date(), {weekFirst:true,extras:true})
const form: string = asGenitive(monthName(2),'month')
const rendered: string = forDisplay(result.lunar.text,'onon')
// @ts-expect-error Invalid spelling must fail
calendarDay('2027-02-06',{weekday:'traditional'})

import {directions, fields, words, type DirectionOptions, type DirectionResult} from 'calendar-mongol/directions'
const options: DirectionOptions = {fields:['yang','wealth'], style:'exact', font:'standard'}
const selected: DirectionResult = directions(result.iso, options)
const label: string = words[fields[0]]
const display: string = selected.rows[0].value.display
directions(new Date(), {font:'onon'})
directions(Date.now(), {style:'short'})
// @ts-expect-error Unknown field
directions(result.iso, {fields:['empty']})
// @ts-expect-error Unsupported font
directions(result.iso, {font:'legacy'})

import {currentHour, hours, words as hourWords, type HourOptions, type HourResult,
  type CurrentHourResult, type HourRow} from 'calendar-mongol/hours'
const hourOptions: HourOptions = {style:'branch', withUnit:false, font:'standard'}
const table: HourResult = hours(result.iso, hourOptions)
const current: CurrentHourResult = currentHour(Date.now(), {style:'cycle', font:'onon'})
const firstHour: HourRow = table.rows[0]
const hourUnit: string = hourWords.hour
const luck: '吉'|'凶' = current.row.luck.zh
const composed: 'composed' = firstHour.label.status
const approved: 'approved' = currentHour(new Date(), hourOptions).row.luck.status
hours(new Date())
hours(Date.now())
currentHour()
// @ts-expect-error A calendar date alone cannot identify the current hour
currentHour(result.iso)
// @ts-expect-error Unknown label form
hours(result.iso, {style:'day'})
// @ts-expect-error The unit switch accepts booleans only
currentHour(Date.now(), {withUnit:'true'})
// @ts-expect-error Unsupported font
hours(result.iso, {font:'legacy'})
