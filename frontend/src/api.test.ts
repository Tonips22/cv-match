import { afterEach, describe, expect, it, vi } from 'vitest'
import { analyzeCV } from './api'

// Sustituimos fetch por una función falsa: los tests no llaman al backend
function mockFetch(response: Partial<Response> | Error) {
  const fn =
    response instanceof Error
      ? vi.fn().mockRejectedValue(response)
      : vi.fn().mockResolvedValue(response)
  vi.stubGlobal('fetch', fn)
  return fn
}

const pdf = new File(['%PDF-1.4'], 'cv.pdf', { type: 'application/pdf' })

describe('analyzeCV', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('envía el PDF y la oferta y devuelve el análisis', async () => {
    const analysis = { score: 80 }
    const fetchMock = mockFetch({ ok: true, json: async () => analysis })

    await expect(analyzeCV(pdf, 'oferta', 'en')).resolves.toEqual(analysis)

    const [url, options] = fetchMock.mock.calls[0]
    expect(url).toBe('/api/analyze')
    const body = options.body as FormData
    expect(body.get('cv')).toBeInstanceOf(File)
    expect(body.get('job_offer')).toBe('oferta')
    expect(body.get('language')).toBe('en')
  })

  it('un error 503 lanza el mensaje que envía el backend', async () => {
    mockFetch({
      ok: false,
      status: 503,
      json: async () => ({ detail: 'El servicio no está disponible temporalmente por límite de uso.' }),
    })
    await expect(analyzeCV(pdf, 'oferta')).rejects.toThrow(
      'El servicio no está disponible temporalmente por límite de uso.',
    )
  })

  it('sin conexión lanza un mensaje genérico', async () => {
    mockFetch(new TypeError('Failed to fetch'))
    await expect(analyzeCV(pdf, 'oferta')).rejects.toThrow('No se ha podido conectar')
  })
})
