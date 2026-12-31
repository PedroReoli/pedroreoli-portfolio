import { ArrowUpRight } from 'lucide-react'
import { useEffect } from 'react'
import projects from '@content/projectShowcase.json'
import { interfaceContent } from '@/data/content'
import { useLanguage } from '@/context/LanguageContext'
import { useRouter } from '@/context/RouterContext'
import { SEO } from '@/components/common/SEO'
import { WorkCover, WorkTags } from '@/components/projects/WorkCover'

const categories = interfaceContent.projectCategories
const filters = [...categories.items,
  {id:'saas',label:{pt:'SaaS',en:'SaaS'}},
  {id:'desktop',label:{pt:'Desktop',en:'Desktop'}},
  {id:'automacao',label:{pt:'Automação',en:'Automation'}},
  {id:'corporativo',label:{pt:'Experiência profissional',en:'Professional experience'}},
]

export function ProjectsPage() {
  const { language, href } = useLanguage()
  const { searchParams, setSearchParam } = useRouter()
  const type = searchParams.get('foco') ?? searchParams.get('tipo')
  const category = filters.find(item => item.id === type)?.id ?? 'todos'
  const list = projects.filter(p => category === 'todos' || p.categories.includes(category))
  const pt = language === 'pt'
  useEffect(() => {
    const target = location.hash.slice(1)
    const linked = projects.find(p => target.startsWith(p.id + '-'))
    if (linked) document.getElementById(linked.id)?.scrollIntoView?.({behavior:'instant'})
  }, [])
  return <div className="catalog shell">
    <SEO pageKey="projects" />
    <header>
      <h1>{interfaceContent.projectsPage[language].title}<span aria-hidden="true">.</span></h1>
      <p>{pt ? 'De um editor de propostas a uma cidade para agentes de IA. Explore os produtos, as interfaces e as decisões de engenharia.' : 'From a proposal editor to a city for AI agents. Explore the products, interfaces and engineering decisions.'}</p>
    </header>
    <div className="work-filters" role="group" aria-label={categories.label[language]}>
      {filters.map(item => <button key={item.id} aria-pressed={category === item.id}
        onClick={() => setSearchParam('foco', item.id)}>{item.label[language]}</button>)}
      <span aria-live="polite">{list.length} / {projects.length}</span>
    </div>
    <div className="catalog-list">
      {list.map((p, index) => <article id={p.id} key={p.id} data-product={p.id} className={p.kind ? 'catalog-feature' : 'catalog-row'}>
        {p.kind && <WorkCover project={p} priority={!index}/>}
        <div className="catalog-copy">
          {p.kind && <div className="product-type">{p.kind[language]} <span> / {p.status?.[language]}</span></div>}
          <h2><a href={href('/projetos/' + p.id)}>{p.title[language]} <ArrowUpRight aria-hidden="true"/></a></h2>
          <p>{p.summary[language]}</p>
          <WorkTags project={p}/>
          {p.kind && <div className="product-ctas">
            <a href={href('/projetos/' + p.id)}>{pt ? 'Ver case' : 'View case'} ↗</a>
            {p.links[0] && <a href={p.links[0].href} target="_blank" rel="noreferrer">{p.links[0].label[language]} ↗</a>}
            {p.id === 'propose' && <a href={href('/projetos/propose#video')}>{pt ? 'Assistir' : 'Watch'}</a>}
          </div>}
        </div>
      </article>)}
    </div>
  </div>
}
