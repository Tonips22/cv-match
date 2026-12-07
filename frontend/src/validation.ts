// Reglas de validación del formulario (las mismas que aplica el backend).
// Validar también en el navegador da respuesta inmediata al usuario,
// pero el backend vuelve a validar: nunca hay que fiarse solo del navegador.

import { MAX_OFFER_CHARS, MAX_PDF_BYTES, MIN_OFFER_CHARS } from './types'

/** Devuelve un mensaje de error si el archivo no es válido, o null si es correcto. */
export function validateFile(file: File): string | null {
  const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
  if (!isPdf) return 'Solo se aceptan archivos PDF.'
  if (file.size > MAX_PDF_BYTES) return 'El PDF es demasiado grande. El tamaño máximo es 5 MB.'
  return null
}

/** Explica qué falta para poder enviar, o null si el formulario está listo. */
export function missingRequirement(file: File | null, offer: string): string | null {
  const length = offer.trim().length
  if (!file) return 'Sube tu currículum en PDF.'
  if (length < MIN_OFFER_CHARS) {
    return `Pega la oferta completa (faltan ${MIN_OFFER_CHARS - length} caracteres).`
  }
  if (length > MAX_OFFER_CHARS) return 'La oferta supera los 15.000 caracteres.'
  return null
}

/** 1536000 -> "1,5 MB" */
export function formatSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`
}
