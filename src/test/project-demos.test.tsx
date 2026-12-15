import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { ProjectDemo } from '@/components/home/ProjectDemo'
import { LanguageProvider } from '@/context/LanguageContext'

afterEach(() => vi.useRealTimers())

function demo(id: string) {
  render(<LanguageProvider><ProjectDemo id={id}/></LanguageProvider>)
}

it('restaura o enquadramento ao mudar a tela do portal', () => {
  demo('autocom3')
  fireEvent.click(screen.getByRole('button', { name: 'Ampliar' }))
  expect(screen.getByRole('img')).toHaveClass('is-zoomed')
  fireEvent.click(screen.getByRole('button', { name: 'Gestão de propostas comerciais' }))
  expect(screen.getByRole('img')).not.toHaveClass('is-zoomed')
  expect(screen.getByRole('img')).toHaveAccessibleName('Gestão de propostas comerciais')
})

it('cancela a simulação anterior ao trocar a tarefa e conclui a nova', () => {
  vi.useFakeTimers()
  demo('achilles')
  fireEvent.click(screen.getByRole('button', { name: 'Executar' }))
  fireEvent.click(screen.getByRole('button', { name: 'Conferir fatura' }))
  act(() => vi.runAllTimers())
  expect(screen.queryByText('Pedido enviado')).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: 'Executar' }))
  act(() => vi.advanceTimersByTime(950))
  expect(screen.getByText('#2048')).toBeVisible()
  act(() => vi.advanceTimersByTime(950))
  expect(screen.getByText('Fatura paga')).toBeVisible()
})

it('mostra a ação sugerida para o elemento selecionado', () => {
  demo('argos')
  fireEvent.click(screen.getByRole('button', { name: 'Exportar' }))
  expect(screen.getByText('click(button, "Exportar")')).toBeVisible()
})
