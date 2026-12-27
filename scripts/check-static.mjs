import projects from '../content/projectShowcase.json' with { type: 'json' }
import assert from 'node:assert/strict'
import { readFile, access } from 'node:fs/promises'
import { JSDOM } from 'jsdom'
import sharp from 'sharp'
import site from '../content/siteContent.json' with { type: 'json' }
import vercel from '../vercel.json' with { type: 'json' }

const origin = site.siteUrl
for (const name of ['index', 'projetos', 'curriculo', 'midia-blog', 'en', 'en/projetos', 'en/curriculo', 'en/midia-blog', '404']) {
  const path = name === 'index' ? '/' : '/' + name
  const prefix = name.startsWith('en') ? '/en' : ''
  const base = path.slice(prefix.length) || '/'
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
    assert.equal(document.querySelectorAll('.work-list .work-details').length, projects.length)
    assert.equal(document.querySelectorAll('.work-list .scene-cut:not([hidden])').length, 1)
    const img = single('.work-cover img')
    assert.equal(img.srcset, single('link[as=image]').getAttribute('imagesrcset'))
    assert.equal(img.getAttribute('fetchpriority'), 'high')
    for (const source of img.srcset.split(', ')) await access('dist' + source.split(' ')[0])
  }
  assert(single('h1').textContent.trim())
  assert(single('title').textContent)
  assert(single('noscript').textContent)
  assert.equal(single('link[rel=canonical]').href, origin + path)
  assert.equal(single('meta[property="og:url"]').content, origin + path)
  assert.equal(single('meta[property="og:image"]').content, origin + site.defaultShareImage)
  assert.equal(document.querySelectorAll('link[as=image]').length, ['/', '/projetos'].includes(base) ? 1 : 0)
  const graph = JSON.parse(single('script[type="application/ld+json"]').textContent)['@graph']
  if (base === '/projetos') {
    const list = graph.pop()
    assert.equal(list['@type'], 'ItemList')
    assert.deepEqual(list.itemListElement.map(entry => entry.item.name), projects.map(p => p.title[prefix ? 'en' : 'pt']))
  }
  assert.deepEqual(graph.map(node => node['@type']), ['Person', 'WebSite'])
  for (const href of ['/projetos', '/midia-blog', '/curriculo']) assert(document.querySelector('a[href="' + prefix + href + '"]'))
  for (const link of document.querySelectorAll('a[download]')) await access('dist' + link.pathname)
  assert.doesNotMatch(html, /wa\.me\/|[—–]/)
}
const { width, height } = await sharp('dist' + site.defaultShareImage).metadata()
assert.deepEqual([width, height], [1200, 630])
assert.deepEqual(vercel.rewrites.map(rule => rule.source).sort(), ['/curriculo', '/en', '/en/curriculo', '/en/midia-blog', '/en/projetos', '/midia-blog', '/projetos'])
assert.equal(vercel.trailingSlash, false)
assert.match(vercel.redirects.find(rule => rule.source === '/resume/Pedro_Lucas_Reis_Fullstack.pdf').destination, /-EN.pdf$/)
for (const rule of vercel.redirects.filter(rule => rule.destination.endsWith('.pdf'))) {
  await access('dist' + rule.destination)
}
await access('dist/llms.txt')
const sitemap = await readFile('dist/sitemap.xml', 'utf8')
const locations = Array.from(sitemap.matchAll(/<loc>(.*?)<\/loc>/g), entry => entry[1])
const routes = ['/', ...vercel.rewrites.map(rule => rule.source)]
assert.deepEqual(locations.sort(), routes.map(path => origin + path).sort())
