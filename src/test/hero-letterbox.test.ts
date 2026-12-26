import { describe, expect, it } from 'vitest'
import sharp from 'sharp'
import { resolve } from 'node:path'
import { css } from './home-fixture'

describe('superfície visual com geometria deliberada', () => {
  it.each([480, 640, 800, 1200, 1672])('retrato de %i px mantém a proporção do palco', async width => {
    const metadata = await sharp(resolve(__dirname, '../../public/images/hero-bg-' + width + '.webp')).metadata()
    expect(metadata.width).toBe(width)
    expect(metadata.height).toBeCloseTo(width * 9 / 16, -1)
  })
  it('o palco reserva tamanho antes da carga e possui fundo independente', () => {
    expect(css('film')).toMatch(/aspect-ratio:\s*16\s*\/\s*9/)
    expect(css('film')).toMatch(/background:\s*#060a0e/)
    expect(css('film')).not.toMatch(/#2596be|var\(--color-bg/)
  })
})
