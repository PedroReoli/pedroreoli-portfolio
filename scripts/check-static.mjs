import assert from 'node:assert/strict'
import { readFile, access } from 'node:fs/promises'
import { JSDOM } from 'jsdom'
import sharp from 'sharp'
import site from '../content/siteContent.json' with { type: 'json' }
import vercel from '../vercel.json' with { type: 'json' }

const origin = site.siteUrl
for (const name of ['index', 'projetos', 'curriculo', 'midia-blog', '404']) {
  const path = name === 'index' ? '/' : '/' + name
  const html = await readFile('dist/' + name + '.html', 'utf8')
  const { document } = new JSDOM(html, { url: origin + path }).window
  const single = selector => {
    const matches = document.querySelectorAll(selector)
    assert.equal(matches.length, 1, path + ' ' + selector)
    return matches[0]
  }
  assert(single('h1').textContent.trim())
  assert(single('title').textContent)
  assert(single('noscript').textContent)
  assert.equal(single('link[rel=canonical]').href, origin + path)
  assert.equal(single('meta[property="og:url"]').content, origin + path)
  assert.equal(single('meta[property="og:image"]').content, origin + site.defaultShareImage)
  assert.equal(document.querySelectorAll('link[as=image]').length, path === '/' ? 1 : 0)
  const graph = JSON.parse(single('script[type="application/ld+json"]').textContent)['@graph']
  assert.deepEqual(graph.map(node => node['@type']), ['Person', 'WebSite'])
  for (const href of ['/projetos', '/midia-blog', '/curriculo']) assert(document.querySelector('a[href="' + href + '"]'))
  for (const link of document.querySelectorAll('a[download]')) await access('dist' + link.pathname)
  assert.doesNotMatch(html, /wa\.me\/|[—–]/)
}
const { width, height } = await sharp('dist' + site.defaultShareImage).metadata()
assert.deepEqual([width, height], [1200, 630])
assert.deepEqual(vercel.rewrites.map(rule => rule.source).sort(), ['/curriculo', '/midia-blog', '/projetos'])
for (const rule of vercel.redirects.filter(rule => rule.destination.endsWith('.pdf'))) {
  await access('dist' + rule.destination)
}
await access('dist/llms.txt')
