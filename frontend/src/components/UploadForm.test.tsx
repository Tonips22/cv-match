// Tests de los escenarios "Formulario de entrada" y "Validación en el navegador"
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import type { Language } from '../types'
import { UploadForm } from './UploadForm'

const OFFER_OK = 'Buscamos desarrollador backend con Python, FastAPI y experiencia en AWS.'

function makeFile(name: string, type: string, size = 1000) {
  const file = new File(['x'], name, { type })
  Object.defineProperty(file, 'size', { value: size }) // simula el tamaño sin crear datos reales
  return file
}

// Envoltorio con estado, como hará App.tsx
function Harness({ onSubmit = () => {} }: { onSubmit?: () => void }) {
  const [file, setFile] = useState<File | null>(null)
  const [offer, setOffer] = useState('')
  const [language, setLanguage] = useState<Language>('es')
  return (
    <UploadForm
      file={file}
      offer={offer}
      language={language}
      loading={false}
      onFileChange={setFile}
      onOfferChange={setOffer}
      onLanguageChange={setLanguage}
      onSubmit={onSubmit}
    />
  )
}

describe('UploadForm', () => {
  it('el selector de idioma tiene "Español" seleccionado por defecto y permite elegir "English"', async () => {
    const user = userEvent.setup()
    render(<Harness />)

    const spanish = screen.getByRole('radio', { name: 'Español' })
    const english = screen.getByRole('radio', { name: 'English' })
    expect(spanish).toHaveAttribute('aria-checked', 'true')
    expect(english).toHaveAttribute('aria-checked', 'false')

    await user.click(english)
    expect(english).toHaveAttribute('aria-checked', 'true')
    expect(spanish).toHaveAttribute('aria-checked', 'false')
  })

  it('muestra nombre y tamaño del PDF seleccionado y permite quitarlo', async () => {
    const user = userEvent.setup()
    render(<Harness />)

    await user.upload(screen.getByLabelText('Currículum en PDF'), makeFile('mi-cv.pdf', 'application/pdf', 250 * 1024))

    expect(screen.getByText('mi-cv.pdf')).toBeInTheDocument()
    expect(screen.getByText('250 KB')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Quitar archivo' }))
    expect(screen.queryByText('mi-cv.pdf')).not.toBeInTheDocument()
  })

  it('rechaza un archivo que no es PDF', async () => {
    const user = userEvent.setup({ applyAccept: false }) // permite elegir cualquier archivo
    render(<Harness />)

    await user.upload(screen.getByLabelText('Currículum en PDF'), makeFile('foto.png', 'image/png'))

    expect(screen.getByRole('alert')).toHaveTextContent('Solo se aceptan archivos PDF.')
    expect(screen.queryByText('foto.png')).not.toBeInTheDocument()
  })

  it('rechaza un PDF de más de 5 MB', async () => {
    const user = userEvent.setup()
    render(<Harness />)

    await user.upload(screen.getByLabelText('Currículum en PDF'), makeFile('grande.pdf', 'application/pdf', 6 * 1024 * 1024))

    expect(screen.getByRole('alert')).toHaveTextContent('5 MB')
  })

  it('el botón está desactivado e indica qué falta hasta completar el formulario', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(<Harness onSubmit={onSubmit} />)
    const button = screen.getByRole('button', { name: /Analizar mi CV/ })

    expect(button).toBeDisabled()
    expect(screen.getByText('Sube tu currículum en PDF.')).toBeInTheDocument()

    await user.upload(screen.getByLabelText('Currículum en PDF'), makeFile('cv.pdf', 'application/pdf'))
    await user.type(screen.getByLabelText('2. La oferta de trabajo'), 'Oferta corta')
    expect(button).toBeDisabled()
    expect(screen.getByText(/faltan 38 caracteres/)).toBeInTheDocument()

    await user.clear(screen.getByLabelText('2. La oferta de trabajo'))
    await user.type(screen.getByLabelText('2. La oferta de trabajo'), OFFER_OK)
    expect(button).toBeEnabled()

    await user.click(button)
    expect(onSubmit).toHaveBeenCalledOnce()
  })
})
