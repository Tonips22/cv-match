import { Check, Copy, Lightbulb } from 'lucide-react'
import { useState } from 'react'
import type { SuggestedChange } from '../types'

/** Un cambio sugerido: texto actual vs. propuesto, el motivo y botón de copiar. */
export function ChangeCard({ change, index }: { change: SuggestedChange; index: number }) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    await navigator.clipboard.writeText(change.proposed_text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000) // vuelve al estado normal a los 2 s
  }

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <header className="mb-4 flex items-center gap-3">
        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-sm font-semibold text-white">
          {index}
        </span>
        <h4 className="font-semibold text-slate-900">{change.section}</h4>
      </header>

      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-xl bg-slate-50 p-4">
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-400">Ahora</p>
          <p className="text-sm whitespace-pre-line text-slate-600">
            {change.current_text || <em className="text-slate-400">No existe todavía: se propone añadirlo.</em>}
          </p>
        </div>

        <div className="relative rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
          <div className="mb-1 flex items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-600">Propuesta</p>
            <button
              type="button"
              onClick={copy}
              aria-label={copied ? 'Texto copiado' : 'Copiar texto propuesto'}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-emerald-700 transition hover:bg-emerald-100"
            >
              {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
              {copied ? 'Copiado' : 'Copiar'}
            </button>
          </div>
          <p className="text-sm whitespace-pre-line text-slate-800">{change.proposed_text}</p>
        </div>
      </div>

      <p className="mt-3 flex gap-2 text-sm text-slate-600">
        <Lightbulb className="mt-0.5 size-4 shrink-0 text-amber-500" aria-hidden />
        {change.reason}
      </p>
    </article>
  )
}
