import type { DateInput } from './index.js'

export type DirectionField = 'wealth' | 'joy' | 'fortune' | 'yang' | 'yin'
export type CompassPoint = '东' | '西' | '南' | '北' | '东南' | '东北' | '西南' | '西北'
export type DirectionForm = CompassPoint | '正东' | '正西' | '正南' | '正北'
export interface DirectionOptions {
  fields?: readonly DirectionField[]
  style?: 'short' | 'exact'
  font?: 'onon' | 'standard'
}
export interface DirectionText<K extends DirectionField | DirectionForm> {
  key: K
  zh: string
  raw: string
  display: string
  status: 'approved'
}
export interface DirectionRow {
  key: DirectionField
  direction: CompassPoint
  label: DirectionText<DirectionField>
  value: DirectionText<DirectionForm>
  approved: true
}
export interface DirectionResult {
  iso: string
  zone: 'Asia/Shanghai'
  source: 'tyme4ts@1.5.6'
  rows: DirectionRow[]
}
export const fields: readonly DirectionField[]
export const words: Readonly<Record<DirectionField | DirectionForm, string>>
export function directions(date?: DateInput, options?: DirectionOptions): DirectionResult
