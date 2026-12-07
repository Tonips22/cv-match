import { CheckCircle2, ListChecks, RotateCcw, SearchX, Sparkles, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import type { CVAnalysis } from '../types'
import { ChangeCard } from './ChangeCard'
import { LanguageNotice } from './LanguageNotice'
import { ScoreGauge } from './ScoreGauge'

interface Props {
  analysis: CVAnalysis
  onReset: () => void
}

/** Pantalla de resultados: puntuación + resumen, fortalezas, carencias, cambios y consejos. */
export function ResultsView({ analysis, onReset }: Props) {
  return (
    <div className="space-y-6">
      {/* ---------- Aviso si CV y oferta están en idiomas distintos ---------- */}
      <LanguageNotice cvLanguage={analysis.cv_language} offerLanguage={analysis.offer_language} />

      {/* ---------- Cabecera: puntuación y resumen ---------- */}
      <section className="flex flex-col items-center gap-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 md:flex-row md:items-center">
        <ScoreGauge score={analysis.score} />
        <div className="flex-1 text-center md:text-left">
          <h2 className="text-xl font-bold text-slate-900">Resumen</h2>
          <p className="mt-2 leading-relaxed text-slate-600">{analysis.summary}</p>
          <button
            type="button"
            onClick={onReset}
            className="mt-5 inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-slate-400 hover:bg-slate-50"
          >
            <RotateCcw className="size-4" aria-hidden />
            Nuevo análisis
          </button>
        </div>
      </section>

      {/* ---------- Fortalezas y palabras clave que faltan ---------- */}
      <div className="grid gap-6 md:grid-cols-2">
        <Panel icon={CheckCircle2} iconClass="text-emerald-500" title="Puntos fuertes">
          <ul className="space-y-2">
            {analysis.strengths.map((item) => (
              <li key={item} className="flex gap-2 text-sm text-slate-700">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-500" aria-hidden />
                {item}
              </li>
            ))}
          </ul>
        </Panel>

        <Panel icon={SearchX} iconClass="text-amber-500" title="Palabras clave que faltan">
          {analysis.missing_keywords.length > 0 ? (
            <ul className="flex flex-wrap gap-2" aria-label="Palabras clave que faltan">
              {analysis.missing_keywords.map((keyword) => (
                <li
                  key={keyword}
                  className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-sm font-medium text-amber-800"
                >
                  {keyword}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-500">¡Tu CV ya cubre todas las palabras clave de la oferta!</p>
          )}
          <p className="mt-3 text-xs text-slate-400">
            Añádelas solo si de verdad tienes esa experiencia.
          </p>
        </Panel>
      </div>

      {/* ---------- Cambios sugeridos ---------- */}
      <section>
        <h3 className="mb-3 flex items-center gap-2 text-lg font-bold text-slate-900">
          <Sparkles className="size-5 text-indigo-600" aria-hidden />
          Cambios sugeridos
        </h3>
        <div className="space-y-4">
          {analysis.suggested_changes.map((change, i) => (
            <ChangeCard key={i} change={change} index={i + 1} />
          ))}
        </div>
      </section>

      {/* ---------- Consejos ATS ---------- */}
      <Panel icon={ListChecks} iconClass="text-indigo-600" title="Consejos para pasar los filtros ATS">
        <ol className="space-y-2">
          {analysis.ats_tips.map((tip, i) => (
            <li key={i} className="flex gap-3 text-sm text-slate-700">
              <span className="font-semibold text-indigo-600">{i + 1}.</span>
              {tip}
            </li>
          ))}
        </ol>
      </Panel>
    </div>
  )
}

/** Tarjeta con título e icono, reutilizada por varias secciones. */
function Panel({
  icon: Icon,
  iconClass,
  title,
  children,
}: {
  icon: LucideIcon
  iconClass: string
  title: string
  children: ReactNode
}) {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <h3 className="mb-4 flex items-center gap-2 font-bold text-slate-900">
        <Icon className={`size-5 ${iconClass}`} aria-hidden />
        {title}
      </h3>
      {children}
    </section>
  )
}
