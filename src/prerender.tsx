import { projects } from '@/data/projects'
import { metadata } from '@/data/metadata'
import { renderToString } from 'react-dom/server'
import { App } from './App'
import { interfaceContent, siteContent as site } from '@/data/content'

export function render(page: keyof typeof interfaceContent.seo, language: 'pt' | 'en', id?: string) {
  const project = projects.find(p => p.id === id)
  const { name, description, path, image, url, alternates, locale, json } = metadata(page, language, project)
  const head = renderToString(<>
    <title>{name}</title>
    <meta name="description" content={description} />
    <link rel="canonical" href={url} />
    {alternates.map(({lang, href}) => <link key={lang} rel="alternate" hrefLang={lang} href={href} />)}
    <meta property="og:locale" content={locale} />
    <meta property="og:site_name" content={site.name} />
    <meta name="twitter:title" content={name} />
    <meta name="twitter:description" content={description} />
    <meta property="og:title" content={name} />
    <meta property="og:description" content={description} />
    <meta property="og:type" content="website" />
    <meta property="og:url" content={url} />
    <meta property="og:image" content={image} />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:image" content={image} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
  </>)
  const body = renderToString(<App initialPath={path} />)
  if (/<!--\$[!?]/.test(body)) throw Error('Incomplete render for ' + path)
  return { path, head, body, fallback: language === 'en' ? 'Enable JavaScript for interactive features.' : site.noScript.description }
}
