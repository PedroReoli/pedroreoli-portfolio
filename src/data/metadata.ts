import { projects, type Work } from './projects'
import { interfaceContent, siteContent as site } from './content'
import { localPath } from '@/context/paths'
import type { Language } from '@/types/content'

export type PageKey = keyof typeof interfaceContent.seo

export function metadata(page: PageKey, language: Language, project?: Work) {
  const base = site.routes[page] + (project ? '/' + project.id : '')
  const path = localPath(base, language)
  const { title, description } = project ? {title: project.title[language], description: project.summary[language]} : interfaceContent.seo[page][language]
  const heading = project?.seoTitle?.[language] ?? title
  const name = page === 'home' ? site.legalName + ' | ' + heading : heading + ' | ' + site.legalName
  const url = site.siteUrl + path
  const image = site.siteUrl + (project?.kind ? '/images/share/' + project.id + '.jpg' : site.defaultShareImage)
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Person', '@id': site.siteUrl + '/#person', name: site.legalName,
        alternateName: site.name, url: site.siteUrl, jobTitle: site.profile.jobTitle,
        knowsAbout: site.profile.knowsAbout, sameAs: [site.social.github, site.social.linkedin, site.social.huggingface] },
      { '@type': 'WebSite', name: site.name, url: site.siteUrl, inLanguage: ['pt-BR', 'en'], author: { '@id': site.siteUrl + '/#person' } },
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
  const alternates = page === 'notFound' ? [] : [
    { lang: 'pt-BR', href: site.siteUrl + base },
    { lang: 'en', href: site.siteUrl + localPath(base, 'en') },
    { lang: 'x-default', href: site.siteUrl + base },
  ]
  return {
    name, description, path, image, url, alternates,
    locale: language === 'pt' ? 'pt_BR' : 'en_US',
    json: JSON.stringify(schema).replaceAll('<', '\\u003c'),
  }
}
