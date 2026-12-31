import details from '@content/projectCases.json'
import type { LocalizedString } from '@/types/content'

type Step = { label: LocalizedString; text: LocalizedString }
export type CaseDetail = {
  field: LocalizedString
  status: LocalizedString
  headline: LocalizedString
  role: LocalizedString
  highlights: Step[]
  reference: LocalizedString
  measures: { value: string; label: LocalizedString }[]
  architecture: Step[]
}

export const caseDetails: Record<string, CaseDetail> = details
