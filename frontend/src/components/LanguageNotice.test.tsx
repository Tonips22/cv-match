// Escenarios "CV y oferta en idiomas distintos" y "Mismo idioma"
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ANALYSIS } from '../test/fixtures'
import { LanguageNotice } from './LanguageNotice'
import { ResultsView } from './ResultsView'

describe('LanguageNotice', () => {
  it('avisa cuando el CV y la oferta están en idiomas distintos', () => {
    render(<LanguageNotice cvLanguage="es" offerLanguage="en" />)

    const note = screen.getByRole('note')
    expect(note).toHaveTextContent('Tu CV está en español y la oferta en inglés.')
    expect(note).toHaveTextContent('Te recomendamos adjuntar tu currículum en inglés')
  })

  it('no muestra nada si los idiomas coinciden (sin distinguir mayúsculas)', () => {
    render(<LanguageNotice cvLanguage="ES" offerLanguage="es" />)
    expect(screen.queryByRole('note')).not.toBeInTheDocument()
  })

  it('aparece en los resultados solo cuando hace falta', () => {
    const { rerender } = render(<ResultsView analysis={ANALYSIS} onReset={() => {}} />)
    expect(screen.queryByRole('note')).not.toBeInTheDocument()

    rerender(<ResultsView analysis={{ ...ANALYSIS, offer_language: 'en' }} onReset={() => {}} />)
    expect(screen.getByRole('note')).toBeInTheDocument()
  })
})
