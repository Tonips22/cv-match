// Rango de la puntuación: 0-49 baja, 50-74 media, 75-100 alta
export type ScoreLevel = 'baja' | 'media' | 'alta'

export function scoreLevel(score: number): ScoreLevel {
  if (score >= 75) return 'alta'
  if (score >= 50) return 'media'
  return 'baja'
}
