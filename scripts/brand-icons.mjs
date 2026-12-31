// node --experimental-strip-types scripts/brand-icons.mjs
import { monogram } from '../src/components/common/monogram.ts'
import sharp from 'sharp'
import { writeFile } from 'node:fs/promises'

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 100 100">
  <rect width="100" height="100" rx="22" fill="#090a0c"/>
  <path transform="translate(6 -2) skewX(-6)" fill="#ffc900" fill-rule="evenodd" d="${monogram}"/>
</svg>\n`
await writeFile('public/favicon.svg', svg)

const sizes = [16, 32, 48]
const frames = []
for (const size of [...sizes, 180, 192, 512]) {
  const frame = await sharp(Buffer.from(svg)).resize(size).png().toBuffer()
  if (sizes.includes(size)) frames.push(frame)
  if (size === 48) continue
  const filename = size === 180 ? 'apple-touch-icon' : 'favicon-' + size
  await writeFile('public/' + filename + '.png', frame)
}

// Diretório ICO com uma imagem PNG por resolução.
const header = Buffer.alloc(6 + frames.length * 16)
header.writeUInt16LE(1, 2)
header.writeUInt16LE(frames.length, 4)
let offset = header.length
frames.forEach((frame, index) => {
  const entry = 6 + index * 16
  header.writeUInt8(sizes[index], entry)
  header.writeUInt8(sizes[index], entry + 1)
  header.writeUInt16LE(1, entry + 4)
  header.writeUInt16LE(32, entry + 6)
  header.writeUInt32LE(frame.length, entry + 8)
  header.writeUInt32LE(offset, entry + 12)
  offset += frame.length
})
await writeFile('public/favicon.ico', Buffer.concat([header, ...frames]))
