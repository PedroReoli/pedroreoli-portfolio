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
await mkdir('dist/en', { recursive: true })

for (const key of ['home', 'projects', 'media', 'curriculum', 'notFound']) {
  for (const language of key === 'notFound' ? ['pt'] : ['pt', 'en']) {
    const { path, head, body, fallback } = render(key, language)
    if (key !== 'notFound') pages.push(head.match(/rel="canonical" href="([^"]+)/)[1])
    const preload = key === 'home'
      ? '<link rel="preload" as="image" type="image/webp" imagesrcset="/images/hero-bg-480.webp 480w, /images/hero-bg-640.webp 640w, /images/hero-bg-800.webp 800w, /images/hero-bg-1200.webp 1200w, /images/hero-bg-1672.webp 1672w" imagesizes="(max-width: 760px) 100vw, min(93vw, 1320px)" fetchpriority="high">'
      : key === 'projects' ? body.match(/<link rel="preload" as="image"[^>]*autocom3[^>]*>/)?.[0] : ''
    if (preload === undefined) throw Error('Missing cover preload for ' + path)
    const markup = body.replace(/<link rel="preload" as="image"[^>]*>/g, '')
    let html = shell.replace('lang="pt-BR"', language === 'en' ? 'lang="en"' : 'lang="pt-BR"')
      .replace(/<meta name="viewport"[^>]*>/, meta => meta + preload)
      .replace(/<title>.*?<\/title>/, () => head)
      .replace('<div id="root"></div>', () => '<div id="root">' + markup + '</div><noscript>' + fallback + '</noscript>')
    // Evita a espera por outra requisição antes de pintar a primeira tela.
    if (key === 'home' || key === 'projects') html = html.replace(stylesheet[0], () => '<style>' + css + '</style>')
    if (key === 'home') {
      // Os links e o retrato já estão no HTML. Priorize a imagem sobre a hidratação.
      html = html.replace('<script type="module"', '<script type="module" fetchpriority="low"')
    }
    if (!html.includes('<h1')) throw Error('Incomplete HTML for ' + path)
    await writeFile('dist' + (path === '/' ? '/index' : path) + '.html', html)
  }
}

const date = new Date().toISOString().slice(0, 10)
await writeFile('dist/sitemap.xml', [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...pages.map(url => '  <url><loc>' + url + '</loc><lastmod>' + date + '</lastmod></url>'),
  '</urlset>', '',
].join('\n'))
