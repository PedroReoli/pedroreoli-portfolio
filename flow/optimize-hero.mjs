import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const images = new URL('../public/images/', import.meta.url)
const hero = new URL('./hero-bg.png', import.meta.url)
await sharp(fileURLToPath(hero)).png({ palette: true, effort: 10 }).toFile(fileURLToPath(new URL('hero-bg.png', images)))
await sharp(fileURLToPath(hero)).webp({ quality: 88, effort: 6 }).toFile(fileURLToPath(new URL('hero-bg-1672.webp', images)))

const cover = new URL('../public/portfolio-autocom3/prints-16x9/sistema-faturamento-mensal.png', import.meta.url)
for (const width of [480, 800, 1280, 1920]) {
  await sharp(fileURLToPath(cover)).resize(width).webp({ quality: 88, effort: 6 })
    .toFile(fileURLToPath(new URL('autocom3-' + width + '.webp', images)))
}
