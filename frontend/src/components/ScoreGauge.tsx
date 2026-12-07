// Indicador circular de la puntuación, con color según el rango.
import { scoreLevel, type ScoreLevel as Level } from '../score'

// Clases de Tailwind para cada nivel (color del arco y del texto)
const COLORS: Record<Level, { stroke: string; text: string; badge: string }> = {
  alta: { stroke: 'stroke-emerald-500', text: 'text-emerald-600', badge: 'bg-emerald-50 text-emerald-700' },
  media: { stroke: 'stroke-amber-500', text: 'text-amber-600', badge: 'bg-amber-50 text-amber-700' },
  baja: { stroke: 'stroke-rose-500', text: 'text-rose-600', badge: 'bg-rose-50 text-rose-700' },
}

export function ScoreGauge({ score }: { score: number }) {
  const level = scoreLevel(score)
  const colors = COLORS[level]

  // Un círculo SVG de radio 52: su perímetro es 2·π·r. Para "llenar" solo un
  // porcentaje, dejamos sin pintar (dashoffset) la parte que falta.
  const radius = 52
  const circumference = 2 * Math.PI * radius
  const offset = circumference * (1 - score / 100)

  return (
    <div className="flex flex-col items-center gap-3" data-level={level}>
      <div className="relative size-36">
        <svg viewBox="0 0 120 120" className="size-full -rotate-90">
          <circle cx="60" cy="60" r={radius} strokeWidth="10" className="fill-none stroke-slate-100" />
          <circle
            cx="60"
            cy="60"
            r={radius}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className={`fill-none transition-[stroke-dashoffset] duration-1000 ease-out ${colors.stroke}`}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`text-4xl font-bold ${colors.text}`}>{score}</span>
          <span className="text-xs text-slate-400">de 100</span>
        </div>
      </div>
      <span className={`rounded-full px-3 py-1 text-sm font-medium ${colors.badge}`}>
        Compatibilidad {level}
      </span>
    </div>
  )
}
