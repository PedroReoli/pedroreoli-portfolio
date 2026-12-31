import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'
import projects from '../content/projectShowcase.json' with { type: 'json' }

await mkdir('dist/images/share', {recursive:true})
for (const project of projects.filter(p => p.kind)) {
  const screen = await sharp('public' + project.images[0].src).resize(760,450,{fit:'contain',background:'#101117'}).png().toBuffer()
  const words = project.name.replaceAll('&','&amp;').replaceAll('<','&lt;').split(' ')
  const label = Buffer.from(`<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
    <rect width="1200" height="630" fill="#090a0c"/>
    <g font-family="sans-serif" font-weight="bold" fill="#ffc900">
      <text x="46" y="115" font-size="28">pr. Pedro Reoli</text>
      ${words.map((w,i)=>`<text x="44" y="${297+i*58}" font-size="46" letter-spacing="-2" fill="white">${w}</text>`).join('')}
      <text x="46" y="536" font-size="21">pedroreis.vercel.app</text>
    </g>
  </svg>`)
  await sharp(label).composite([{input:screen,left:395,top:90}]).jpeg({quality:89}).toFile('dist/images/share/'+project.id+'.jpg')
}
