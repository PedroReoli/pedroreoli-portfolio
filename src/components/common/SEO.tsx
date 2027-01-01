import { metadata, type PageKey } from '@/data/metadata'
import { useEffect } from 'react';
import { useLanguage } from '@/context/LanguageContext';

import type { Work } from '@/data/projects'

interface SEOProps {
  project?: Work
  pageKey: PageKey;
}

export const SEO: React.FC<SEOProps> = ({ pageKey, project }) => {
  const { language } = useLanguage();

  useEffect(() => {
    const { name, description, image, url, alternates, locale, json } = metadata(pageKey, language, project)
    document.title = name

    const setMeta = (nameOrProperty: string, content: string, isProperty = false) => {
      const selector = isProperty ? `meta[property="${nameOrProperty}"]` : `meta[name="${nameOrProperty}"]`;
      let element = document.querySelector(selector) as HTMLMetaElement | null;
      if (!element) {
        element = document.createElement('meta');
        if (isProperty) {
          element.setAttribute('property', nameOrProperty);
        } else {
          element.setAttribute('name', nameOrProperty);
        }
        document.head.appendChild(element);
      }
      element.setAttribute('content', content);
    };

    setMeta('description', description);
    setMeta('og:title', name, true);
    setMeta('og:description', description, true);
    setMeta('twitter:title', name);
    setMeta('twitter:description', description);

    setMeta('og:locale', locale, true)
    setMeta('og:image', image, true)
    setMeta('twitter:image', image)
    setMeta('og:url', url, true)
    setMeta('twitter:url', url)
    const links = document.querySelectorAll<HTMLLinkElement>('link[rel="alternate"][hreflang]')
    links.forEach(link => {
      if (!alternates.some(item => item.lang === link.hreflang)) link.remove()
    })
    for (const { lang, href } of alternates) {
      const link = document.querySelector<HTMLLinkElement>(`link[hreflang="${lang}"]`) ?? document.createElement('link')
      link.rel = 'alternate'
      link.hreflang = lang
      link.href = href
      if (!link.isConnected) document.head.appendChild(link)
    }
    const schema = document.head.querySelector('script[type="application/ld+json"]') ?? document.createElement('script')
    schema.setAttribute('type', 'application/ld+json')
    if (schema.textContent !== json) schema.textContent = json
    if (!schema.isConnected) document.head.appendChild(schema)

    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', url);
  }, [pageKey, language, project]);

  return null;
};
