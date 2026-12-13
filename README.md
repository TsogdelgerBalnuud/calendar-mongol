# 蒙古文日历 · Mongolian Script Calendar

**CHAOKEDELIGEER** · [MIT](LICENSE) · `mn-Mong-CN`

A JavaScript library for reading Gregorian and Chinese lunar dates in **traditional Mongolian** (`mn-Mong-CN`). It supports vertical calendars, short date labels and connected phrases. TypeScript declarations are included.

[中文说明](#中文说明) · [Two-line example](examples/today.mjs) · [Language rules](src/grammar.js) · [Tests](test/calendar.test.js)

![2027 年 2 月 6 日，农历正月初一。Onon Sonin Sans 竖排公历、星期、农历。](https://raw.githubusercontent.com/TsogdelgerBalnuud/calendar-mongol/main/demo/onon-2027-02-06.png)

*6 February 2027 in Beijing · First day of the Chinese lunar year · Rendered with Onon Sonin Sans 0.21*

### 分栏示例 · Separate columns

同一天的分栏版使用 Onon Sonin Sans 0.21。星期选「传统一」，勾选「加星期单位」「纸历附项」「完整月名」，保留星期在公历日之后。

![2027 年 2 月 6 日分栏版，公历和农历年月日分列，显示传统星期、干支日和月相（朔），附完整选项栏。](https://raw.githubusercontent.com/TsogdelgerBalnuud/calendar-mongol/main/demo/onon-2027-02-06-columns.png)

*The same date in nine columns, with the full month name, a traditional weekday name, the sexagenary day and the new moon.*

## Quick start

Install the current GitHub source with npm. Each release also works as a local tarball built with `npm pack`.

```sh
npm install https://github.com/TsogdelgerBalnuud/calendar-mongol/archive/refs/heads/main.tar.gz
```

```js
import { calendarDay, dateText } from 'calendar-mongol'

const { solar, lunar } = calendarDay()
console.log(solar.text)
console.log(dateText(lunar, { fields: ['month', 'day'] }))
```

Call once per refresh so both dates refer to the same instant. Pass a Beijing civil date such as `'2027-02-06'`, a JavaScript Date or Unix milliseconds to display a specific day. For the full lunar year, month and day use `lunar.text`.

### Browser typography

For a browser project with a CSS bundler, use the optional stylesheet and a container such as `<div id="dates"></div>`. The stylesheet prefers a local **Onon Sonin Sans** face, then Noto Sans Mongolian and Mongolian Baiti. The npm package contains no fonts and makes no font downloads.

```js
import { calendarLines, forDisplay } from 'calendar-mongol'
import 'calendar-mongol/style.css'

const original = calendarLines('2027-02-06').join('\n')
const dates = document.querySelector('#dates')
dates.classList.add('calendar-mongol')
dates.lang = 'mn-Mong-CN'
dates.textContent = forDisplay(original, 'legacy')
```

Use `original` for copying and storage. The default `legacy` profile adjusts selected suffix separators for display. Choose `standard` to display the original code points. Override `--calendar-mongol-font` in your project to select a different font independently of the profile.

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

The last command runs the tests and TypeScript checks, then builds `dist/蒙古文日历.html` and `dist/rili.browser.js`. Open the HTML file in a browser for the offline demo. The script exports the global `Rili` when loaded as a classic script.

### Preserve the source text

Use UTF-8. Keep U+180E, the free variation selectors and the original spacing. For older fonts, use `forDisplay(text)` only when drawing. Keep the original string for storage and copying. The date model uses `Asia/Shanghai` and the Chinese lunar calendar. It does not calculate Mongolia’s Tsagaan Sar holidays.

## Validation

- Five reviewed date expressions are compared character for character against [reference strings](test/approved.json). Other cases include 12 grammatical layouts, three sets of weekday names and 60 sexagenary combinations.
- Continuity checks cover 2,557 days from 2024 through 2030. This checks transitions and does not imply individual human review of all 2,557 dates.
- The 2027 tests use the [Hong Kong Observatory conversion table](https://www.hko.gov.hk/tc/gts/time/calendar/text/files/T2027c.txt) and [US Naval Observatory moon phases](https://aa.usno.navy.mil/calculated/moon/phases?year=2027). They cover the lunar year boundary, 24 solar terms and 49 principal moon phases in Beijing time.

## 中文说明

蒙古文日历用传统蒙古文显示公历和中国农历日期，支持竖排分栏和整句连读。历法算法沿用上游 Tyme 1.5.6，传统蒙文词库和语法规则独立维护。页面只需显示今天的两条日期时，调用一次 `calendarDay()`，分别读取 `solar.text` 和 `lunar.text`。上面的简版示例为农历省略干支年，让语言模块按月日连读处理词尾。

- 分栏使用独立形，连读时按修饰关系变格。日期与星期可整组换序。常用星期和两套传统星期分别处理。
- 农历年按正月初一切换。北京时间 2027 年 2 月 4 日立春，2 月 5 日为十二月廿九，6 日为正月初一，7 日为初二。闰月示例可用 2025 年 7 月 25 日的闰六月初一。
- 文字校对以纸历使用习惯和人工确认的例句为依据。发现差异时，请提供公历日期、显示方式、预期文字与实际文字。涉及不可见字符时，请附 Unicode 码位。

新项目使用 `calendar-mongol`。原先安装 `rili-mongol` 本地包的项目可以继续照常使用，迁移时再改导入名。用源码构建时，在仓库目录执行 `npm ci` 和 `npm run check`，打开 `dist/蒙古文日历.html` 即可离线使用。

网页样式默认优先使用本机的 Onon Sonin Sans。离线示例自带 Noto 作为备用。网页可单独切换字体与词尾显示方式。兼容分写只用于显示，复制按钮保留原始 UTF-8、选形符和词尾控制符。只需要日期文字时可以省略样式表。

## Credits and license

Project maintainer · **CHAOKEDELIGEER**

The project combines human review of traditional Mongolian calendar terminology and usage with AI-assisted implementation, documentation and testing. The vocabulary, date composition rules and layout examples are maintained separately from the calendar engine.

The original project code, lexicon and reviewed examples are distributed under the [MIT License](LICENSE). The following third-party components retain their own notices.

- Calendar engine · [tyme4ts by 6tail](https://github.com/6tail/tyme4ts) · [MIT notice](demo/TYME-LICENSE.txt)
- Screenshot · [Onon Sonin Sans](https://font.onon.cn/) by iMit & Onon, rendered locally. The Onon font file is not distributed.
- Offline fallback · Noto Sans Mongolian · [SIL Open Font License 1.1](demo/NOTO-OFL.txt)
