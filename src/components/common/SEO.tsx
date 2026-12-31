import { localPath } from '@/context/paths'
import { useEffect } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { siteContent, interfaceContent } from '@/data/content';

import type { Work } from '@/components/projects/WorkCover'

interface SEOProps {
  project?: Work
  pageKey: 'home' | 'projects' | 'media' | 'curriculum' | 'notFound';
}

export const SEO: React.FC<SEOProps> = ({ pageKey, project }) => {
  const { language } = useLanguage();

  useEffect(() => {
    const pageSeo = project ? { title: project.title[language], description: project.summary[language] } : interfaceContent.seo[pageKey][language];
    const pageTitle = pageKey === 'home'
      ? `${siteContent.legalName} | ${pageSeo.title}`
      : `${pageSeo.title} | ${siteContent.legalName}`;

    document.title = pageTitle;

    // Helper to set meta tag content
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

    setMeta('description', pageSeo.description);
    setMeta('og:title', pageTitle, true);
    setMeta('og:description', pageSeo.description, true);
    setMeta('twitter:title', pageTitle);
    setMeta('twitter:description', pageSeo.description);

    const canonicalPath = siteContent.routes[pageKey] + (project ? '/' + project.id : '');
    const image = siteContent.siteUrl + (project?.kind ? '/images/share/' + project.id + '.jpg' : siteContent.defaultShareImage);
    setMeta('og:image', image, true);
    setMeta('twitter:image', image);
    const fullUrl = siteContent.siteUrl + localPath(canonicalPath, language);
    document.querySelectorAll<HTMLLinkElement>('link[rel="alternate"][hreflang]').forEach(link => {
      link.href = siteContent.siteUrl + localPath(canonicalPath, link.hreflang === 'en' ? 'en' : 'pt')
    })
    setMeta('og:url', fullUrl, true);
    setMeta('twitter:url', fullUrl);

    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', fullUrl);
  }, [pageKey, language, project]);

  return null;
};
