import projects from '../content/projectShowcase.json' with { type: 'json' }
import { readContent, validate } from './content.mjs'
import { build } from 'vite'
import { mkdir, readFile, writeFile } from 'node:fs/promises'

validate(readContent())
await build({ build: { ssr: 'src/prerender.tsx', outDir: 'node_modules/.prerender', emptyOutDir: true, copyPublicDir: false } })
const { render } = await import('../node_modules/.prerender/prerender.js')
const pages = []
const shell = await readFile('dist/index.html', 'utf8')
const stylesheet = shell.match(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/)
const css = await readFile('dist' + stylesheet[1], 'utf8')
const sans = css.match(/url\(["']?([^"'()]*instrument-sans-latin-wght-normal-[^"'()]+.woff2)/)?.[1]
const font = sans ? '<link rel="preload" href="' + sans + '" as="font" type="font/woff2" crossorigin>' : ''
await mkdir('dist/en', { recursive: true })

const manifest = JSON.parse(await readFile('dist/.vite/manifest.json','utf8'))
for (const folder of ['dist/projetos', 'dist/en/projetos']) await mkdir(folder,{recursive:true})
const routes = ['home', 'projects', 'media', 'curriculum', 'notFound'].map(key => ({key}))
for (const project of projects) routes.push({key:'projects', project})
for (const {key, project} of routes) {
  for (const language of key === 'notFound' ? ['pt'] : ['pt', 'en']) {
    const { path, head, body, fallback } = await render(key, language, project?.id)
    if (key !== 'notFound') pages.push(head.match(/rel="canonical" href="([^"]+)/)[1])
    const preload = key === 'home'
      ? '<link rel="preload" as="image" type="image/webp" imagesrcset="/images/pedro-render-480.webp 480w, /images/pedro-render-960.webp 960w" imagesizes="(max-width: 760px) min(60vw, 289px), min(37vw, 58svh, 548px)" fetchpriority="high">'
      : body.match(/<link rel="preload" as="image"[^>]*imageSrcSet[^>]*>/i)?.[0] ?? ''
    const routeModule = project ? (project.kind ? 'ProjectCasePage' : 'ArchiveCase')
      : { media: 'MediaPage', curriculum: 'ResumePage', projects: 'ProjectsPage' }[key]
    const chunk = routeModule && manifest['src/pages/' + routeModule + '.tsx']
    const styles = chunk?.css?.map(file => '<link rel="stylesheet" href="/' + file + '">').join('') ?? ''
    const moduleHint = chunk ? '<link rel="modulepreload" href="/' + chunk.file + '">' : ''
    const markup = body.replace(/<link rel="preload" as="image"[^>]*>/g, '')
    let html = shell.replace('lang="pt-BR"', language === 'en' ? 'lang="en"' : 'lang="pt-BR"')
      .replace(/<meta name="viewport"[^>]*>/, meta => meta + font + preload)
      .replace(/<title>.*?<\/title>/, () => head + styles + moduleHint)
      .replace('<div id="root"></div>', () => '<div id="root">' + markup + '</div><noscript>' + fallback + '</noscript>')
    // Evita a espera por outra requisição antes de pintar a primeira tela.
    if (key === 'home' || (key === 'projects' && !project)) {
      html = html.replace(stylesheet[0], () => '<style>' + css + '</style>')
      // Os links e o retrato já estão no HTML. Priorize a imagem sobre a hidratação.
      html = html.replace('<script type="module"', '<script type="module" fetchpriority="low"')
    }
    if (!html.includes('<h1')) throw Error('Incomplete HTML for ' + path)
    await writeFile('dist' + (path === '/' ? '/index' : path) + '.html', html)
  }
}

// O build não indica quando o conteúdo de cada página mudou.
await writeFile('dist/sitemap.xml', [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...pages.map(url => '  <url><loc>' + url + '</loc></url>'),
  '</urlset>', '',
].join('\n'))
await import('./share-projects.mjs')
