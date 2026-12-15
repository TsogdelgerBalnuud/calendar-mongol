# 蒙古文日历 · Mongolian Script Calendar

**CHAOKEDELIGEER** · [MIT](LICENSE) · `mn-Mong-CN`

A JavaScript library for reading Gregorian and Chinese lunar dates in **traditional Mongolian** (`mn-Mong-CN`). It supports vertical calendars, short date labels and connected phrases. TypeScript declarations are included.

[中文说明](#中文说明) · [十二时辰](#十二时辰) · [Two-line example](examples/today.mjs) · [Language rules](src/grammar.js) · [Tests](test/calendar.test.js)

![2027 年 2 月 6 日，农历正月初一。Onon Sonin Sans 竖排公历、星期、农历。](https://raw.githubusercontent.com/TsogdelgerBalnuud/calendar-mongol/main/demo/onon-2027-02-06.png)

*6 February 2027 in Beijing · First day of the Chinese lunar year · Rendered with Onon Sonin Sans 0.21*

### 分栏示例 · Separate columns

同一天的分栏版使用 Onon Sonin Sans 0.21。星期选「传统一」，勾选「加星期单位」「纸历附项」「完整月名」，保留星期在公历日之后。

![2027 年 2 月 6 日分栏版，公历和农历年月日分列，显示传统星期、干支日和月相（朔），附完整选项栏。](https://raw.githubusercontent.com/TsogdelgerBalnuud/calendar-mongol/main/demo/onon-2027-02-06-columns.png)

*The same date in nine columns, with the full month name, a traditional weekday name, the sexagenary day and the new moon.*

## Quick start

Install the current source directly from GitHub. To pin a particular revision, replace `refs/heads/main` with its full commit ID.

```sh
npm install https://github.com/TsogdelgerBalnuud/calendar-mongol/archive/refs/heads/main.tar.gz
```

For offline use, run `npm pack` in this source tree and keep the resulting archive with your project. Install it with `npm install ./calendar-mongol-1.3.0.tgz` when Tyme 1.5.6 is available locally.

```js
import { calendarDay, dateText } from 'calendar-mongol'

const { solar, lunar } = calendarDay()
console.log(solar.text)
console.log(dateText(lunar, { fields: ['month', 'day'] }))
```

Call once per refresh so both dates refer to the same instant. Pass a Beijing civil date such as `'2027-02-06'`, a JavaScript Date or Unix milliseconds to display a specific day. For the full lunar year, month and day use `lunar.text`.

### 每日方位 · Daily directions

The optional `calendar-mongol/directions` entry reads five traditional almanac directions from Tyme 1.5.6. A separate [Mongolian lexicon](src/direction-words.js) supplies the twelve direction forms and five labels. Date-only apps can keep their existing imports.

```js
import { calendarDay } from 'calendar-mongol'
import { directions } from 'calendar-mongol/directions'

const day = calendarDay('2027-02-06')
const { rows } = directions(day.iso, { style: 'exact', font: 'onon' })
const original = rows.map(r => [r.label.raw, r.value.raw].join(' ')).join('\n')
const screen = rows.map(r => [r.label.display, r.value.display])
console.log(original, screen)
```

![2027 年 2 月 6 日，Onon 竖排的财方、喜方、福方、阳贵方和阴贵方](demo/onon-directions-2027-02-06.png)

Call `directions()` for today in Beijing. Use `fields` to select columns in the order you want. The default style is `short`. With `exact`, the four cardinal directions include 正. The compass point in `row.direction` stays unchanged. Copy `raw` and render `display`. The default font profile is `onon`. Use `standard` for Noto Sans Mongolian.

| Field | 栏名 | 2027-02-06 |
| --- | --- | --- |
| `wealth` | 财方 | 西南 |
| `joy` | 喜方 | 西南 |
| `fortune` | 福方 | 正东 |
| `yang` | 阳贵方 | 正西 |
| `yin` | 阴贵方 | 西北 |

### 十二时辰

The optional `calendar-mongol/hours` entry provides the twelve traditional two-hour periods and their almanac ratings. Tyme 1.5.6 calculates the stem, branch and rating. The [Mongolian terms](src/hour-words.js) and [display options](src/hours.d.ts) are separate from the calculation.

```js
import { calendarDay } from 'calendar-mongol'
import { hours, currentHour } from 'calendar-mongol/hours'

const instant = new Date('2027-02-05T23:00:00+08:00')
const day = calendarDay(instant)
const now = currentHour(instant)
console.log(day.iso, now.tableIso, now.row.cycle) // 2027-02-05 2027-02-06 戊子

const { rows } = hours(now.tableIso)
const selected = rows[now.row.index]
console.log(selected.label.display, selected.luck.display)
const original = rows.map(r => r.label.raw + ' ' + r.luck.raw).join('\n')
```

![十二时辰吉凶，2026 年 12 月 13 日汉蒙对照，Onon 竖排试样](demo/onon-hours-2026-12-13.png)

*Onon Sonin Sans · 13 December 2026 · Preview of the composed labels and layout*

`hours(date)` accepts a Beijing calendar date in YYYY-MM-DD format, a Date or Unix milliseconds. The table begins at 23:00 the previous evening and ends at 23:00 on the selected date. Each row includes its start and excludes its end. Both are local times in `Asia/Shanghai`.

`currentHour(instant)` accepts a Date or Unix milliseconds. Both functions use the current instant by default. From 23:00 to midnight the current period belongs to the following day's table. Use `iso` for the calendar header and `tableIso` for the highlighted table.

Both functions default to `{ style: 'cycle', withUnit: true, font: 'onon' }`. Use `style: 'branch'` for shorter names, `withUnit: false` to omit the unit and `font: 'standard'` for Noto. Copy `raw` and render `display`.

### Browser typography

For a browser project with a CSS bundler, use the optional stylesheet and a container such as `<div id="dates"></div>`. The stylesheet prefers a local **Onon Sonin Sans** face, then Noto Sans Mongolian and Mongolian Baiti. The npm package contains no fonts and makes no font downloads.

```js
import { calendarLines, forDisplay } from 'calendar-mongol'
import 'calendar-mongol/style.css'

const original = calendarLines('2027-02-06').join('\n')
const dates = document.querySelector('#dates')
dates.classList.add('calendar-mongol')
dates.lang = 'mn-Mong-CN'
// For Onon Sonin Sans 0.21. Use 'standard' for Noto Sans Mongolian 3.002.
dates.textContent = forDisplay(original, 'onon')
```

Use `original` for copying and storage. The default `legacy` profile adjusts selected suffix separators for display. The `onon` profile also handles the numeral eight and two word-final GA forms for Onon Sonin Sans 0.21. Choose `standard` to display the original code points. The demo detects the local font and chooses the profile automatically. Override `--calendar-mongol-font` in your project to select a different font independently of the profile.

## Why do date labels need grammar?

A calendar may put the month and day in separate columns. A compact header may read them as one phrase. In the second layout, the month takes a genitive ending. Here is the same Chinese lunar date in both layouts, using 6 February 2027 in Beijing.

| Layout | Month | Day |
| --- | --- | --- |
| Separate columns | `ᠴᠠᠭᠠᠨ ᠰᠠᠷ᠎ᠠ` | `ᠰᠢᠨ᠎ᠡ᠎ᠶᠢᠨ ᠨᠢᠭᠡᠨ` |
| Connected phrase | `ᠴᠠᠭᠠᠨ ᠰᠠᠷ᠎ᠠ᠎ᠶᠢᠨ` | `ᠰᠢᠨ᠎ᠡ᠎ᠶᠢᠨ ᠨᠢᠭᠡᠨ` |

The day keeps its internal ending. The library changes the final unit of the month, so a layout change preserves the rest of the text. The [offline demo template](demo/template.html) renders Mongolian top to bottom, with columns progressing from left to right.

[Tyme 1.5.6](https://github.com/6tail/tyme4ts/tree/v1.5.6) supplies the calendar calculations. The library maps its indices to a reviewed [lexicon](locale.json) of 181 entries and applies date-specific grammar. The rules cover calendar expressions. They do not implement a general Mongolian inflection engine.

## Run from the repository

Use Node.js 18 or newer and npm. The public package is `calendar-mongol`. Projects using the original local `rili-mongol` archive can keep that dependency or update their imports when migrating.

```sh
npm ci
node examples/today.mjs
node examples/today.mjs 2027-02-06
npm run check
```

The last command runs the tests and TypeScript checks, then builds `dist/蒙古文日历.html`, `dist/十二时辰吉凶.html` and `dist/rili.browser.js`. Open either HTML file in a browser for an offline demo. The date-only script exports the global `Rili` when loaded as a classic script.

### Preserve the source text

Use UTF-8. Keep U+180E, the free variation selectors and the original spacing. For older fonts, use `forDisplay(text)` only when drawing. Keep the original string for storage and copying. The date model uses `Asia/Shanghai` and the Chinese lunar calendar. It does not calculate Mongolia’s Tsagaan Sar holidays.

## Validation

- The [historical references](test/approved.json) stay unchanged. Tests apply seven explicit spelling corrections to expected values. Of the five original examples only C changes, by one selector. Other cases include 12 grammatical layouts, three sets of weekday names and 60 sexagenary combinations.
- Continuity checks cover 2,557 days from 2024 through 2030. This checks transitions and does not imply individual human review of all 2,557 dates.
- The 2027 tests use the [Hong Kong Observatory conversion table](https://www.hko.gov.hk/tc/gts/time/calendar/text/files/T2027c.txt) and [US Naval Observatory moon phases](https://aa.usno.navy.mil/calculated/moon/phases?year=2027). They cover the lunar year boundary, 24 solar terms and 49 principal moon phases in Beijing time.

## 中文说明

蒙古文日历用传统蒙古文显示公历和中国农历日期，支持竖排分栏和整句连读。历法算法沿用上游 Tyme 1.5.6，传统蒙文词库和语法规则独立维护。页面只需显示今天的两条日期时，调用一次 `calendarDay()`，分别读取 `solar.text` 和 `lunar.text`。上面的简版示例为农历省略干支年，让语言模块按月日连读处理词尾。

- 分栏使用独立形，连读时按修饰关系变格。日期与星期可整组换序。常用星期和两套传统星期分别处理。
- 农历年按正月初一切换。北京时间 2027 年 2 月 4 日立春，2 月 5 日为十二月廿九，6 日为正月初一，7 日为初二。闰月示例可用 2025 年 7 月 25 日的闰六月初一。
- 文字校对以纸历使用习惯和人工确认的例句为依据。发现差异时，请提供公历日期、显示方式、预期文字与实际文字。涉及不可见字符时，请附 Unicode 码位。

新项目使用 `calendar-mongol`。原先安装 `rili-mongol` 本地包的项目可以继续照常使用，迁移时再改导入名。用源码构建时，在仓库目录执行 `npm ci` 和 `npm run check`，打开 `dist/蒙古文日历.html` 即可离线使用。

网页样式默认优先使用本机的 Onon Sonin Sans。离线示例自带 Noto 作为备用。网页可单独切换字体与词尾显示方式。兼容分写只用于显示，复制按钮保留原始 UTF-8、选形符和词尾控制符。只需要日期文字时可以省略样式表。

### 1.3.0 十二时辰吉凶

从 `calendar-mongol/hours` 导入 `hours` 和 `currentHour`。查看指定日期的整表可用 `hours('2026-12-13')`。只需此刻的时辰与吉凶时，取 `currentHour().row`。两个入口都可以按需选择完整干支或地支、是否带单位和字体适配方式。

北京时间 2027 年 2 月 5 日 23 点进入 2 月 6 日时辰表的戊子时，公历和中国农历仍为 2 月 5 日、十二月廿九，到零点才显示正月初一。页头取 `iso`，突出当前时辰时用 `tableIso` 和 `row.index`。[边界测试](test/hours.test.js)涵盖春节和跨年。

时辰 ᠴᠠᠭ、吉 ᠰᠠᠢᠨ、凶 ᠮᠠᠭᠤ 三个词已校对。时辰名沿用干支词库自动组合，`label.status` 为 `composed`。组合和版式为试排。在源码目录运行 `npm run demo` 后，打开 `dist/十二时辰吉凶.html` 可以切换日期、查看此刻和复制原文。

### 1.2.0 每日方位

从 `calendar-mongol/directions` 导入 `directions`。只要财方和喜方时，调用 `directions(day.iso, { fields: ['wealth', 'joy'] })`。省略 fields 会返回上表五栏。建议和日期共用同一个 day.iso，避免在北京零点跨日。复制用 raw，显示用 display。

空方（ᠬᠣᠭᠣᠰᠤᠨ ᠵᠦᠭ）和不利方、凶方（ᠮᠠᠭᠤ ᠵᠦᠭ）是另外两个已校对的栏名，暂不提供每日计算。五栏接口只使用上游日干返回的方位。

### 1.1.1 字形修订

[GB/T 25914—2023 表 B.21](https://hiimor.com/zip/GB_T25914-2023.pdf#page=71) 区分阳性、阴性词中 ᠭ 接辅音时的默认形。新版保留原字母和空格，七个词均按上下文选形。用例见[词典](https://mongoltoli.mn/dictionary/detail/95126)、[干支日历](https://calendar.gmobile.mn/2025/v/?month=1)、[惊蛰](https://en.wikipedia.org/wiki/Jingzhe)与[清明](https://hiimor.com/blog/9029)。

| 词条 | 新版原文 | 词中 ᠭ 后的改动 |
| --- | --- | --- |
| 乙 | ᠬᠥᠬᠡᠭᠴᠢᠨ | 移除 U+180D |
| 丁 | ᠤᠯᠠᠭᠠᠭᠴᠢᠨ | 移除 U+180C |
| 己 | ᠰᠢᠷᠠᠭᠴᠢᠨ | 移除 U+180C |
| 辛 | ᠴᠠᠭᠠᠭᠴᠢᠨ | 移除 U+180C |
| 癸 | ᠬᠠᠷᠠᠭᠴᠢᠨ | 移除 U+180C |
| 惊蛰 | ᠢᠴᠡᠭᠰᠡᠳ ᠬᠥᠳᠡᠯᠬᠦ | 移除 U+180D |
| 清明 | ᠨᠡᠭᠡᠭᠡᠭᠰᠡᠨ ᠬᠠᠩᠰᠢ | 移除 U+180D |

这七项是跨字体修订，历史定稿保存在 `test/approved.json`。2027 年 2 月 6 日的农历例句 C 中只有「丁」的选形符发生变化。新版文字与图样需另行校对。其他程序若把历史测试文件用作当前词库，请改读 `words` 或 `locale.json`。

- Noto Sans Mongolian 3.002 用 `forDisplay(text, 'standard')`。Onon Sonin Sans 0.21 用 `forDisplay(text, 'onon')`，显示时兼容分写，避免「八」字出现 FVS3 方框，并让「农历」「日历」两个词的末尾 ᠭ 使用该字体的默认阴性形。兼容转换只匹配相关整词，存储及复制始终使用转换前的文字。
- 离线页默认「随字体调整」。手动选择「原始编码」或「仅兼容分写」可检查字体原有行为。已有程序的 `forDisplay(text)` 仍等同于 `legacy`，仅兼容分写。
- 完整干支用 `const d = calendarDay('2026-12-13')` 的 `d.cycleDay`。需要「日」单位时使用 `[d.cycleDay, words['unit.day']].join(' ')`，从包中导入 `words`。这一天的完整结果是 ᠴᠠᠭᠠᠭᠴᠢᠨ ᠲᠠᠬᠢᠶ᠎ᠠ ᠡᠳᠦᠷ。截取第一个词会丢失地支。

## Credits and license

Project maintainer · **CHAOKEDELIGEER**

The project combines human review of traditional Mongolian calendar terminology and usage with AI-assisted implementation, documentation and testing. The vocabulary, date composition rules and layout examples are maintained separately from the calendar engine.

The original project code, lexicon and reviewed examples are distributed under the [MIT License](LICENSE). The following third-party components retain their own notices.

- Calendar engine · [tyme4ts by 6tail](https://github.com/6tail/tyme4ts) · [MIT notice](demo/TYME-LICENSE.txt)
- Screenshot · [Onon Sonin Sans](https://font.onon.cn/) by iMit & Onon, rendered locally. The Onon font file is not distributed.
- Offline fallback · Noto Sans Mongolian · [SIL Open Font License 1.1](demo/NOTO-OFL.txt)
