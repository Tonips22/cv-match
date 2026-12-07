// Tipos del análisis. Son el "espejo" en TypeScript de backend/app/schemas.py.
// Si cambias uno, cambia el otro.

export interface SuggestedChange {
  section: string
  current_text: string // vacío si se propone añadir algo nuevo
  proposed_text: string
  reason: string
}

// Idiomas en los que se puede pedir el análisis
export type Language = 'es' | 'en'

export interface CVAnalysis {
  cv_language: string // código ISO 639-1 del CV, p. ej. "es"
  offer_language: string // código ISO 639-1 de la oferta
  score: number // 0-100
  summary: string
  strengths: string[]
  missing_keywords: string[]
  suggested_changes: SuggestedChange[]
  ats_tips: string[]
}

// Límites de entrada (los mismos que en el backend)
export const MAX_PDF_BYTES = 5 * 1024 * 1024
export const MIN_OFFER_CHARS = 50
export const MAX_OFFER_CHARS = 15_000
