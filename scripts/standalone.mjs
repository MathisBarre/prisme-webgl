import { readFileSync, readdirSync, writeFileSync } from 'node:fs'

const files = readdirSync('dist/assets')
const worklet = files.find((name) => name.startsWith('worklet-') && name.endsWith('.js'))
const bytes = readFileSync('dist/assets/' + worklet)
let js = readFileSync(
  'dist/assets/' + files.find((name) => name.startsWith('index-') && name.endsWith('.js')),
  'utf8',
)
if (!js.includes(worklet)) throw Error('Missing audio worklet import')
js = js.replaceAll(worklet, 'data:text/javascript;base64,' + bytes.toString('base64'))
const css = readFileSync('dist/assets/' + files.find((name) => name.endsWith('.css')), 'utf8')
const page = readFileSync('dist/index.html', 'utf8')
  .replace(/<script type="module"[^>]+><\/script>/, '')
  .replace(/<link rel="stylesheet"[^>]*>/, () => '<style>' + css + '</style>')
  .replace(
    '</body>',
    () => '<script type="module">' + js.replaceAll('</script', '<\\/script') + '</script></body>',
  )
if (/(?:href|src)="\.\/assets/.test(page) || !page.includes('data:text/javascript;base64,'))
  throw Error('Incomplete bundle')
const notice = readFileSync('public/NOTICE.txt', 'utf8').replaceAll('--', '—')
writeFileSync('dist/Prisme.html', page + '\n<!--\n' + notice + '\n-->')
