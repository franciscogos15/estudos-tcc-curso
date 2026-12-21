import { describe, expect, it } from 'vitest'
import { saoPauloToday } from './dates'
import { AZ_MODULES, CURSO_FIRST_DAY, PLAN_START } from './plan'
import {
  cursoCalendar,
  cursoOutlook,
  cursoSlice,
  getCursoToday,
  getQueue,
  getTccCalendar,
  getTccToday,
  tccCatchupDates,
} from './schedule'

describe('fuso de São Paulo', () => {
  it('vira o dia às 21h UTC, que é meia-noite em São Paulo', () => {
    expect(saoPauloToday(new Date('2026-12-14T02:00:00.000Z'))).toBe('2026-12-13')
    expect(saoPauloToday(new Date('2026-12-14T15:00:00.000Z'))).toBe('2026-12-14')
  })
})

describe('calendário do TCC', () => {
  const calendar = getTccCalendar()

  it('começa em 09/01/2027 e encadeia os blocos', () => {
    expect(PLAN_START).toBe('2027-01-09')
    expect(calendar).toHaveLength(43)
    expect(calendar[0].date).toBe('2027-01-09')
    expect(calendar[0].title).toContain('Schoueri')
    expect(calendar[14].date).toBe('2027-01-23')
    expect(calendar[15].date).toBe('2027-01-24')
    expect(calendar[15].title).toContain('Portaria')
    expect(calendar[calendar.length - 1].date).toBe('2027-02-20')
    expect(new Set(calendar.map((entry) => entry.date)).size).toBe(calendar.length)
    expect(tccCatchupDates()).toEqual(['2027-02-05', '2027-02-06'])
  })

  it('21/12/2026 ainda não começou', () => {
    const card = getTccToday('2026-12-21')
    expect(card.phase).toBe('before')
    expect(card.kind).toBe('prep')
    expect(card.title).toMatch(/ainda não começou/i)
    expect(card.detail).toContain('09/01/2027')
    expect(card.detail).toContain('Buenos Aires')
    expect(card.detail).not.toMatch(/viagem/i)
    expect(card.title).not.toMatch(/Schoueri/)
  })

  it('08/01 ainda é véspera, sem trecho', () => {
    const card = getTccToday('2027-01-08')
    expect(card.phase).toBe('before')
    expect(card.kind).toBe('prep')
    expect(card.footnote).toContain('09/01/2027')
  })

  it('09/01 abre Schoueri no ritmo normal', () => {
    const card = getTccToday('2027-01-09')
    expect(card.phase).toBe('study')
    expect(card.kind).toBe('task')
    expect(card.title).toContain('Schoueri')
    expect(card.detail).toContain('Trecho 1 de 8')
    expect(card.minutes).toBe('45-60 min')
    expect(card.tag).toBe('Alimenta 2.1')
  })

  it('10/01 é o trecho 2 de Schoueri', () => {
    const card = getTccToday('2027-01-10')
    expect(card.kind).toBe('task')
    expect(card.title).toContain('Schoueri')
    expect(card.detail).toContain('Trecho 2 de 8')
    expect(card.minutes).toBe('45-60 min')
  })

  it('27/01 é o Anexo II da Arla, no ritmo normal', () => {
    const card = getTccToday('2027-01-27')
    expect(card.phase).toBe('study')
    expect(card.title).toContain('Arla')
    expect(card.title).toContain('Anexo II')
    expect(card.minutes).toBe('45-60 min')
    expect(card.tag).toBe('Alimenta 2.3')
    expect(card.href).toContain('Arla-anexoII')
  })

  it('24/01 abre a portaria', () => {
    const card = getTccToday('2027-01-24')
    expect(card.title).toContain('Portaria')
    expect(card.minutes).toBe('45-60 min')
  })
})

describe('calendário do curso', () => {
  it('soma 152 aulas no M01–M20', () => {
    expect(AZ_MODULES.reduce((sum, mod) => sum + mod.aulas, 0)).toBe(152)
  })

  it('21/12/2026 ainda não começou', () => {
    const card = getCursoToday('2026-12-21')
    expect(card.phase).toBe('before')
    expect(card.title).toMatch(/ainda não começou/i)
    expect(card.detail).toContain('09/01/2027')
    expect(card.detail).toContain('Buenos Aires')
    expect(card.detail).toMatch(/não há aula/)
    expect(card.detail).not.toMatch(/viagem/i)
  })

  it('09/01 é sábado: o plano começa, o curso espera o dia útil', () => {
    const card = getCursoToday('2027-01-09')
    expect(card.phase).toBe('study')
    expect(card.kind).toBe('rest')
    expect(card.detail).toContain('11/01/2027')
    expect(card.detail).toContain('M01 Princípios')
    expect(CURSO_FIRST_DAY).toBe('2027-01-11')
  })

  it('11/01 traz as 4 primeiras aulas do M01', () => {
    const card = getCursoToday('2027-01-11')
    expect(card.phase).toBe('study')
    expect(card.title).toBe('M01 Princípios')
    expect(card.detail).toContain('Aulas 1, 2, 3 e 4 de 9')
    expect(card.minutes).toBe('cerca de 1h45')
    expect(cursoSlice('2027-01-11')).toHaveLength(4)
    expect(cursoSlice('2027-01-11', 2)).toHaveLength(2)
  })

  it('12/01 segue o M01 no ritmo de 4 aulas', () => {
    const card = getCursoToday('2027-01-12')
    expect(card.phase).toBe('study')
    expect(card.title).toBe('M01 Princípios')
    expect(card.detail).toContain('Aulas 5, 6, 7 e 8 de 9')
    expect(card.minutes).toBe('cerca de 1h45')
  })

  it('lista todas as lições e fecha no ritmo de 4 a partir de 09/01', () => {
    const queue = getQueue()
    expect(queue).toHaveLength(524)
    expect(queue[152].title).toBe('Aula extra 1')
    expect(queue[157].groupId).toBe('reforma-az')
    expect(queue[168].groupId).toBe('municipais')
    expect(queue.at(-1)?.groupId).toBe('banco')
    expect(queue.at(-1)?.material).toBe(true)
    const fast = cursoOutlook(4)
    expect(fast.total).toBe(524)
    expect(fast.days).toBe(131)
    expect(fast.startDate).toBe('2027-01-11')
    expect(fast.finishDate).toBe('2027-07-12')
    const days = cursoCalendar(4)
    expect(days[0].date).toBe('2027-01-11')
    expect(days[1].items.map((item) => item.aula)).toEqual([5, 6, 7, 8])
    expect(days[days.length - 1].date).toBe('2027-07-12')
    expect(cursoOutlook(2).finishDate).toBe('2028-01-11')
  })
})
