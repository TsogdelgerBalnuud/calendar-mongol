import {test} from 'node:test'
import assert from 'node:assert/strict'
import {calendarDay} from 'calendar-mongol'
import {directions, fields, words} from 'calendar-mongol/directions'

const iso = '2027-02-06'

test('每日方位只含五栏和十二个方向词', () => {
  const day = directions(iso)
  assert.equal(day.source, 'tyme4ts@1.5.6')
  assert.equal(day.zone, 'Asia/Shanghai')
  assert.deepEqual(fields, ['wealth','joy','fortune','yang','yin'])
  const names = ['东','西','南','北','东南','东北','西南','西北','正东','正西','正南','正北']
  assert.deepEqual(Object.keys(words).sort(), [...fields, ...names].sort())
  assert.deepEqual(day.rows.map(row => row.key), fields)
  assert.deepEqual(day.rows.map(row => row.label.zh), ['财方','喜方','福方','阳贵方','阴贵方'])
  assert.deepEqual(day.rows.map(row => row.direction), ['西南','西南','东','西','西北'])
  for (const {key, direction, label, value, approved} of day.rows) {
    assert.deepEqual([label.raw, value.raw], [words[key], words[direction]])
    assert.deepEqual([label.status, value.status, approved], ['approved','approved',true])
  }
})

test('正月初一到初二，方位按北京零点切换', () => {
  const midnight = Date.parse('2027-02-06T16:00:00Z')
  const before = directions(new Date(midnight - 1))
  const after = directions(midnight)
  assert.deepEqual(before, directions(iso))
  assert.deepEqual(after, directions('2027-02-07'))
  assert.deepEqual([before.iso, after.iso], [iso, '2027-02-07'])
  assert.deepEqual(after.rows.map(row => row.direction), ['西南','南','东','西北','西'])
  for (const [date, day] of [[before.iso, 1], [after.iso, 2]]) {
    const lunar = calendarDay(date).lunar
    assert.deepEqual([lunar.year, lunar.month, lunar.day], [2027, 1, day])
  }
})

test('选栏保留指定顺序，exact 仅给四正向加“正”', () => {
  const {rows} = directions(iso, {fields:['yang','wealth','fortune'], style:'exact'})
  assert.deepEqual(rows.map(r => [r.key, r.direction, r.value.key, r.value.raw]), [
    ['yang','西','正西',words.正西],
    ['wealth','西南','西南',words.西南],
    ['fortune','东','正东',words.正东]
  ])
})

test('财方保留选形符和窄空格，Onon 只调整显示文本', () => {
  const wealth = 'ᠡᠳ\u180B\u202Fᠦᠨ ᠵᠦᠭ'
  const joy = 'ᠪᠠᠶᠠᠷ\u180Eᠤᠨ ᠵᠦᠭ'
  assert.equal(words.wealth, wealth)
  assert.deepEqual(directions(iso), directions(iso, {style:'short', font:'onon'}))
  for (const font of ['onon','standard']) {
    const [first, second] = directions(iso, {font}).rows
    assert.deepEqual([first.label.raw, first.label.display], [wealth, wealth])
    assert.equal(second.label.raw, joy)
    assert.equal(second.label.display, font === 'onon' ? joy.replace('\u180E','\u202F') : joy)
  }
})

test('拒绝无效日期、未知或重复栏目和无效选项', () => {
  for (const date of ['2027-02-29','2027-2-6',new Date(NaN),null]) assert.throws(() => directions(date))
  for (const options of [
    {fields:['empty']}, {fields:['adverse']}, {fields:['joy','joy']}, {fields:'wealth'},
    {style:'long'}, {font:'legacy'}, {draft:true}
  ]) assert.throws(() => directions(iso, options), RangeError)
})
