import { build } from 'vite'
import { readFile, writeFile } from 'node:fs/promises'

await build({ build: { ssr: 'src/prerender.tsx', outDir: 'node_modules/.prerender', emptyOutDir: true, copyPublicDir: false } })
const { render } = await import('../node_modules/.prerender/prerender.js')
const shell = await readFile('dist/index.html', 'utf8')
for (const key of ['home', 'projects', 'media', 'curriculum', 'notFound']) {
  const { path, head, body, fallback } = render(key)
  const html = shell.replace(/<title>.*?<\/title>/, () => head)
    .replace('<div id="root"></div>', () => '<div id="root">' + body + '</div><noscript>' + fallback + '</noscript>')
    .replace(/<link rel="preload" as="image"[^>]*>/g, '')
    .replace('</head>', key === 'home' ? '<link rel="preload" as="image" type="image/webp" imagesrcset="/images/hero-bg-480.webp 480w, /images/hero-bg-640.webp 640w, /images/hero-bg-800.webp 800w, /images/hero-bg-1200.webp 1200w, /images/hero-bg-1672.webp 1672w" imagesizes="(max-width: 760px) 100vw, min(93vw, 1320px)" fetchpriority="high"></head>' : '</head>')
  if (!html.includes('<h1') || !html.includes('href="/curriculo"')) throw Error('Incomplete HTML for ' + path)
  await writeFile('dist' + (path === '/' ? '/index' : path) + '.html', html)
}
