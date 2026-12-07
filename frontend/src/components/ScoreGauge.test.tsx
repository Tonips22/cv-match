import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { scoreLevel } from '../score'
import { ScoreGauge } from './ScoreGauge'

describe('ScoreGauge', () => {
  it.each([
    [0, 'baja'],
    [49, 'baja'],
    [50, 'media'],
    [74, 'media'],
    [75, 'alta'],
    [100, 'alta'],
  ])('una puntuación de %i es %s', (score, level) => {
    expect(scoreLevel(score)).toBe(level)
  })

  it('usa el color de cada rango', () => {
    const { rerender } = render(<ScoreGauge score={30} />)
    expect(screen.getByText('30')).toHaveClass('text-rose-600')

    rerender(<ScoreGauge score={60} />)
    expect(screen.getByText('60')).toHaveClass('text-amber-600')

    rerender(<ScoreGauge score={90} />)
    expect(screen.getByText('90')).toHaveClass('text-emerald-600')
    expect(screen.getByText('Compatibilidad alta')).toBeInTheDocument()
  })
})
