import { TriangleAlert } from 'lucide-react'

/** "en" -> "inglés", usando la API de internacionalización del navegador. */
function languageName(code: string): string {
  try {
    return new Intl.DisplayNames(['es'], { type: 'language' }).of(code) ?? code
  } catch {
    return code // código no reconocido: lo mostramos tal cual
  }
}

interface Props {
  cvLanguage: string
  offerLanguage: string
}

/** Aviso cuando el CV y la oferta están en idiomas distintos. Si coinciden, no muestra nada. */
export function LanguageNotice({ cvLanguage, offerLanguage }: Props) {
  if (cvLanguage.toLowerCase() === offerLanguage.toLowerCase()) return null

  const cv = languageName(cvLanguage)
  const offer = languageName(offerLanguage)

  return (
    <div
      role="note"
      className="flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"
    >
      <TriangleAlert className="mt-0.5 size-5 shrink-0 text-amber-500" aria-hidden />
      <div>
        <p className="font-semibold">
          Tu CV está en {cv} y la oferta en {offer}.
        </p>
        <p className="mt-1 text-amber-800">
          Te recomendamos adjuntar tu currículum en {offer}: los filtros ATS buscan las palabras
          exactas de la oferta. Las propuestas y palabras clave de este análisis están en {cv} para
          que puedas usarlas en tu CV actual.
        </p>
      </div>
    </div>
  )
}
