import { build } from 'esbuild'
import { readFileSync, writeFileSync } from 'node:fs'
const js = await build({
  entryPoints: ['src/main.js'],
  bundle: true,
  minify: true,
  write: false,
  format: 'iife',
  target: 'es2020',
  legalComments: 'inline',
})
const template = readFileSync('src/view.html', 'utf8')
const license = readFileSync('node_modules/three/LICENSE', 'utf8')
writeFileSync(
  'Dolina-4.0.html',
  template.replace(
    '<!-- bundle -->',
    () =>
      '<script>/* Three.js\n' +
      license +
      '*/\n' +
      js.outputFiles[0].text.replaceAll('</script', '<\\/script') +
      '</script>',
  ),
)
