import { readFileSync, writeFileSync } from 'node:fs'
const source = JSON.parse(readFileSync(new URL('../locale.json', import.meta.url), 'utf8'))
const {words, zh} = source
const keys = Object.keys(words)
for (const k of keys) {
  if (!words[k]?.trim() || !zh[k] || /[\uFFFD\u202F]/.test(words[k])) {
    throw new Error('请检查词条 ' + k)
  }
}
if (keys.length < 181) throw new Error('词库不完整')
const js = '// Generated from locale.json by npm run sync.\n' +
  ['words','zh'].map(name => 'export const ' + name + ' = Object.freeze(' +
    JSON.stringify(source[name],null,2) + ')\n').join('')
const out = new URL('../src/words.js', import.meta.url)
if (process.argv.includes('--check')) {
  if (readFileSync(out, 'utf8') !== js) throw new Error('请先执行 npm run sync')
} else writeFileSync(out,js)
