import {build} from 'esbuild'
import {readFileSync, mkdirSync, writeFileSync} from 'node:fs'
const load = path => readFileSync(path,'utf8')
const result = await build({entryPoints:['src/index.js'],bundle:true,write:false,platform:'browser',globalName:'Rili',format:'iife',target:'es2022',minify:true,charset:'utf8'})
const code = result.outputFiles[0].text
const codeNotices=['LICENSE','demo/TYME-LICENSE.txt'].map(load).join('\n')
const notices=codeNotices+'\n'+load('demo/NOTO-OFL.txt')
const font=readFileSync('demo/NotoSansMongolian-Regular.ttf').toString('base64')
const css="@font-face{font-family:PaperMongol;font-weight:400;src:url(data:font/ttf;base64,"+font+") format('truetype');font-display:swap}"
const page=load('demo/template.html').replace('/*FONT*/',()=>css).replace('/*BUNDLE*/',()=>code)
  .replace('</body>', () => '<script type="text/plain" id="notices">'+notices+'</script>\n</body>')
mkdirSync('dist',{recursive:true})
writeFileSync('dist/蒙古文日历.html',page)
writeFileSync('dist/rili.browser.js','/*!\n'+codeNotices+'*/\n'+code)

// Keep the optional hours page separate from the date-only browser bundle.
const hours = await build({
  entryPoints:['demo/hours.js'], bundle:true, write:false, platform:'browser',
  target:'es2022', minify:true, charset:'utf8'
})
const art = load('demo/template.html').match(/<svg class="art"[^]*?<\/svg>/)[0]
const hoursStyle = load('demo/hours.css').replace('NOTO_DATA','data:font/ttf;base64,'+font)
const hoursCode = '/*!\n'+codeNotices+'*/\n'+hours.outputFiles[0].text
const hoursPage = load('demo/hours.html')
  .replace('<!-- ART -->', () => art)
  .replace('/* STYLE */', () => '/*\n'+load('demo/NOTO-OFL.txt')+'*/\n'+hoursStyle)
  .replace('/* APP */', () => hoursCode.replace(/<\/script/gi,'<\\/script'))
writeFileSync('dist/十二时辰吉凶.html',hoursPage)
