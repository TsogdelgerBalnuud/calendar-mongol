import type { DateInput } from './index.js'

export interface HourOptions {
  style?: 'cycle' | 'branch'
  withUnit?: boolean
  font?: 'onon' | 'standard'
}

export interface HourRow {
  index: number
  cycleIndex: number
  cycle: string
  branch: string
  /** Beijing wall times in YYYY-MM-DDTHH:mm, including start and excluding end. */
  start: string
  end: string
  label: { zh: string; raw: string; display: string; status: 'composed' }
  luck: { zh: '吉' | '凶'; raw: string; display: string; status: 'approved' }
}
interface BeijingDay {
  iso: string
  zone: 'Asia/Shanghai'
  source: 'tyme4ts@1.5.6'
}
export interface HourResult extends BeijingDay {
  rows: HourRow[]
}
export interface CurrentHourResult extends BeijingDay {
  /** The table may already belong to tomorrow while iso is still today. */
  tableIso: string
  row: HourRow
}
export const words: Readonly<Record<'hour' | 'good' | 'bad', string>>
/** Twelve rows starting with the preceding evening's Zi hour. */
export function hours(date?: DateInput, options?: HourOptions): HourResult
/** Pass an instant (Date or Unix milliseconds). */
export function currentHour(instant?: Date | number, options?: HourOptions): CurrentHourResult
