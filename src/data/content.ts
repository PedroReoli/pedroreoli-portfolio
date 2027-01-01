import siteContentRaw from '@content/siteContent.json';
import interfaceContentRaw from '@content/interfaceContent.json';
import homeContentRaw from '@content/homeContent.json';
import projectsContentRaw from '@content/projectsContent.json';
import mediaContentRaw from '@content/mediaContent.json';
import technologyContentRaw from '@content/technologyContent.json';

import type {
  SiteContent,
  InterfaceContent,
  HomeContent,
  ProjectsContent,
  MediaContent,
  TechnologyContent,
  Language,
  LocalizedString,
} from '@/types/content';

export const siteContent: SiteContent = siteContentRaw;
export const interfaceContent: InterfaceContent = interfaceContentRaw;
export const homeContent: HomeContent = homeContentRaw;
export const projectsContent: ProjectsContent = projectsContentRaw;
export const mediaContent: MediaContent = mediaContentRaw;
export const technologyContent = technologyContentRaw as TechnologyContent;

export function getLocalized(item: LocalizedString, lang: Language): string {
  if (!item) return '';
  return lang === 'en' ? item.en : item.pt;
}
