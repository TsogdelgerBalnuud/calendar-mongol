import {test} from 'node:test'
import assert from 'node:assert/strict'
import {SolarDay} from 'tyme4ts'
import {calendarDay, cycleName, forDisplay} from 'calendar-mongol'
import {currentHour, hours, words} from 'calendar-mongol/hours'

const sample = '2026-12-13'

test('2026-12-13 对照图的十二时柱、吉凶和北京时间范围', () => {
  const {iso, zone, source, rows} = hours(sample)
  assert.deepEqual([iso, zone, source], [sample, 'Asia/Shanghai', 'tyme4ts@1.5.6'])
  assert.equal(rows.length, 12)
  assert.equal(rows.map(r => r.cycle).join(' '), '戊子 己丑 庚寅 辛卯 壬辰 癸巳 甲午 乙未 丙申 丁酉 戊戌 己亥')
  assert.equal(rows.map(r => r.luck.zh).join(''), '吉凶吉吉凶凶吉吉凶吉凶凶')
  assert.equal(rows[0].start, '2026-12-12T23:00')
  assert.equal(rows[11].end, '2026-12-13T23:00')
  for (const [i, row] of rows.entries()) {
    assert.equal(row.index, i)
    assert.equal(row.branch, '子丑寅卯辰巳午未申酉戌亥'[i])
    assert.equal(row.label.zh, row.cycle + '时')
    if (i) assert.equal(row.start, rows[i-1].end)
    assert.equal(row.end, sample + 'T' + String(2*i+1).padStart(2, '0') + ':00')
  }
})

test('三词定稿，组合单列。保留 U+180E、普通空格、申时短形与旧词库的原文', () => {
  assert.deepEqual(words, {hour:'ᠴᠠᠭ', good:'ᠰᠠᠢᠨ', bad:'ᠮᠠᠭᠤ'})
  const {rows} = hours(sample)
  assert.deepEqual(rows, hours(sample, {style:'cycle', withUnit:true, font:'onon'}).rows)
  assert.equal(rows[0].label.raw, 'ᠰᠢᠷ\u180Eᠠ ᠬᠤᠯᠤᠭᠠᠨ\u180Eᠠ ᠴᠠᠭ')
  assert.equal(rows[8].label.raw, 'ᠤᠯᠠᠭᠠᠨ ᠪᠡᠴᠢ ᠴᠠᠭ')
  const abbreviated = hours(sample, {style:'branch', withUnit:false}).rows
  assert.deepEqual([abbreviated[8].label.zh, abbreviated[8].label.raw], ['申', 'ᠪᠡᠴᠢ'])
  assert.equal(hours(sample, {style:'branch'}).rows[8].label.raw, 'ᠪᠡᠴᠢ ᠴᠠᠭ')
  assert.equal(hours(sample, {withUnit:false}).rows[8].label.raw, 'ᠤᠯᠠᠭᠠᠨ ᠪᠡᠴᠢ')
  for (const font of ['onon','standard']) {
    for (const {cycleIndex, label, luck} of hours(sample, {font}).rows) {
      assert.deepEqual([label.status, luck.status], ['composed','approved'])
      assert.equal(label.raw, cycleName(cycleIndex) + ' ' + words.hour)
      assert.equal(luck.raw, luck.zh === '吉' ? words.good : words.bad)
      for (const text of [label, luck]) assert.equal(text.display, forDisplay(text.raw, font))
    }
  }
})

test('跨春节的子时从前晚 23 点起，公历和农历在北京零点才换日', () => {
  for (const [utc, civil, lunar, table, index, cycle, luck] of [
    ['2027-02-05T14:59:59.999Z','2027-02-05',[2026,12,29],'2027-02-05',11,'丁亥','凶'],
    ['2027-02-05T15:00:00.000Z','2027-02-05',[2026,12,29],'2027-02-06', 0,'戊子','凶'],
    ['2027-02-05T16:00:00.000Z','2027-02-06',[2027, 1, 1],'2027-02-06', 0,'戊子','凶'],
    ['2027-02-05T16:59:59.999Z','2027-02-06',[2027, 1, 1],'2027-02-06', 0,'戊子','凶'],
    ['2027-02-05T17:00:00.000Z','2027-02-06',[2027, 1, 1],'2027-02-06', 1,'己丑','凶'],
    ['2027-02-06T15:00:00.000Z','2027-02-06',[2027, 1, 1],'2027-02-07', 0,'庚子','凶'],
    ['2027-02-06T16:00:00.000Z','2027-02-07',[2027, 1, 2],'2027-02-07', 0,'庚子','凶']
  ]) {
    const at = Date.parse(utc)
    const now = currentHour(at)
    const {year, month, day} = calendarDay(at).lunar
    assert.deepEqual([year, month, day], lunar)
    assert.deepEqual([now.iso, now.tableIso, now.row.index, now.row.cycle, now.row.luck.zh],
      [civil, table, index, cycle, luck], utc)
    assert.equal(hours(new Date(at)).iso, civil)
    assert.equal(hours(at).iso, civil)
    assert.deepEqual(now.row, hours(table).rows[index])
    assert.deepEqual([now.zone, now.source], ['Asia/Shanghai','tyme4ts@1.5.6'])
  }
})

test('跨公历年时逐段检查左闭右开和当前时辰的显示选项', () => {
  const options = {style:'branch', withUnit:false, font:'standard'}
  const table = hours('2027-01-01', options)
  assert.equal(table.rows[0].start, '2026-12-31T23:00')
  for (const row of table.rows) {
    const start = new Date(row.start + '+08:00')
    const last = Date.parse(row.end + '+08:00') - 1
    assert.deepEqual(currentHour(start, options).row, row)
    assert.deepEqual(currentHour(last, options).row, row)
  }
  // Asia/Shanghai observed daylight saving in July 1990. A fixed +08:00
  // offset would still put this instant in the preceding Hai hour.
  const summer = currentHour(Date.parse('1990-07-01T14:00:00Z'))
  assert.deepEqual([summer.iso, summer.tableIso, summer.row.index], ['1990-07-01','1990-07-02',0])
})

test('六十天共 720 个时辰逐一对照 Tyme 1.5.6 的时柱和吉凶', () => {
  const start = SolarDay.fromYmd(2026, 12, 13)
  const seen = new Set()
  for (let n=0; n<60; n++) {
    const day = start.next(n)
    const iso = [day.getYear(),day.getMonth(),day.getDay()].map(v => String(v).padStart(2,'0')).join('-')
    const expected = day.getSixtyCycleDay().getHours()
    const {rows} = hours(iso)
    assert.equal(rows.length, expected.length)
    for (const [i, h] of expected.entries()) {
      const cycle = h.getSixtyCycle()
      const luck = h.getTwelveStar().getEcliptic().getLuck()
      const row = rows[i]
      assert.deepEqual([row.cycleIndex, row.cycle, row.luck.zh, row.label.raw],
        [cycle.getIndex(), cycle.getName(), luck.getName(), cycleName(cycle.getIndex()) + ' ' + words.hour],
        iso + ' ' + i)
      seen.add(row.cycleIndex)
    }
  }
  assert.equal(seen.size, 60)
})

test('拒绝无效日期、没有时刻的当前时辰查询和无效显示选项', () => {
  for (const value of ['2027-02-29','2027-2-6','2027-02-06T23:00:00+08:00',null,NaN,new Date(NaN)])
    assert.throws(() => hours(value))
  for (const value of [sample,'2027-02-06T23:00:00+08:00',null,NaN,new Date(NaN)])
    assert.throws(() => currentHour(value))
  for (const opts of [{style:'year'}, {withUnit:'yes'}, {font:'legacy'}, {extra:true}]) {
    assert.throws(() => hours(sample, opts))
    assert.throws(() => currentHour(0, opts))
  }
})
