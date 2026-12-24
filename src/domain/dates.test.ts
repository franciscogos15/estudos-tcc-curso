import { describe, expect, it } from 'vitest'
import { dayMonth, isISO, minutesLabel, monthEnd, monthGrid, saoPauloToday, weekDates, whenLabel } from './dates'

describe('datas', () => {
  it('vira o dia à meia-noite de São Paulo, não de Londres', () => {
    expect(saoPauloToday(new Date('2026-12-14T02:00:00.000Z'))).toBe('2026-12-13')
    expect(saoPauloToday(new Date('2026-12-14T15:00:00.000Z'))).toBe('2026-12-14')
  })

  it('recusa data que não existe', () => {
    expect(isISO('2027-02-28')).toBe(true)
    expect(isISO('2027-02-31')).toBe(false)
    expect(isISO('hoje')).toBe(false)
  })

  it('monta o mês de segunda a domingo', () => {
    const grid = monthGrid('2027-01-15')
    expect(grid[0]).toBe('2026-12-28')
    expect(grid.length % 7).toBe(0)
    expect(grid).toContain('2027-01-31')
    expect(monthEnd('2027-02-10')).toBe('2027-02-28')
    expect(weekDates('2027-01-17')[0]).toBe('2027-01-11')
  })

  it('escreve do jeito que se fala', () => {
    expect(dayMonth('2027-02-01')).toBe('1º de fevereiro')
    expect(whenLabel('2027-01-09', '2027-01-10')).toBe('amanhã')
    expect(whenLabel('2027-01-09', '2027-03-14')).toBe('em 64 dias')
    expect(minutesLabel(104, 5)).toBe('1h45')
    expect(minutesLabel(50)).toBe('50 min')
    expect(minutesLabel(120)).toBe('2 h')
  })
})
