import catalog from '@content/projectShowcase.json'
import type { LocalizedString as Text } from '@/types/content'

export type ProjectImage = {
  src: string
  alt: Text
  thumbnail?: string
  variants?: { src: string; width: number }[]
}

export type Work = {
  id: string
  name: string
  title: Text
  seoTitle?: Text
  categories: string[]
  summary: Text
  problem: Text
  contribution: Text
  stack: Text
  evaluation?: Text
  note?: Text
  flow?: Text
  links: { href: string; label: Text }[]
  images: ProjectImage[]
  kind?: Text
  status?: Text
  logo?: string
  phone?: string
}

export const projects: Work[] = catalog
export const featured = projects.filter(project => project.kind)
export const projectById = (id: string) => projects.find(project => project.id === id)
