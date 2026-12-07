// Escenarios "Presentación de resultados", "Copiar texto propuesto" y "Nuevo análisis"
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ANALYSIS } from '../test/fixtures'
import { ResultsView } from './ResultsView'

describe('ResultsView', () => {
  it('muestra todos los bloques del análisis', () => {
    render(<ResultsView analysis={ANALYSIS} onReset={() => {}} />)

    expect(screen.getByText('68')).toBeInTheDocument()
    expect(screen.getByText('Compatibilidad media')).toBeInTheDocument()
    expect(screen.getByText(ANALYSIS.summary)).toBeInTheDocument()
    expect(screen.getByText('5 años con Python')).toBeInTheDocument()

    const keywords = screen.getByRole('list', { name: 'Palabras clave que faltan' })
    expect(within(keywords).getByText('AWS')).toBeInTheDocument()
    expect(within(keywords).getByText('Docker')).toBeInTheDocument()

    expect(screen.getByText('Usa un formato de una sola columna.')).toBeInTheDocument()
  })

  it('cada cambio muestra el texto actual, el propuesto y el motivo', () => {
    render(<ResultsView analysis={ANALYSIS} onReset={() => {}} />)

    const card = screen.getByText('Perfil').closest('article')!
    expect(within(card).getByText('Desarrollador con experiencia.')).toBeInTheDocument()
    expect(within(card).getByText(ANALYSIS.suggested_changes[0].proposed_text)).toBeInTheDocument()
    expect(within(card).getByText(ANALYSIS.suggested_changes[0].reason)).toBeInTheDocument()

    // Si current_text está vacío, se explica que es algo nuevo
    const newCard = screen.getByText('Habilidades').closest('article')!
    expect(within(newCard).getByText(/se propone añadirlo/)).toBeInTheDocument()
  })

  it('copia el texto propuesto y lo confirma', async () => {
    const user = userEvent.setup() // userEvent prepara un portapapeles simulado
    render(<ResultsView analysis={ANALYSIS} onReset={() => {}} />)

    const card = screen.getByText('Perfil').closest('article')!
    await user.click(within(card).getByRole('button', { name: 'Copiar texto propuesto' }))

    expect(await navigator.clipboard.readText()).toBe(ANALYSIS.suggested_changes[0].proposed_text)
    expect(within(card).getByText('Copiado')).toBeInTheDocument()
  })

  it('el botón "Nuevo análisis" avisa a la app', async () => {
    const user = userEvent.setup()
    const onReset = vi.fn()
    render(<ResultsView analysis={ANALYSIS} onReset={onReset} />)

    await user.click(screen.getByRole('button', { name: /Nuevo análisis/ }))
    expect(onReset).toHaveBeenCalledOnce()
  })
})
