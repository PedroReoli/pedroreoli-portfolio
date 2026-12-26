import type { Language } from '@/types/content'

export const isEnglish = (path: string) => /^\/en(?:\/|$)/.test(path)
export const basePath = (path: string) => path.replace(/^\/en(?=\/|$)/, '') || '/'

export function localPath(path: string, language: Language) {
  if (!path.startsWith('/') || language === 'pt' || isEnglish(path)) return path
  return '/en' + path.replace(/^\/(?=[?#]|$)/, '').replace(/^\/notas(?=#|$)/, '/midia-blog')
}
