import { useEffect, useState } from 'react'

// Mensajes que van rotando mientras Claude trabaja (la espera se hace más corta)
const MESSAGES = [
  'Leyendo tu currículum…',
  'Comparando con la oferta…',
  'Buscando palabras clave que faltan…',
  'Redactando sugerencias concretas…',
]

export function LoadingState() {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    // Cada 4 segundos pasa al siguiente mensaje (sin volver al principio)
    const timer = setInterval(() => setIndex((i) => Math.min(i + 1, MESSAGES.length - 1)), 4000)
    return () => clearInterval(timer) // limpieza al desmontar el componente
  }, [])

  return (
    <div role="status" className="flex flex-col items-center gap-4 py-6 text-center">
      <div className="relative size-14">
        <div className="absolute inset-0 rounded-full border-4 border-indigo-100" />
        <div className="absolute inset-0 animate-spin rounded-full border-4 border-transparent border-t-indigo-600" />
      </div>
      <div>
        <p className="font-medium text-slate-800">{MESSAGES[index]}</p>
        <p className="mt-1 text-sm text-slate-500">El análisis puede tardar hasta un minuto.</p>
      </div>
    </div>
  )
}
