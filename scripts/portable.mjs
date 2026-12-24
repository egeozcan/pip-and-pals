// Pack the same Vite output for families who want to open a local HTML file.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { extname, join, relative, sep } from 'node:path'

const read = file => readFileSync(join('dist', file), 'utf8')
const types = { '.svg': 'image/svg+xml', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2' }
function embed(file) {
  const mime = types[extname(file)]
  if (!mime) throw new Error('Unrecognized media type for ' + file)
  return `data:${mime};base64,` + readFileSync(join('dist', file)).toString('base64')
}

const files = ['fox.svg']
for (const dir of ['art', 'pieces', 'hints', 'sounds']) {
  for (const entry of readdirSync(join('dist', dir), { recursive: true, withFileTypes: true })) {
    if (entry.isFile()) files.push(relative('dist', join(entry.parentPath, entry.name)).replaceAll(sep, '/'))
  }
}
const resources = Object.fromEntries(files.map(file => [file, embed(file)]))
const html = read('index.html')
  .replace('./fox.svg', resources['fox.svg'])
  .replace(/<link [^>]+href="\.\/(assets\/[^"]+\.css)"[^>]*>/, (_, href) => {
    const css = read(href).replace(/url\(\.\/([^)]+)\)/g, (_, file) => 'url(' + embed('assets/' + file) + ')')
    return '<style>' + css + '</style>'
  })
  .replace(/<script [^>]+src="\.\/(assets\/[^"]+\.js)"[^>]*><\/script>/, (_, src) => {
    const code = read(src).replace(/<\/script/gi, '<\\/script')
    return `<script type="module">window.pipAssets=${JSON.stringify(resources)};\n${code}</script>`
  })
  .replace('</body>', () => '<!--\n' + read('NOTICE.txt').replaceAll('--', '—') + '\n-->\n</body>')

if (!html.includes('window.pipAssets=') || !html.includes('data:font/woff2')) {
  throw new Error('The portable file is missing scripts or fonts')
}
writeFileSync('dist/pip-and-pals.html', html)
console.log('Portable game saved in dist/pip-and-pals.html')
