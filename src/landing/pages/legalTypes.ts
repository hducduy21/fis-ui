import type { Lang } from '../../data/copy'

export interface LegalSection {
  id: string
  heading: string
  paragraphs?: string[]
  items?: string[]
}

export interface LegalDoc {
  title: string
  intro: string
  lastUpdated: string
  sections: LegalSection[]
}

export type LegalDocs = Record<Lang, LegalDoc>

export const LEGAL_UPDATED = '2026-12-19'
