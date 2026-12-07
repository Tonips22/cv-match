import type { CVAnalysis, Language } from './types'

const GENERIC_ERROR = 'No se ha podido conectar con el servidor. Inténtalo de nuevo.'

/**
 * Envía el CV y la oferta al backend y devuelve el análisis.
 * Si algo falla, lanza un Error cuyo mensaje se puede mostrar tal cual al usuario.
 */
export async function analyzeCV(cv: File, jobOffer: string, language: Language = 'es'): Promise<CVAnalysis> {
  // FormData = el formato que usa un <form> para enviar archivos
  const form = new FormData()
  form.append('cv', cv)
  form.append('job_offer', jobOffer)
  form.append('language', language)

  let response: Response
  try {
    // Ruta relativa: en desarrollo, el proxy de Vite la reenvía al backend
    response = await fetch('/api/analyze', { method: 'POST', body: form })
  } catch {
    throw new Error(GENERIC_ERROR) // sin red o backend apagado
  }

  if (!response.ok) {
    // El backend responde los errores como {"detail": "mensaje en español"}
    const body = await response.json().catch(() => null)
    const detail = typeof body?.detail === 'string' ? body.detail : GENERIC_ERROR
    throw new Error(detail)
  }

  return response.json()
}
