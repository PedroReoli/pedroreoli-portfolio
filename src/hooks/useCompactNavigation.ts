import { useSyncExternalStore } from 'react'

// Também cobre telefones em paisagem e tablets com entrada por toque.
export const compactQuery = '(max-width: 768px), (hover: none) and (pointer: coarse)'

function subscribe(notify: () => void) {
  const media = matchMedia(compactQuery)
  media.addEventListener('change', notify)
  return () => media.removeEventListener('change', notify)
}

export function useCompactNavigation() {
  return useSyncExternalStore(subscribe, () => matchMedia(compactQuery).matches, () => false)
}
