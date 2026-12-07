// Tests del flujo completo de la app (estados idle -> loading -> success | error)
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import * as api from './api'
import { ANALYSIS } from './test/fixtures'

const OFFER = 'Buscamos desarrollador backend con Python, FastAPI y experiencia en AWS.'

async function fillForm(user: ReturnType<typeof userEvent.setup>) {
  const pdf = new File(['%PDF-1.4'], 'mi-cv.pdf', { type: 'application/pdf' })
  await user.upload(screen.getByLabelText('Currículum en PDF'), pdf)
  await user.type(screen.getByLabelText('2. La oferta de trabajo'), OFFER)
  return screen.getByRole('button', { name: /Analizar mi CV/ })
}

const english = () => screen.getByRole('radio', { name: 'English' })

describe('App', () => {
  afterEach(() => vi.restoreAllMocks())

  it('envía el idioma elegido con la petición', async () => {
    const user = userEvent.setup()
    const spy = vi.spyOn(api, 'analyzeCV').mockReturnValue(new Promise(() => {}))
    render(<App />)

    const button = await fillForm(user)
    await user.click(english())
    await user.click(button)

    expect(spy).toHaveBeenCalledWith(expect.any(File), OFFER, 'en')
  })

  it('tras un error el selector sigue en "English"', async () => {
    const user = userEvent.setup()
    vi.spyOn(api, 'analyzeCV').mockRejectedValue(new Error('Fallo'))
    render(<App />)

    const button = await fillForm(user)
    await user.click(english())
    await user.click(button)

    await screen.findByRole('alert')
    expect(english()).toHaveAttribute('aria-checked', 'true')
  })

  it('"Nuevo análisis" vacía el formulario pero conserva el idioma elegido', async () => {
    const user = userEvent.setup()
    vi.spyOn(api, 'analyzeCV').mockResolvedValue(ANALYSIS)
    window.scrollTo = vi.fn()
    render(<App />)

    const button = await fillForm(user)
    await user.click(english())
    await user.click(button)
    await user.click(await screen.findByRole('button', { name: /Nuevo análisis/ }))

    expect(screen.getByLabelText('2. La oferta de trabajo')).toHaveValue('')
    expect(english()).toHaveAttribute('aria-checked', 'true')
  })

  it('durante el análisis muestra el progreso y desactiva el botón', async () => {
    const user = userEvent.setup()
    // Una promesa que no termina nunca = el análisis sigue "en curso"
    vi.spyOn(api, 'analyzeCV').mockReturnValue(new Promise(() => {}))
    render(<App />)

    await user.click(await fillForm(user))

    expect(screen.getByRole('status')).toHaveTextContent('Leyendo tu currículum')
    expect(screen.getByRole('button', { name: /Analizando/ })).toBeDisabled()
  })

  it('tras un error muestra el mensaje y conserva el PDF y la oferta', async () => {
    const user = userEvent.setup()
    vi.spyOn(api, 'analyzeCV').mockRejectedValue(new Error('El servicio no está disponible.'))
    render(<App />)

    await user.click(await fillForm(user))

    expect(await screen.findByRole('alert')).toHaveTextContent('El servicio no está disponible.')
    expect(screen.getByText('mi-cv.pdf')).toBeInTheDocument()
    expect(screen.getByLabelText('2. La oferta de trabajo')).toHaveValue(OFFER)
    expect(screen.getByRole('button', { name: /Analizar mi CV/ })).toBeEnabled()
  })

  it('muestra los resultados y "Nuevo análisis" vuelve al formulario vacío', async () => {
    const user = userEvent.setup()
    vi.spyOn(api, 'analyzeCV').mockResolvedValue(ANALYSIS)
    window.scrollTo = vi.fn()
    render(<App />)

    await user.click(await fillForm(user))
    expect(await screen.findByText(ANALYSIS.summary)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Nuevo análisis/ }))

    expect(screen.queryByText(ANALYSIS.summary)).not.toBeInTheDocument()
    expect(screen.queryByText('mi-cv.pdf')).not.toBeInTheDocument()
    expect(screen.getByLabelText('2. La oferta de trabajo')).toHaveValue('')
  })
})
