import { AlertCircle, FileSearch, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { analyzeCV } from './api'
import { LoadingState } from './components/LoadingState'
import { ResultsView } from './components/ResultsView'
import { UploadForm } from './components/UploadForm'
import type { CVAnalysis, Language } from './types'

// La app siempre está en uno de estos 4 estados:
//   idle -> loading -> success
//                   -> error  (y se puede reintentar)
type Status = 'idle' | 'loading' | 'success' | 'error'

export default function App() {
  // Datos del formulario: viven aquí para no perderlos si hay un error
  const [file, setFile] = useState<File | null>(null)
  const [offer, setOffer] = useState('')
  // Preferencia de idioma: NO se reinicia con "Nuevo análisis"
  const [language, setLanguage] = useState<Language>('es')

  const [status, setStatus] = useState<Status>('idle')
  const [analysis, setAnalysis] = useState<CVAnalysis | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit() {
    if (!file || status === 'loading') return // evita envíos duplicados
    setStatus('loading')
    setError(null)
    try {
      const result = await analyzeCV(file, offer, language)
      setAnalysis(result)
      setStatus('success')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Ha ocurrido un error inesperado.')
      setStatus('error') // file y offer siguen intactos para reintentar
    }
  }

  function handleReset() {
    setFile(null)
    setOffer('')
    setAnalysis(null)
    setError(null)
    setStatus('idle')
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50 via-slate-50 to-slate-50">
      {/* ---------- Cabecera ---------- */}
      <header className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-6 sm:px-6">
        <div className="rounded-xl bg-indigo-600 p-2 text-white shadow-md shadow-indigo-600/30">
          <FileSearch className="size-5" aria-hidden />
        </div>
        <span className="text-lg font-bold tracking-tight text-slate-900">CV Match</span>
        <span className="ml-auto rounded-full border border-indigo-200 bg-white/70 px-3 py-1 text-xs font-medium text-indigo-700">
          Con Claude AI
        </span>
      </header>

      <main className="mx-auto max-w-5xl px-4 pb-16 sm:px-6">
        {status === 'success' && analysis ? (
          <ResultsView analysis={analysis} onReset={handleReset} />
        ) : (
          <>
            {/* ---------- Presentación ---------- */}
            <div className="mx-auto mb-10 max-w-2xl pt-6 text-center">
              <h1 className="text-4xl font-extrabold tracking-tight text-balance text-slate-900 sm:text-5xl">
                Adapta tu CV a <span className="text-indigo-600">cada oferta</span>
              </h1>
              <p className="mt-4 text-lg text-balance text-slate-600">
                Sube tu currículum, pega la oferta y descubre qué cambiar para encajar mejor y superar
                los filtros automáticos.
              </p>
            </div>

            {/* ---------- Tarjeta principal ---------- */}
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xl shadow-slate-200/60 sm:p-8">
              {status === 'error' && error && (
                <div
                  role="alert"
                  className="mb-6 flex gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
                >
                  <AlertCircle className="size-5 shrink-0" aria-hidden />
                  <div>
                    <p className="font-medium">{error}</p>
                    <p className="mt-1 text-red-700/80">Tus datos siguen en el formulario para volver a intentarlo.</p>
                  </div>
                </div>
              )}

              <UploadForm
                file={file}
                offer={offer}
                language={language}
                loading={status === 'loading'}
                onFileChange={setFile}
                onOfferChange={setOffer}
                onLanguageChange={setLanguage}
                onSubmit={handleSubmit}
              />

              {status === 'loading' && <LoadingState />}
            </div>

            <p className="mt-6 flex items-center justify-center gap-2 text-center text-sm text-slate-500">
              <ShieldCheck className="size-4 shrink-0" aria-hidden />
              Tu CV no se guarda: se analiza y se descarta.
            </p>
          </>
        )}
      </main>
    </div>
  )
}
