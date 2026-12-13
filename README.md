# 蒙古文日历 · Mongolian Script Calendar

**CHAOKEDELIGEER** · [MIT](LICENSE) · `mn-Mong-CN`

A JavaScript library for reading Gregorian and Chinese lunar dates in **traditional Mongolian** (`mn-Mong-CN`). It supports vertical calendars, short date labels and connected phrases. TypeScript declarations are included.

[中文说明](#中文说明) · [Two-line example](examples/today.mjs) · [Language rules](src/grammar.js) · [Tests](test/calendar.test.js)

## Why do date labels need grammar?

A calendar may put the month and day in separate columns. A compact header may read them as one phrase. In the second layout, the month takes a genitive ending. Here is the same Chinese lunar date in both layouts, using 6 February 2027 in Beijing.

| Layout | Month | Day |
| --- | --- | --- |
| Separate columns | `ᠴᠠᠭᠠᠨ ᠰᠠᠷ᠎ᠠ` | `ᠰᠢᠨ᠎ᠡ᠎ᠶᠢᠨ ᠨᠢᠭᠡᠨ` |
| Connected phrase | `ᠴᠠᠭᠠᠨ ᠰᠠᠷ᠎ᠠ᠎ᠶᠢᠨ` | `ᠰᠢᠨ᠎ᠡ᠎ᠶᠢᠨ ᠨᠢᠭᠡᠨ` |

The day keeps its internal ending. The library changes the final unit of the month, so a layout change preserves the rest of the text. The [offline demo template](demo/template.html) renders Mongolian top to bottom, with columns progressing from left to right.

[Tyme 1.5.6](https://github.com/6tail/tyme4ts/tree/v1.5.6) supplies the calendar calculations. The library maps its indices to a reviewed [lexicon](locale.json) of 181 entries and applies date-specific grammar. The rules cover calendar expressions. They do not implement a general Mongolian inflection engine.

## Run from the repository

Use Node.js 18 or newer and npm. The repository is named `calendar-mongol`. The JavaScript package keeps its original name, `rili-mongol`, so existing imports keep working.

```sh
npm ci
node examples/today.mjs
node examples/today.mjs 2027-02-06
npm run check
```

The last command runs the tests and TypeScript checks, then builds `dist/蒙古文日历.html` and `dist/rili.browser.js`. Open the HTML file in a browser for the offline demo. The script exports the global `Rili` when loaded as a classic script.

### Show just two dates

```js
import { calendarDay, dateText } from 'rili-mongol'

const { solar, lunar } = calendarDay()
console.log(solar.text)
console.log(dateText(lunar, { fields: ['month', 'day'] }))
```

Call once per refresh so both dates refer to the same instant. Pass a Beijing civil date such as `'2027-02-06'`, a JavaScript Date or Unix milliseconds to display a specific day. For the full lunar year, month and day use `lunar.text`. To consume the library from another project, run `npm pack` here and install the resulting local tarball there.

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

仓库名为 `calendar-mongol`，沿用 v1.0.0 的包名 `rili-mongol`。在仓库目录执行 `npm ci` 和 `npm run check`，打开 `dist/蒙古文日历.html` 即可离线使用。

## Credits and license

Project maintainer · **CHAOKEDELIGEER**

The project combines human review of traditional Mongolian calendar terminology and usage with AI-assisted implementation, documentation and testing. The vocabulary, date composition rules and layout examples are maintained separately from the calendar engine.

The original project code, lexicon and reviewed examples are distributed under the [MIT License](LICENSE). The following third-party components retain their own notices.

- Calendar engine · [tyme4ts by 6tail](https://github.com/6tail/tyme4ts) · [MIT notice](demo/TYME-LICENSE.txt)
- Demo typeface · Noto Sans Mongolian · [SIL Open Font License 1.1](demo/NOTO-OFL.txt)
