import type { CVAnalysis } from '../types'

// Análisis de ejemplo para los tests
export const ANALYSIS: CVAnalysis = {
  cv_language: 'es',
  offer_language: 'es',
  score: 68,
  summary: 'Buen encaje técnico, pero el CV no menciona la nube.',
  strengths: ['5 años con Python', 'Experiencia con APIs REST'],
  missing_keywords: ['AWS', 'Docker'],
  suggested_changes: [
    {
      section: 'Perfil',
      current_text: 'Desarrollador con experiencia.',
      proposed_text: 'Desarrollador backend con 5 años en Python y APIs REST.',
      reason: 'Incluye las palabras clave principales de la oferta.',
    },
    {
      section: 'Habilidades',
      current_text: '',
      proposed_text: 'FastAPI · PostgreSQL · Git',
      reason: 'Agrupa las tecnologías para que el ATS las detecte.',
    },
  ],
  ats_tips: ['Usa un formato de una sola columna.', 'Evita tablas e imágenes.'],
}
