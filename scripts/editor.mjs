import { createServer } from 'vite'
import { readFileSync, writeFileSync, mkdirSync, renameSync } from 'node:fs'
import { resolve } from 'node:path'
import { createHash } from 'node:crypto'
import sharp from 'sharp'
import { files, readContent, validate } from './content.mjs'

const origin = 'http://127.0.0.1:5188'
const revision = data => createHash('sha256').update(JSON.stringify(data)).digest('hex')
const paths = new Map(files.map(file => [resolve('content', file).replaceAll('\\', '/'), file]))
let draft = readContent()
const assets = new Map()

const server = await createServer({
  server: { host: '127.0.0.1', port: 5188, strictPort: true, cors: false, hmr: false },
  plugins: [{
    name: 'portfolio-editor',
    enforce: 'pre',
    load(id) {
      const file = paths.get(id.split('?')[0])
      if (file) return JSON.stringify(draft[file])
    },
    configureServer(vite) {
      vite.middlewares.use(async (req, res, next) => {
        if ('http://' + req.headers.host !== origin) return res.writeHead(403).end()
        const path = req.url.split('?')[0]
        if (path === '/editar') {
          res.setHeader('Content-Type', 'text/html;charset=utf-8')
          res.setHeader('X-Frame-Options', 'DENY')
          return res.end(readFileSync('scripts/editor.html'))
        }
        if (assets.has(path)) {
          res.setHeader('Content-Type', path.endsWith('.pdf') ? 'application/pdf' : 'image/webp')
          return res.end(assets.get(path))
        }
        if (path !== '/__content') return next()
        res.setHeader('Content-Type', 'application/json')
        res.setHeader('Cache-Control', 'no-store')
        try {
          const disk = readContent()
          if (req.method === 'GET') return res.end(JSON.stringify({ data: disk, revision: revision(disk) }))
          if (req.method !== 'POST' || req.headers.origin !== origin || req.headers['content-type'] !== 'application/json') return res.writeHead(403).end()
          const chunks = []
          let size = 0
          for await (const chunk of req) {
            size += chunk.length
            if (size > 16 * 1024 * 1024) throw Error('Arquivo muito grande')
            chunks.push(chunk)
          }
          const request = JSON.parse(Buffer.concat(chunks))
          if (request.revision !== revision(disk)) throw Error('Conteúdo alterado em outra janela. Recarregue antes de editar.')
          if (request.action === 'upload') {
            if (!['image', 'PT', 'EN'].includes(request.kind) || typeof request.file !== 'string') throw Error('Envio inválido')
            const raw = Buffer.from(request.file, 'base64')
            const pdf = ['PT','EN'].includes(request.kind)
            if (!pdf && !['png','jpeg','webp'].includes((await sharp(raw).metadata()).format)) throw Error('Use PNG, JPEG ou WebP')
            if (pdf && !raw.subarray(0,5).equals(Buffer.from('%PDF-'))) throw Error('PDF inválido')
            const bytes = pdf ? raw : await sharp(raw, { limitInputPixels: 32000000 }).rotate().resize({ width: 1920, withoutEnlargement: true }).webp({ quality: 88 }).toBuffer()
            const url = pdf ? '/resume/Pedro-Lucas-Reis-FullStack-AI-Engineer-' + request.kind + '.pdf' : '/uploads/' + revision(bytes.toString('base64')).slice(0,16) + '.webp'
            assets.set(url, bytes)
            return res.end(JSON.stringify({ url }))
          }
          if (!['save','preview'].includes(request.action)) throw Error('Ação inválida')
          const data = request.data
          validate(data, new Map([...assets].filter(([url]) => request.uploads?.includes(url))))
          if (request.action === 'save') {
            for (const [url, bytes] of assets) {
              if (!request.uploads?.includes(url)) continue
              if (!url.endsWith('.pdf') && !JSON.stringify(data).includes(url)) continue
              mkdirSync('public/uploads', { recursive: true })
              writeFileSync('public' + url, bytes)
            }
            for (const file of files) {
              if (revision(data[file]) === revision(disk[file])) continue
              const target = 'content/' + file
              writeFileSync(target + '.tmp', JSON.stringify(data[file], null, 2) + '\n')
              renameSync(target + '.tmp', target)
            }
            assets.clear()
          }
          draft = data
          vite.moduleGraph.invalidateAll()
          res.end(JSON.stringify({ revision: revision(readContent()) }))
        } catch (error) {
          res.statusCode = 400
          res.end(JSON.stringify({ error: error.message }))
        }
      })
    },
  }],
})
await server.listen()
console.log('Editor local disponível em ' + origin + '/editar')
