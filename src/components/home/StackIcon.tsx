import { siMysql, siN8n, siTanstack } from 'simple-icons'
import { ChartNoAxesCombined, BookOpenText, GitFork, ScanSearch } from 'lucide-react'
import { Icon } from '@/components/common/Icon'
import type { TechnologyTool } from '@/types/content'

const brands = new Map([
  ['TanStack Query', siTanstack],
  ['MySQL', siMysql],
  ['n8n · Zapier · Make', siN8n],
])
const symbols = new Map([
  ['Evals · Jev', <ChartNoAxesCombined/>],
  ['RAG', <BookOpenText/>],
  ['Bancos vetoriais e em grafo', <GitFork/>],
  ['Embeddings · Reranking', <ScanSearch/>],
])
const colors: Record<string, string> = {
  react: '#61dafb', typescript: '#549ef8', nextjs: '#fff', angular: '#ff466e',
  tailwind: '#38bdf8', vue: '#42b883', nodejs: '#7ec667', nestjs: '#ff4569',
  csharp: '#bd91ff', python: '#ffda58', postgresql: '#689fc9', go: '#00add8',
  supabase: '#3ecf8e', lambda: '#ff9900', 'api-gateway': '#db89ff',
  tauri: '#24c8db', git: '#f05133', pytorch: '#ff6845', 'hugging-face': '#ffcc4d',
  playwright: '#55ce62',
}

export default function StackIcon({ tool }: { tool: TechnologyTool }) {
  const brand = brands.get(tool.name)
  const symbol = symbols.get(tool.name)
  const color = brand ? '#' + brand.hex : symbol ? undefined : colors[tool.icon]
  return <span className="stack-icon" style={{ color }} aria-hidden="true">
    {brand ? <svg viewBox="0 0 24 24" fill="currentColor"><path d={brand.path}/></svg>
      : symbol ?? <Icon name={tool.icon} image={tool.image} size={26}/>}
  </span>
}
