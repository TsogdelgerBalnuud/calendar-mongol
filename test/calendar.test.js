import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {SolarDay} from 'tyme4ts'
import {calendarDay as day,calendarLines,beijingDate,fromSolarDay,words,dateText,unit,
  cycleName,monthName,asGenitive,weekdayName,withLabel,withWeek,forDisplay} from '../src/index.js'
// The original paper-calendar transcriptions stay frozen. Apply only the
// seven documented spelling deltas to the expected strings, never to output.
const approved=JSON.parse(readFileSync(new URL('./approved.json',import.meta.url),'utf8'))
const changes=new Map([
  ['ᠬᠥᠬᠡᠭ\u180Dᠴᠢᠨ','ᠬᠥᠬᠡᠭᠴᠢᠨ'],
  ['ᠤᠯᠠᠭᠠᠭ\u180Cᠴᠢᠨ','ᠤᠯᠠᠭᠠᠭᠴᠢᠨ'],
  ['ᠰᠢᠷᠠᠭ\u180Cᠴᠢᠨ','ᠰᠢᠷᠠᠭᠴᠢᠨ'],
  ['ᠴᠠᠭᠠᠭ\u180Cᠴᠢᠨ','ᠴᠠᠭᠠᠭᠴᠢᠨ'],
  ['ᠬᠠᠷᠠᠭ\u180Cᠴᠢᠨ','ᠬᠠᠷᠠᠭᠴᠢᠨ'],
  ['ᠢᠴᠡᠭ\u180Dᠰᠡᠳ','ᠢᠴᠡᠭᠰᠡᠳ'],
  ['ᠨᠡᠭᠡᠭᠡᠭ\u180Dᠰᠡᠨ','ᠨᠡᠭᠡᠭᠡᠭᠰᠡᠨ']
])
const revised=s=>s.replace(/^[^ ]+/u,first=>changes.get(first)??first)
const reference={
  ...approved,
  examples:approved.examples.map(revised),
  grammar:approved.grammar.map(revised),
  cycles:approved.cycles.map(row=>row.map(revised)),
  terms:approved.terms.map(([iso,name])=>[iso,revised(name)])
}
const feb=day('2027-02-06'), leap=day('2025-07-25')
const all=Array.from({length:365},(_,i)=>day(Date.UTC(2027,0,1+i)))
const md=c=>c.solar.month*100+c.solar.day

test('五个历史样例，仅 C 的丁移除一个选形符',()=>{
  assert.deepEqual(reference.examples,approved.examples.map((s,i)=>i===2?s.replace('\u180C',''):s))
  assert.deepEqual([withWeek(feb.solar.text,feb.week.text), day('2027-02-05').lunar.text,
    feb.lunar.text,dateText(leap.lunar,{fields:['month','day']}),
    day(feb.iso,{longMonth:true}).solar.text],reference.examples)
})
test('七项词中 GA 修订，干支日同时保留天干和地支',()=>{
  assert.equal(reference.cycles.filter((row,i)=>row[0]!==approved.cycles[i][0]).length,30)
  assert.equal(reference.terms.filter((row,i)=>row[1]!==approved.terms[i][1]).length,2)
  assert.equal(day('2026-12-13').cycleDay,'ᠴᠠᠭᠠᠭᠴᠢᠨ ᠲᠠᠬᠢᠶ\u180Eᠠ')
  assert.equal(day('2027-02-05').cycleDay,'ᠬᠥᠬᠡᠭᠴᠢᠨ ᠲᠠᠤᠯᠠᠢ')
  assert.equal(day('2027-03-06').term.text,'ᠢᠴᠡᠭᠰᠡᠳ ᠬᠥᠳᠡᠯᠬᠦ')
  assert.equal(day('2027-04-05').term.text,'ᠨᠡᠭᠡᠭᠡᠭᠰᠡᠨ ᠬᠠᠩᠰᠢ')
  for(const [key,word] of Object.entries(words)) assert.doesNotMatch(word,/ᠭ[\u180C\u180D][ᠴᠰ]/u,key)
})
test('Onon 只适配八和两个标题词的字形，保留原始选形符和词尾',()=>{
  const eight=['solar.month.8','lunar.month.8','lunar.day.8','lunar.day.18','lunar.day.28','nine.8']
  const titles=['label.lunar','format.lunar','label.calendar']
  for(const [key,word] of Object.entries(words)) {
    const legacy=forDisplay(word,'legacy')
    const onon=forDisplay(word,'onon')
    assert.equal(forDisplay(word,'standard'),word)
    if(eight.includes(key)){
      assert.ok(word.includes('ᠨᠠᠢ\u180Dᠮᠠ'))
      assert.equal(onon,legacy.replace('\u180D',''))
    }else if(titles.includes(key)){
      assert.ok(word.includes('ᠭ\u180C'))
      assert.equal(onon,legacy.replace('\u180C',''))
    }else assert.equal(onon,legacy,key)
    assert.equal(forDisplay(onon,'onon'),onon,key)
  }
  const raw=day('2027-02-04').lunar.text
  assert.ok(raw.endsWith('ᠨᠠᠢ\u180Dᠮᠠᠨ'))
  assert.ok(forDisplay(raw,'onon').endsWith('ᠨᠠᠢᠮᠠᠨ'))
  const custom='ᠨᠠᠢ\u180Dᠮᠠᠨᠢ ᠬᠥᠬᠡᠭ\u180Dᠴᠢᠨ ᠪᠤᠳ\u180B ᠹᠦ\u180B ᠲᠠᠬᠢᠶ\u180Eᠠ'
  assert.equal(forDisplay(custom,'onon'),custom)
  assert.throws(()=>forDisplay('','other'))
})
test('12 种显示样例，按修饰关系选格，重排整组不改词形',()=>{
  const s=feb.solar,l=feb.lunar
  const monthDay=dateText(l,{fields:['month','day']})
  const allFields=[
    dateText(s,{fields:['year']}),dateText(s,{fields:['year','month']}),
    dateText(s,{fields:['month','day']}),s.text,day(feb.iso,{longMonth:true}).solar.text,
    dateText(l,{fields:['month','day'],layout:'columns'}),dateText(leap.lunar,{fields:['month','day']}),
    l.text,day('2027-02-05').lunar.text,withLabel('lunar',monthDay),withLabel('term',day('2027-02-04').term.text),
    withWeek(s.text,feb.week.text)]
  assert.deepEqual(allFields,reference.grammar)
  assert.equal(withWeek(s.text,feb.week.text,{first:true}),feb.week.text+' ᠂ '+s.text)
  assert.equal(dateText(l,{fields:['day','month'],layout:'columns'}),l.dayText+'\n'+l.monthText)
  assert.equal(withLabel('term','x','hidden'),'x')
  assert.equal(withLabel('lunar',monthDay,'column'),words['label.lunar']+'\n'+monthDay)
  assert.equal(asGenitive(asGenitive(l.monthText,'month'),'month'),asGenitive(l.monthText,'month'))
  assert.throws(()=>dateText(l,{fields:['day','month']}))
  for(let i=1;i<=12;i++) {
    const name=monthName(i)
    assert.equal(asGenitive(name,'month'),name.slice(0,-unit('month').length)+unit('month','gen'))
    assert.ok(monthName(i,'lunar',true).endsWith(monthName(i,'lunar')))
  }
})
test('三套星期，传统名称默认不带星期单位',()=>{
  reference.week.forEach((r,i)=>['common','trad1','trad2'].forEach((style,n)=>{
    assert.equal(weekdayName(i,style),r[n])
    assert.equal(weekdayName(i,style,true),r[n]+(n?' '+unit('week'):''))
  }))
})
test('60 个干支日、年与接月形，申日和猴年分开',()=>{
  reference.cycles.forEach((r,i)=>assert.deepEqual([cycleName(i),cycleName(i,'year'),cycleName(i,'yearGen')],r))
  assert.equal(day('2027-02-14').dayIndex,0)
  assert.ok(day('2027-02-10').cycleDay.endsWith('ᠪᠡᠴᠢ'))
  assert.ok(day('2028-01-26').lunar.yearText.endsWith('ᠪᠡᠴᠢᠨ ᠵᠢᠯ'))
})
test('北京时间换日、春节换年、闰月与公历闰日',()=>{
  assert.equal(beijingDate(new Date('2027-02-05T15:59:59.999Z')),'2027-02-05')
  assert.equal(day(Date.parse('2027-02-05T16:00:00Z')).iso,feb.iso)
  assert.equal(day('2027-02-04').lunar.year,2026)
  assert.equal(day('2027-02-05').lunar.yearIndex,42)
  assert.equal(feb.lunar.yearIndex,43)
  assert.deepEqual([leap.lunar.isLeap, leap.lunar.month, leap.lunar.day],[true,6,1])
  assert.equal(day('2028-02-29').solar.day,29)
  assert.deepEqual(fromSolarDay(SolarDay.fromYmd(2027,2,6)),feb)
})
test('全年逐日农历月、日、年、星期，基准为香港天文台 2027 对照表',()=>{
  // https://www.hko.gov.hk/tc/gts/time/calendar/text/files/T2027c.txt
  const firsts=[108,206,308,407,506,605,704,802,901,930,1029,1128,1228]
  let m=11,d=23
  all.forEach((c,i)=>{
    if(firsts.includes(md(c))) { m=m%12+1;d=1 } else d++
    assert.deepEqual([c.lunar.year,c.lunar.month,c.lunar.day,c.lunar.isLeap,c.week.index],
      [md(c)<206?2026:2027,m,d,false,(i+5)%7],c.iso)
    assert.equal(c.lunar.dayText,words['lunar.day.'+d])
    assert.equal(c.lunar.monthText,words['lunar.month.'+m])
    assert.equal(c.dayIndex,(i+16)%60)
  })
})
test('纸历 28 个节气日期、三伏、数九及四个月相样例',()=>{
  for(const [iso,label] of reference.terms) assert.equal(day(iso).term?.text,label,iso)
  for(const [iso,key,label] of reference.season) assert.equal(day(iso)[key]?.text,label,iso)
  for(const [key,count] of Object.entries({term:24,nine:9,dog:3,phase:49}))
    assert.equal(all.filter(c=>c[key]).length,count,key)
  assert.equal(day('2027-12-22').term.index,0)
  assert.equal(day('2027-12-22').nine.index,0)
  assert.equal(day('2027-07-31').dog,null)
  assert.equal(day('2027-02-05').term,null)
})
test('美国海军天文台 UT 时刻换算北京时间，全年 49 个主月相',()=>{
  // https://aa.usno.navy.mil/calculated/moon/phases?year=2027
  const phases={0:[108,206,308,407,506,605,704,802,901,930,1029,1128,1228],
    2:[116,214,316,414,513,611,711,809,908,1007,1106,1206],
    4:[122,221,322,421,520,619,718,817,916,1015,1114,1214],
    6:[129,228,330,429,528,627,727,825,923,1023,1121,1220]}
  for(const [i,ds] of Object.entries(phases))assert.deepEqual(all.filter(c=>c.phase?.index===+i).map(md),ds)
})
test('普通日期不带额外行，附项同日并存，默认无无关提醒',()=>{
  assert.equal(calendarLines('2027-02-06').length,2)
  assert.equal(calendarLines('2027-02-04').length,3)
  assert.equal(calendarLines('2027-12-22',{extras:true}).length,4)
  assert.equal(calendarLines('2027-02-14',{extras:true}).length,4)
})
test('旧字体仅替换分写后缀，保留元音分隔符和选形符',()=>{
  assert.equal(forDisplay(unit('month','gen')),'ᠰᠠᠷ᠎ᠠ\u202Fᠶᠢᠨ')
  assert.equal(forDisplay(words['label.lunar']),'ᠪᠢᠯᠢᠭ᠌\u202Fᠦᠨ ᠤᠯᠠᠷᠢᠯ')
  assert.equal(forDisplay(weekdayName(3,'trad2')),'ᠪᠤᠳ᠋')
  assert.equal(forDisplay(feb.lunar.text,'standard'),feb.lunar.text)
  assert.equal(Object.keys(words).length,181)
})
test('拒绝无效日期和未定义的组合',()=>{
  for(const x of ['2027-02-29','2027-02-00','2027-13-07','2026-2-6','2026-02-06T18:00:00Z',new Date(NaN),null]) assert.throws(()=>day(x))
  assert.throws(()=>weekdayName(7))
  assert.throws(()=>monthName(2,'solar',true))
  assert.throws(()=>cycleName(60))
})

test('2024–2030 共 2557 天连续性，含公历闰日及农历闰月',()=>{
  let last=null,count=0,leaps=0
  for(let ms=Date.UTC(2024,0,1);ms<Date.UTC(2031,0,1);ms+=86400000) {
    const c=day(ms)
    if(last) {
      assert.equal(c.dayIndex,(last.dayIndex+1)%60,c.iso)
      assert.equal(c.week.index,(last.week.index+1)%7,c.iso)
      if(c.lunar.day===1) assert.ok([29,30].includes(last.lunar.day),c.iso)
      else assert.equal(c.lunar.day,last.lunar.day+1,c.iso)
    }
    assert.equal(c.lunar.day===1,c.phase?.index===0,c.iso)
    if(c.lunar.day===1&&c.lunar.isLeap)leaps++
    last=c
    count++
  }
  assert.equal(count,2557)
  assert.equal(leaps,2)
})
