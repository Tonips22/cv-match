import { FileText, Sparkles, UploadCloud, X } from 'lucide-react'
import { useRef, useState, type DragEvent, type FormEvent } from 'react'
import { MAX_OFFER_CHARS, type Language } from '../types'
import { formatSize, missingRequirement, validateFile } from '../validation'
import { LanguageSelector } from './LanguageSelector'

interface Props {
  file: File | null
  offer: string
  language: Language
  loading: boolean
  onFileChange: (file: File | null) => void
  onOfferChange: (offer: string) => void
  onLanguageChange: (language: Language) => void
  onSubmit: () => void
}

/**
 * Formulario: zona para el PDF (arrastrar o seleccionar) + texto de la oferta.
 * Los datos (file, offer) viven en App.tsx; así no se pierden si hay un error.
 */
export function UploadForm({
  file,
  offer,
  language,
  loading,
  onFileChange,
  onOfferChange,
  onLanguageChange,
  onSubmit,
}: Props) {
  const [fileError, setFileError] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const missing = missingRequirement(file, offer)
  const canSubmit = !missing && !loading

  function selectFile(selected: File | undefined) {
    if (!selected) return
    const error = validateFile(selected)
    setFileError(error)
    if (!error) onFileChange(selected) // solo aceptamos archivos válidos
  }

  function removeFile() {
    onFileChange(null)
    setFileError(null)
    if (inputRef.current) inputRef.current.value = ''
  }

  function handleDrop(event: DragEvent) {
    event.preventDefault() // evita que el navegador abra el PDF
    setDragging(false)
    selectFile(event.dataTransfer.files[0])
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault() // evita que la página se recargue
    if (canSubmit) onSubmit()
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-2">
      {/* ---------- Columna 1: currículum ---------- */}
      <section className="flex flex-col">
        <h2 className="mb-2 text-sm font-semibold text-slate-700">1. Tu currículum</h2>

        {file ? (
          <div className="flex flex-1 items-center gap-4 rounded-2xl border border-indigo-200 bg-indigo-50/60 p-5">
            <div className="rounded-xl bg-white p-3 text-indigo-600 shadow-sm">
              <FileText className="size-7" aria-hidden />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium text-slate-900">{file.name}</p>
              <p className="text-sm text-slate-500">{formatSize(file.size)}</p>
            </div>
            <button
              type="button"
              onClick={removeFile}
              disabled={loading}
              aria-label="Quitar archivo"
              className="rounded-lg p-2 text-slate-400 transition hover:bg-white hover:text-slate-700 disabled:opacity-50"
            >
              <X className="size-5" />
            </button>
          </div>
        ) : (
          <label
            onDragOver={(e) => {
              e.preventDefault()
              setDragging(true)
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            className={`flex flex-1 cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed p-8 text-center transition ${
              dragging
                ? 'border-indigo-500 bg-indigo-50'
                : 'border-slate-300 bg-slate-50/50 hover:border-indigo-400 hover:bg-indigo-50/40'
            }`}
          >
            <div className="rounded-full bg-white p-3 text-indigo-600 shadow-sm">
              <UploadCloud className="size-7" aria-hidden />
            </div>
            <div>
              <p className="font-medium text-slate-800">Arrastra tu CV aquí</p>
              <p className="text-sm text-slate-500">
                o <span className="font-medium text-indigo-600">selecciónalo</span> · PDF, máx. 5 MB
              </p>
            </div>
            <input
              ref={inputRef}
              type="file"
              accept="application/pdf,.pdf"
              aria-label="Currículum en PDF"
              className="sr-only"
              onChange={(e) => selectFile(e.target.files?.[0])}
            />
          </label>
        )}

        {fileError && (
          <p role="alert" className="mt-2 text-sm text-red-600">
            {fileError}
          </p>
        )}
      </section>

      {/* ---------- Columna 2: oferta ---------- */}
      <section className="flex flex-col">
        <label htmlFor="offer" className="mb-2 text-sm font-semibold text-slate-700">
          2. La oferta de trabajo
        </label>
        <textarea
          id="offer"
          value={offer}
          onChange={(e) => onOfferChange(e.target.value)}
          disabled={loading}
          maxLength={MAX_OFFER_CHARS}
          rows={9}
          placeholder="Pega aquí el texto completo de la oferta: funciones, requisitos, tecnologías…"
          className="flex-1 resize-none rounded-2xl border border-slate-300 bg-white p-4 text-sm leading-relaxed text-slate-800 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 disabled:bg-slate-50"
        />
        <p className="mt-1 text-right text-xs text-slate-400">
          {offer.trim().length.toLocaleString('es-ES')} / {MAX_OFFER_CHARS.toLocaleString('es-ES')}
        </p>
      </section>

      {/* ---------- Idioma y botón ---------- */}
      <div className="flex flex-col items-center gap-4 lg:col-span-2">
        <LanguageSelector value={language} onChange={onLanguageChange} disabled={loading} />
        <button
          type="submit"
          disabled={!canSubmit}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-8 py-3 font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none"
        >
          <Sparkles className="size-5" aria-hidden />
          {loading ? 'Analizando…' : 'Analizar mi CV'}
        </button>
        {missing && !loading && <p className="text-sm text-slate-500">{missing}</p>}
      </div>
    </form>
  )
}
