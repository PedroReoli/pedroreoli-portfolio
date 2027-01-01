import projects from '../content/projectShowcase.json' with { type: 'json' }
import assert from 'node:assert/strict'
import { readFile, access } from 'node:fs/promises'
import { JSDOM } from 'jsdom'
import sharp from 'sharp'
import site from '../content/siteContent.json' with { type: 'json' }
import vercel from '../vercel.json' with { type: 'json' }

const origin = site.siteUrl
const cases = projects.flatMap(project => ['projetos/', 'en/projetos/'].map(prefix => prefix + project.id))
for (const name of ['index', 'projetos', 'curriculo', 'midia-blog', 'en', 'en/projetos', 'en/curriculo', 'en/midia-blog', '404', ...cases]) {
  const path = name === 'index' ? '/' : '/' + name
  const prefix = name.startsWith('en') ? '/en' : ''
  const base = path.slice(prefix.length) || '/'
  const project = projects.find(p => base === '/projetos/' + p.id)
  const html = await readFile('dist/' + name + '.html', 'utf8')
  const { document } = new JSDOM(html, { url: origin + path }).window
  const single = selector => {
    const matches = document.querySelectorAll(selector)
    assert.equal(matches.length, 1, path + ' ' + selector)
    return matches[0]
  }
  assert.equal(document.documentElement.lang, prefix ? 'en' : 'pt-BR')
  if (base !== '/404') {
    assert.equal(single('link[hreflang="pt-BR"]').href, origin + base)
    assert.equal(single('link[hreflang="en"]').href, origin + '/en' + (base === '/' ? '' : base))
  }
  if (base === '/') {
    assert.equal(single('script[type="module"]').getAttribute('fetchpriority'), 'low')
    const preload = single('link[as=image]')
    assert.equal(preload.getAttribute('imagesrcset'), single('#hero picture source').srcset)
    assert.equal(preload.getAttribute('imagesizes'), single('#hero picture source').sizes)
    assert.equal(single('#hero img').getAttribute('fetchpriority'), 'high')
    assert.equal(document.querySelectorAll('.stack-grid svg path').length, 0)
  }
  if (base === '/projetos') {
    assert.equal(document.querySelectorAll('.catalog-list article').length, projects.length)
    for (const p of projects) single('article[id="' + p.id + '"] h2 a[href="' + prefix + '/projetos/' + p.id + '"]')
    const img = single('.catalog-list .product-display img[fetchpriority="high"]')
    assert.equal(img.srcset, single('link[as=image]').getAttribute('imagesrcset'))
    assert.equal(img.getAttribute('fetchpriority'), 'high')
    for (const source of img.srcset.split(', ')) await access('dist' + source.split(' ')[0])
  }
  assert(single('h1').textContent.trim())
  assert(single('title').textContent)
  assert(single('noscript').textContent)
  assert.equal(single('link[rel=canonical]').href, origin + path)
  assert.equal(single('meta[property="og:locale"]').content, prefix ? 'en_US' : 'pt_BR')
  assert.equal(single('meta[name="twitter:title"]').content, single('title').textContent)
  assert.equal(single('meta[property="og:url"]').content, origin + path)
  assert.equal(single('meta[property="og:image"]').content, origin + (project?.kind ? '/images/share/' + project.id + '.jpg' : site.defaultShareImage))
  assert.equal(document.querySelectorAll('link[as=image]').length, ['/', '/midia-blog','/projetos','/projetos/autocom3'].includes(base) || project?.kind ? 1 : 0)
  const graph = JSON.parse(single('script[type="application/ld+json"]').textContent)['@graph']
  if (base === '/projetos') {
    const list = graph.pop()
    assert.equal(list['@type'], 'ItemList')
    assert.deepEqual(list.itemListElement.map(entry => entry.item.name), projects.map(p => p.title[prefix ? 'en' : 'pt']))
  }
  if (project) {
    assert(single('main h1').textContent.includes(project.title[prefix ? 'en' : 'pt']))
    assert(!document.querySelector('.case-loading'))
    assert.equal(graph.pop()['@type'], 'BreadcrumbList')
    assert.equal(graph.pop().url, origin + path)
    if (project.seoTitle) assert(single('title').textContent.includes(project.seoTitle[prefix ? 'en' : 'pt']))
    if (project.kind) {
      const meta = await sharp('dist/images/share/' + project.id + '.jpg').metadata()
      assert.deepEqual([meta.width, meta.height], [1200, 630])
    }
  }
  assert.deepEqual(graph.map(node => node['@type']), ['Person', 'WebSite'])
  for (const href of ['/projetos', '/midia-blog', '/curriculo']) assert(document.querySelector('a[href="' + prefix + href + '"]'))
  for (const link of document.querySelectorAll('a[download]')) await access('dist' + link.pathname)
  assert.doesNotMatch(html, /wa\.me\/|[—–]/)
}
const { width, height } = await sharp('dist' + site.defaultShareImage).metadata()
assert.deepEqual([width, height], [1200, 630])
assert.deepEqual(vercel.rewrites.map(rule => rule.source).sort(), ['/curriculo', '/en', '/en/curriculo', '/en/midia-blog', '/en/projetos', '/midia-blog', '/projetos','/projetos/:id','/en/projetos/:id'].sort())
assert.equal(vercel.trailingSlash, false)
assert.match(vercel.redirects.find(rule => rule.source === '/resume/Pedro_Lucas_Reis_Fullstack.pdf').destination, /-EN.pdf$/)
for (const rule of vercel.redirects.filter(rule => rule.destination.endsWith('.pdf'))) {
  await access('dist' + rule.destination)
}
await access('dist/llms.txt')
const sitemap = await readFile('dist/sitemap.xml', 'utf8')
const locations = Array.from(sitemap.matchAll(/<loc>(.*?)<\/loc>/g), entry => entry[1])
const routes = ['/', ...vercel.rewrites.map(rule => rule.source).filter(path => !path.includes(':')), ...cases.map(name => '/' + name)]
assert.deepEqual(locations.sort(), routes.map(path => origin + path).sort())
