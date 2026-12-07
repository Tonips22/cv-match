import { Languages } from 'lucide-react'
import type { Language } from '../types'

const OPTIONS: { value: Language; label: string }[] = [
  { value: 'es', label: 'Español' },
  { value: 'en', label: 'English' },
]

interface Props {
  value: Language
  onChange: (language: Language) => void
  disabled?: boolean
}

/**
 * Control segmentado para elegir el idioma del análisis.
 * Usa role="radiogroup" + role="radio": así los lectores de pantalla lo
 * anuncian como "elige una opción" y los tests pueden encontrarlo por su rol.
 */
export function LanguageSelector({ value, onChange, disabled = false }: Props) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <span id="language-label" className="flex items-center gap-1.5 text-sm font-medium text-slate-600">
        <Languages className="size-4" aria-hidden />
        Idioma del análisis
      </span>
      <div
        role="radiogroup"
        aria-labelledby="language-label"
        className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1"
      >
        {OPTIONS.map((option) => {
          const selected = option.value === value
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={selected}
              disabled={disabled}
              onClick={() => onChange(option.value)}
              className={`rounded-lg px-4 py-1.5 text-sm font-medium transition disabled:cursor-not-allowed ${
                selected
                  ? 'bg-white text-indigo-700 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {option.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
