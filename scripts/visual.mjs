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
          const portrait = page.locator('img.hero-portrait')
          await portrait.evaluate(el => el.decode())
          assert.equal(await page.locator('#hero canvas').count(), 0)
          const size = await portrait.boundingBox()
          assert.ok(Math.abs(size.width - size.height) < 1, "Retrato sem distorção")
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
    if (touch) await verifyTouchGallery(page)
    if (width === 1366 || width === 412) await verifyPortrait(page)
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
  const portrait = page.locator('img.hero-portrait')
  await portrait.evaluate(el => el.decode())
  const bounds = await portrait.boundingBox()
  await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height * .4)
  await page.mouse.click(bounds.x + bounds.width / 2, bounds.y + bounds.height * .4)
  await page.waitForTimeout(600)
  assert.deepEqual(await portrait.boundingBox(), bounds)
  assert.equal(await page.locator('#hero [data-caught], #hero[data-caught]').count(), 0)
  assert.equal(await portrait.evaluate(el => el.getAnimations().length), 0)

  // A vitrine sobe sobre a capa. O retrato em si permanece estático.
  const projects = page.locator('.spotlight')
  const initial = await projects.boundingBox()
  const scroll = async top => page.evaluate(async y => {
    window.scrollTo({ top: y, behavior: 'instant' })
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  }, top)
  await scroll(initial.y * .45)
  const rise = initial.y - (await projects.boundingBox()).y
  assert.ok(rise > 0 && bounds.y - (await portrait.boundingBox()).y < rise * .5, 'Parallax na entrada de Projetos')
  await scroll(0)
  assert.ok(Math.abs((await portrait.boundingBox()).y - bounds.y) < 1, 'A capa retorna ao ponto inicial')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await scroll(initial.y * .45)
  assert.ok(Math.abs(bounds.y - (await portrait.boundingBox()).y - await page.evaluate(() => scrollY)) < 1)
}

async function verifyTouchGallery(page) {
  await page.goto('https://portfolio.test/')
  const section = page.locator('.spotlight')
  await section.evaluate(node => node.scrollIntoView({ behavior: 'instant' }))
  const featured = projects.filter(project => project.kind)
  const session = await page.context().newCDPSession(page)
  try {
    for (const [index, project] of featured.entries()) {
      await section.locator('.spot-slide:not([hidden]) h3').getByText(project.title.pt, {exact: true}).waitFor()
      const thumbs = section.locator('.spot-thumbs button')
      assert.equal(await thumbs.count(), project.images.length)
      const fits = await thumbs.evaluateAll(buttons => buttons.every(button => {
        const rect = button.getBoundingClientRect()
        return rect.width >= 44 && rect.height >= 44 && rect.left >= 0 && rect.right <= innerWidth
      }))
      assert(fits, 'Área de toque das miniaturas de ' + project.id)
      await thumbs.last().tap()
      await section.locator('.spot-thumbs button:last-child[aria-pressed=true]').waitFor()
      if (index === 0) {
        const photo = section.locator('.spot-photo')
        await photo.locator('button').tap()
        const modal = section.locator('.project-modal[open]')
        await modal.locator('.project-modal__close').tap()
        await modal.waitFor({state: 'hidden'})
        await photo.evaluate(node => node.scrollIntoView({block: 'center', behavior: 'instant'}))
        const box = await photo.boundingBox()
        const point = fraction => ({ x: box.x + box.width * fraction, y: box.y + box.height / 2 })
        await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point(.8)] })
        for (const fraction of [.65, .5, .35, .2]) {
          await page.waitForTimeout(45)
          await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [point(fraction)] })
        }
        await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
        await page.waitForTimeout(350)
      } else {
        await section.locator('.scene-controls button').last().tap()
      }
    }
    await section.locator('.spot-quick').tap()
    const dialog = section.locator('.spot-dialog[open]')
    await dialog.evaluate(node => { node.scrollTop = node.scrollHeight })
    await dialog.locator('button').tap()
    await dialog.waitFor({ state: 'hidden' })
  } finally {
    await session.detach()
  }
}
