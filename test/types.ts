import {calendarDay, fromSolarDay, calendarLines, type CalendarResult} from 'calendar-mongol'
import {SolarDay} from 'tyme4ts'
import {dateText, asGenitive, monthName} from 'calendar-mongol/grammar'
const result: CalendarResult = calendarDay('2027-02-06', {weekday:'trad1',longMonth:true})
const time: string = dateText(result.lunar,{fields:['month','day']})
const year: number = fromSolarDay(SolarDay.fromYmd(2027,2,6)).lunar.year
const lines: string[] = calendarLines(new Date(), {weekFirst:true,extras:true})
const form: string = asGenitive(monthName(2),'month')
// @ts-expect-error Invalid spelling must fail
calendarDay('2027-02-06',{weekday:'traditional'})
