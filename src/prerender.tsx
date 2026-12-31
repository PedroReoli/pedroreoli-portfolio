import projects from '@content/projectShowcase.json'
import { localPath } from '@/context/paths'
import { renderToString } from 'react-dom/server'
import { App } from './App'
import { interfaceContent, siteContent as site } from '@/data/content'

export function render(page: keyof typeof interfaceContent.seo, language: 'pt' | 'en', id?: string) {
  const project = projects.find(p => p.id === id)
  const base = site.routes[page] + (project ? '/' + project.id : '')
  const path = localPath(base, language)
  const { title, description } = project ? {title: project.title[language], description: project.summary[language]} : interfaceContent.seo[page][language]
  const name = page === 'home' ? site.legalName + ' | ' + title : title + ' | ' + site.legalName
  const url = site.siteUrl + path
  const image = site.siteUrl + (project?.kind ? '/images/share/' + project.id + '.jpg' : site.defaultShareImage)
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Person', '@id': site.siteUrl + '/#person', name: site.legalName,
        alternateName: site.name, url: site.siteUrl, jobTitle: site.profile.jobTitle,
        knowsAbout: site.profile.knowsAbout, sameAs: [site.social.github, site.social.linkedin, site.social.huggingface] },
      { '@type': 'WebSite', name: site.name, url: site.siteUrl, author: { '@id': site.siteUrl + '/#person' } },
      ...(project ? [{
        '@type': project.kind ? 'SoftwareApplication' : 'CreativeWork',
        name: title, description, image, url, inLanguage: language,
        author: { '@id': site.siteUrl + '/#person' },
      }, {
        '@type': 'BreadcrumbList',
        itemListElement: [site.siteUrl + localPath('/projetos', language), url].map((item, i) => ({
          '@type': 'ListItem', position: i+1, item, name: i ? title : interfaceContent.projectsPage[language].title,
        })),
      }] : page === 'projects' ? [{
        '@type': 'ItemList', name: title, numberOfItems: projects.length,
        itemListElement: projects.map((project, index) => ({
          '@type': 'ListItem', position: index + 1,
          item: {
            '@type': 'CreativeWork', name: project.title[language],
            description: project.summary[language], inLanguage: language,
            author: { '@id': site.siteUrl + '/#person' },
            url: url + '/' + project.id,
          },
        })),
      }] : []),
    ],
  }
  const head = renderToString(<>
    <title>{name}</title>
    <meta name="description" content={description} />
    <link rel="canonical" href={url} />
    {page !== 'notFound' && <>
      <link rel="alternate" hrefLang="pt-BR" href={site.siteUrl + base} />
      <link rel="alternate" hrefLang="en" href={site.siteUrl + localPath(base, 'en')} />
      <link rel="alternate" hrefLang="x-default" href={site.siteUrl + base} />
    </>}
    <meta property="og:title" content={name} />
    <meta property="og:description" content={description} />
    <meta property="og:type" content="website" />
    <meta property="og:url" content={url} />
    <meta property="og:image" content={image} />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:image" content={image} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replaceAll('<', '\\u003c') }} />
  </>)
  const body = renderToString(<App initialPath={path} />)
  if (/<!--\$[!?]/.test(body)) throw Error('Incomplete render for ' + path)
  return { path, head, body, fallback: language === 'en' ? 'Enable JavaScript for interactive features.' : site.noScript.description }
}
