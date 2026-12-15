import { describe, expect, it } from 'vitest'
import { saoPauloToday, weekdaysIn } from './dates'
import { AZ_MODULES } from './plan'
import {
  cursoOutlook,
  cursoSlice,
  getCursoToday,
  getTccCalendar,
  getTccToday,
} from './schedule'

describe('fuso de São Paulo', () => {
  it('vira o dia às 21h UTC, que é meia-noite em São Paulo', () => {
    expect(saoPauloToday(new Date('2026-12-14T02:00:00.000Z'))).toBe('2026-12-13')
    expect(saoPauloToday(new Date('2026-12-14T15:00:00.000Z'))).toBe('2026-12-14')
  })
})

describe('calendário do TCC', () => {
  const calendar = getTccCalendar()

  it('encaixa a viagem e os blocos seguintes', () => {
    expect(weekdaysIn('2026-12-20', '2027-01-08')).toHaveLength(15)
    expect(calendar).toHaveLength(43)
    expect(calendar[0].date).toBe('2026-12-21')
    expect(calendar[calendar.length - 1].date).toBe('2027-02-05')
    expect(new Set(calendar.map((entry) => entry.date)).size).toBe(calendar.length)
  })

  it('14/12 ainda não começou', () => {
    const card = getTccToday('2026-12-14')
    expect(card.phase).toBe('before')
    expect(card.onTrip).toBe(false)
    expect(card.kind).toBe('prep')
    expect(card.title).toMatch(/ainda não começou/i)
    expect(card.detail).toContain('20/12/2026')
    expect(card.title).not.toMatch(/Schoueri/)
  })

  it('20/12 é descanso de viagem', () => {
    const card = getTccToday('2026-12-20')
    expect(card.onTrip).toBe(true)
    expect(card.kind).toBe('rest')
    expect(card.title).toMatch(/viagem/i)
    expect(card.detail).toContain('Schoueri')
  })

  it('22/12 é o trecho 2 de Schoueri, leve', () => {
    const card = getTccToday('2026-12-22')
    expect(card.phase).toBe('trip')
    expect(card.onTrip).toBe(true)
    expect(card.kind).toBe('task')
    expect(card.title).toContain('Schoueri')
    expect(card.detail).toContain('Trecho 2 de 8')
    expect(card.detail).toContain('10-15 páginas')
    expect(card.minutes).toBe('cerca de 30 min')
    expect(card.tag).toBe('Alimenta 2.1')
  })

  it('25/12 continua leve e marca o Natal', () => {
    const card = getTccToday('2026-12-25')
    expect(card.onTrip).toBe(true)
    expect(card.holiday).toBe('Natal')
    expect(card.minutes).toBe('cerca de 30 min')
  })

  it('12/01 é o Anexo II da Arla, no ritmo normal', () => {
    const card = getTccToday('2027-01-12')
    expect(card.phase).toBe('after')
    expect(card.onTrip).toBe(false)
    expect(card.title).toContain('Arla')
    expect(card.title).toContain('Anexo II')
    expect(card.minutes).toBe('45-60 min')
    expect(card.tag).toBe('Alimenta 2.3')
    expect(card.href).toContain('Arla-anexoII')
  })

  it('09/01 abre a portaria', () => {
    const card = getTccToday('2027-01-09')
    expect(card.onTrip).toBe(false)
    expect(card.title).toContain('Portaria')
    expect(card.minutes).toBe('45-60 min')
  })
})

describe('calendário do curso', () => {
  it('soma 152 aulas no M01–M20', () => {
    expect(AZ_MODULES.reduce((sum, mod) => sum + mod.aulas, 0)).toBe(152)
  })

  it('14/12 ainda não começou', () => {
    const card = getCursoToday('2026-12-14')
    expect(card.phase).toBe('before')
    expect(card.title).toMatch(/ainda não começou/i)
    expect(card.detail).toContain('20/12/2026')
    expect(card.detail).toMatch(/não há aula/)
  })

  it('22/12 é a aula 2 do M01, e o ritmo posterior não muda a viagem', () => {
    const card = getCursoToday('2026-12-22', 4)
    expect(card.onTrip).toBe(true)
    expect(card.title).toBe('M01 Princípios')
    expect(card.detail).toContain('Aula 2 de 9')
    expect(card.minutes).toBe('cerca de 25-30 min')
    expect(cursoSlice('2026-12-22', 4)).toHaveLength(1)
  })

  it('12/01 segue o M02 em cerca de 1 h', () => {
    const card = getCursoToday('2027-01-12', 2)
    expect(card.phase).toBe('after')
    expect(card.onTrip).toBe(false)
    expect(card.title).toBe('M02 Imunidades')
    expect(card.detail).toContain('Aulas 9 e 10 de 11')
    expect(card.minutes).toBe('cerca de 1 h')
  })

  it('09/01 é sábado, sem aula, e aponta a segunda', () => {
    const card = getCursoToday('2027-01-09', 2)
    expect(card.kind).toBe('rest')
    expect(card.onTrip).toBe(false)
    expect(card.detail).toContain('11/01/2027')
    expect(card.detail).toContain('M02 Imunidades')
  })

  it('conta o ritmo até a prova', () => {
    const slow = cursoOutlook(2)
    const fast = cursoOutlook(4)
    expect(slow.weekdaysBeforeExam).toBe(40)
    expect(slow.m20Total).toBe(152)
    expect(slow.aulasByLastStudyDay).toBe(95)
    expect(slow.finishDate).toBe('2027-04-15')
    expect(fast.aulasByLastStudyDay).toBe(152)
    expect(fast.finishDate).toBe('2027-02-26')
    expect(fast.leftoverBeforeExam).toBe(23)
  })
})
