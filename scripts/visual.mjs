import projects from '../content/projectShowcase.json' with { type: 'json' }
import { chromium } from 'playwright-core'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH })
const errors = new Set()
await mkdir('output/visual', { recursive: true })
try {
  for (const [width,height] of [[320,568],[375,667],[390,560],[412,823],[768,1024],[667,375],[844,390],[1366,768],[1440,900],[1920,1080]]) {
    const touch = width < 1000
    const page = await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch,reducedMotion:'reduce'})
    page.on('pageerror', e => errors.add(e.message))
    await page.route('**/*', route => {
      const url = new URL(route.request().url())
      if (url.hostname !== 'portfolio.test') return route.abort()
      const path = url.pathname
      return route.fulfill({path:'dist'+(path==='/'?'/index.html':path.includes('.')?path:path+'.html')})
    })
    const cases = [320,412,768,1366].includes(width) ? projects.map(p => '/projetos/' + p.id) : []
    for (const path of ['/', '/projetos', '/curriculo', '/midia-blog', '/en', ...cases]) {
      await page.goto('https://portfolio.test'+path)
      await page.evaluate(()=>document.fonts.ready)
      if (path === '/' || path === '/en') {
        const gap = await page.evaluate(() => {
          const last = document.querySelector('#metodo li:last-child').getBoundingClientRect()
          return document.querySelector('#proposito').getBoundingClientRect().top - last.bottom
        })
        if (gap < -1) errors.add(width + path + ' método invade a seção seguinte')
      }
      const sections = path==='/' ? ['#hero','#sobre','#projetos-selecionados','#stack','#experiencia','#metodo'] : ['h1']
      for (const selector of sections) {
        const section = page.locator(selector).first()
        if (selector.startsWith('#')) await section.evaluate(e=>e.scrollIntoView({behavior:'instant'}))
        await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
        const key = width+'-'+(path.slice(1).replaceAll('/','-')||selector.slice(1))
        const overflow = await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
        if (overflow>1) errors.add(key+' excede a largura em '+overflow+'px')
        if (selector==='#hero') {
          const portrait = page.locator('[data-portrait] .hero-portrait')
          await portrait.waitFor({ state: 'visible', timeout: 5000 })
          const photo = await portrait.evaluate(el => [el.width, getComputedStyle(el).animationName, getComputedStyle(el).opacity])
          assert.deepEqual(photo, [width < 761 ? 480 : 960, 'none', '1'])
          const bottom = await page.locator('.hero__actions-group').evaluate(e=>e.getBoundingClientRect().bottom)
          if (bottom>height) errors.add(key+' ações abaixo da dobra')
        }
        if (touch && selector==='#projetos-selecionados' && width>height) {
          const link = await section.locator('.project-selector a').boundingBox()
          if (!link || link.y+link.height>height || link.y<50) errors.add(key+' link fora da tela')
        }
        if (touch && selector.startsWith('#') && !['#hero','#metodo'].includes(selector) && !(await section.locator('.swipe-hint').first().isVisible())) errors.add(key+' sem dica')
        await page.screenshot({path:'output/visual/'+key+'.png'})
      }
    }
    if (width === 1366) await verifyPortrait(page)
    await page.close()
    console.log(width,height,[...errors])
  }
  assert.deepEqual([...errors],[])
} finally {
  await browser.close()
}

async function verifyPortrait(page) {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('https://portfolio.test/')
  await page.locator('[data-portrait]').waitFor()
  await page.waitForTimeout(2100)
  const portrait = page.locator('.hero-portrait')
  const { x, y, width } = await portrait.boundingBox()
  const move = (u, v) => page.mouse.move(x + width * u, y + width * v)
  const eyes = () => portrait.evaluate(canvas =>
    canvas.getContext('2d').getImageData(325, 308, 220, 45).data.join(','))
  const neutral = await eyes()
  await move(-.1, .3)
  await page.waitForTimeout(100)
  const left = await eyes()
  await move(1, .3)
  await page.waitForTimeout(100)
  assert.ok(left !== await eyes(), 'O olhar acompanha o mouse')
  const caught = page.locator('.hero[data-caught]')
  const capture = async () => {
    await move(.46, .4)
    await caught.waitFor({timeout: 2000})
    assert.equal(await caught.evaluate(el => getComputedStyle(el).cursor), 'none')
  }
  await capture()
  await caught.waitFor({state:'detached', timeout:1500})
  await move(.9, .8)
  await page.waitForTimeout(2700)
  await capture()
  await page.keyboard.press('Escape')
  assert.equal(await caught.count(), 0)
  await page.mouse.click(x + width * .45, y + width * .44)
  await page.waitForTimeout(215)
  assert.ok(neutral !== await eyes(), 'O clique no rosto ativa a piscada')
  await page.waitForTimeout(650)
  assert.ok(neutral === await eyes(), 'O retrato volta à expressão de repouso')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await move(.1, .3)
  await move(.46, .4)
  await page.waitForTimeout(500)
  assert.equal(await caught.count(), 0)
  assert.ok(neutral === await eyes(), 'Movimento reduzido mantém os olhos em repouso')
}
