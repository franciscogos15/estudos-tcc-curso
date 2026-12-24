import { describe, expect, it } from 'vitest'
import { countDone, lessonsOfCourse, moduleByKey } from './domain/course'
import { backupText, emptyData, oldShape, readBackup, readData, readMore } from './storage'

describe('progresso guardado', () => {
  it('abre o que veio da primeira versão, com marcas, notas e ritmo', () => {
    const data = readData(
      {
        checks: { 'tcc.metodo': true, 'az.m01': true, 'curso.day.2027-01-13': true },
        notes: { 'nota.r3.multa.onde': 'cl. 8' },
        pace: 3,
        hideInstallHint: true,
      },
      null,
    )
    expect(data?.checks['tcc.metodo']).toBe(true)
    expect(data?.texts['nota.r3.multa.onde']).toBe('cl. 8')
    expect(data?.more.settings.pace).toBe(3)
    expect(countDone(data!.checks, moduleByKey('az.2')!.lessons)).toBe(7)
    // 13/01 no ritmo de 3: itens 7 a 9 da fila antiga, e só o 7 era vídeo do M01
    expect(data?.more.when['c.az.2.7']).toBe('2027-01-13')
  })

  it('traduz o dia antigo para as aulas certas', () => {
    const data = readData(
      { checks: { 'curso.day.2027-01-11': true, 'curso.day.2027-01-12': true, 'curso.day.2027-01-16': true }, pace: 4 },
      null,
    )!
    expect(countDone(data.checks, moduleByKey('az.2')!.lessons)).toBe(7)
    expect(data.more.when['c.az.2.1']).toBe('2027-01-11')
    expect(data.more.when['c.az.2.5']).toBe('2027-01-12')
    expect(countDone(data.checks, moduleByKey('az.3')!.lessons)).toBe(0)
  })

  it('curso, extra e bloco da reforma marcados viram aulas marcadas', () => {
    const data = readData(
      { checks: { 'course.municipais': true, 'az.extra.3': true, 'az.reforma.10': true, 'az.reforma.11': true } },
      null,
    )!
    expect(countDone(data.checks, lessonsOfCourse('municipais'))).toBe(5)
    expect(countDone(data.checks, moduleByKey('planejamento.13')!.lessons)).toBe(11)
    expect(countDone(data.checks, moduleByKey('az.37')!.lessons)).toBe(1)
  })

  it('a parte nova não é migrada duas vezes', () => {
    const data = readData({ checks: { 'az.m01': true } }, { settings: { pace: 6 } })!
    expect(countDone(data.checks, moduleByKey('az.2')!.lessons)).toBe(0)
    expect(data.more.settings.pace).toBe(6)
    expect(oldShape(data).pace).toBe(4)
  })

  it('a cópia vai e volta inteira', () => {
    const data = emptyData()
    data.checks['tcc.chunk.r1.1'] = true
    data.texts['ficha.schoueri18.tese'] = 'renda líquida'
    data.more.when['tcc.chunk.r1.1'] = '2027-01-09'
    data.more.quotes.schoueri18 = [{ id: 'q1', text: 'trecho', page: '170' }]
    data.more.off = ['2027-01-20']
    expect(readBackup(backupText(data))).toEqual(data)
  })

  it('arquivo estranho não derruba o app', () => {
    expect(readBackup('{{')).toBeNull()
    expect(readBackup('[]')).toBeNull()
    expect(readBackup('{"checks":3}')).toBeNull()
    const more = readMore({
      when: { a: 'ontem', b: '2027-01-09' },
      off: ['x', '2027-02-30'],
      quotes: { s: [1, { id: 'q', text: 'ok' }], t: 'nada' },
      sessions: [{ id: 'a', day: '2027-01-09', min: 'muito' }],
      live: { title: 'x' },
      dates: [{ id: 1 }],
      settings: { pace: 99, start: 'já', tccDays: [], order: ['redes'], minutes: 'x' },
    })
    expect(more.when).toEqual({ b: '2027-01-09' })
    expect(more.off).toEqual([])
    expect(more.quotes).toEqual({ s: [{ id: 'q', text: 'ok', page: '' }] })
    expect(more.sessions).toEqual([])
    expect(more.live).toBeNull()
    expect(more.settings.pace).toBe(8)
    expect(more.settings.start).toBe('2027-01-09')
    expect(more.settings.tccDays).toHaveLength(7)
    expect(more.settings.order[0]).toBe('redes')
  })
})
