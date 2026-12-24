import { describe, expect, it } from 'vitest'
import { DEFAULT_ORDER } from './course'
import {
  finishByPace,
  isTccDay,
  lessonMinutes,
  planCourse,
  planTcc,
  planWriting,
  streak,
  tccProgress,
  writingOn,
  type PlanInput,
} from './engine'
import { SECTIONS, SOURCES, STEPS, draftId, sectionById, sourceById } from './tcc'

const base = (extra: Partial<PlanInput> = {}): PlanInput => ({
  checks: {},
  when: {},
  skip: {},
  start: '2027-01-09',
  pace: 4,
  tccDays: [0, 1, 2, 3, 4, 5, 6],
  courseDays: [0, 1, 2, 3, 4],
  restHolidays: false,
  off: [],
  order: DEFAULT_ORDER,
  dates: [{ id: 'tjsp', date: '2027-03-14', name: 'TJSP' }],
  ...extra,
})
const done = (steps: number, day: string): Partial<PlanInput> => {
  const ids = STEPS.slice(0, steps).flatMap((step) => step.ticks.map((tick) => tick.id))
  return {
    checks: Object.fromEntries(ids.map((id) => [id, true])),
    when: Object.fromEntries(ids.map((id) => [id, day])),
  }
}

describe('plano do TCC', () => {
  it('são 43 dias, de 09/01 a 20/02, como no plano original', () => {
    const plan = planTcc(base(), '2026-12-24')
    expect(STEPS).toHaveLength(43)
    expect([...plan.days.keys()][0]).toBe('2027-01-09')
    expect(plan.finish).toBe('2027-02-20')
    expect(plan.late).toBe(0)
  })

  it('dia perdido empurra a fila e gasta a folga antes de atrasar', () => {
    const plan = planTcc(base(done(3, '2027-01-11')), '2027-01-14')
    expect(plan.days.get('2027-01-14')?.[0].key).toBe('tcc.chunk.r1.4')
    expect(plan.usedSlack).toBe(2)
    expect(plan.late).toBe(0)
    const worse = planTcc(base(done(3, '2027-01-11')), '2027-01-20')
    expect(worse.late).toBe(6)
  })

  it('o que foi feito hoje segura o próximo para amanhã', () => {
    const plan = planTcc(base(done(1, '2027-01-09')), '2027-01-09')
    expect(plan.doneToday.map((step) => step.key)).toEqual(['tcc.chunk.r1.1'])
    expect(plan.days.has('2027-01-09')).toBe(false)
    expect(plan.days.get('2027-01-10')?.[0].key).toBe('tcc.chunk.r1.2')
  })

  it('pular os opcionais adianta o fim', () => {
    const optional = STEPS.filter((step) => step.optional)
    const plan = planTcc(base({ skip: Object.fromEntries(optional.map((step) => [step.key, true])) }), '2027-01-09')
    expect(optional).toHaveLength(7)
    expect(plan.late).toBe(-7)
    expect(tccProgress({}, {}).total).toBe(41)
  })

  it('respeita folga, prova e feriado', () => {
    const input = base({ off: ['2027-01-12'], restHolidays: true })
    expect(isTccDay(input, '2027-01-12')).toBe(false)
    expect(isTccDay(input, '2027-03-14')).toBe(false)
    expect(isTccDay(input, '2027-01-25')).toBe(false)
    expect(isTccDay(base(), '2027-01-25')).toBe(true)
  })

  it('toda fonte e toda seção citada existe', () => {
    for (const step of STEPS) {
      if (step.source) expect(sourceById(step.source), step.key).toBeDefined()
      for (const id of step.feeds) expect(sectionById(id), `${step.key} ${id}`).toBeDefined()
    }
    for (const source of SOURCES)
      for (const id of source.feeds) expect(sectionById(id), `${source.id} ${id}`).toBeDefined()
    const ids = STEPS.flatMap((step) => step.ticks.flatMap((tick) => [tick.id, ...(tick.also ?? [])]))
    expect(new Set(ids).size).toBe(ids.length)
  })
})

describe('escrita', () => {
  it('segue o cronograma do projeto', () => {
    const input = base()
    const writing = planWriting(input, planTcc(input, '2027-01-09'))
    expect(writing.starts).toBe('2027-02-21')
    expect(writing.tasks).toHaveLength(SECTIONS.length)
    const target = (id: string) => writing.tasks.find((task) => task.section.id === id)?.target ?? ''
    expect(target('2.4')).toBe('2027-03-31')
    expect(target('3.7')).toBe('2027-04-30')
    expect(target('4.6')).toBe('2027-05-31')
    expect(target('abnt')).toBe('2027-06-30')
    const now = '2027-01-09'
    expect(writingOn(input, writing, '2027-02-20', now)).toBeNull()
    expect(writingOn(input, writing, '2027-02-21', now)?.section.id).toBe('2.1')
    expect(writingOn(input, writing, '2027-04-30', now)?.section.id).toBe('3.7')
  })

  it('pula a seção que já tem rascunho', () => {
    const input = base({ checks: { [draftId('2.1')]: true } })
    const writing = planWriting(input, planTcc(input, '2027-01-09'))
    expect(writing.current?.section.id).toBe('2.2')
    expect(writingOn(input, writing, '2027-02-21', '2027-01-09')?.section.id).toBe('2.2')
  })
})

describe('escrita atrasada', () => {
  it('não passa por cima da seção que ficou para trás', () => {
    const input = base()
    const writing = planWriting(input, planTcc(input, '2027-01-09'))
    const task = writingOn(input, writing, '2027-03-20', '2027-03-20')
    expect(task?.section.id).toBe('2.1')
    expect(String(task?.target) < '2027-03-20').toBe(true)
  })
})

describe('plano do curso', () => {
  it('começa na segunda, 4 por dia útil, e acaba em junho', () => {
    const plan = planCourse(base(), '2026-12-24')
    expect([...plan.days.keys()][0]).toBe('2027-01-11')
    expect(plan.days.get('2027-01-11')).toHaveLength(4)
    expect(plan.days.has('2027-01-16')).toBe(false)
    expect(plan.days.size).toBe(111)
    expect(plan.finish).toBe('2027-06-14')
  })

  it('aula feita hoje conta para a cota de hoje', () => {
    const first = planCourse(base(), '2027-01-11').days.get('2027-01-11') ?? []
    const ids = first.slice(0, 3).map((item) => item.lesson.id)
    const plan = planCourse(
      base({
        checks: Object.fromEntries(ids.map((id) => [id, true])),
        when: Object.fromEntries(ids.map((id) => [id, '2027-01-11'])),
      }),
      '2027-01-11',
    )
    expect(plan.doneToday).toHaveLength(3)
    expect(plan.days.get('2027-01-11')?.map((item) => item.lesson.id)).toEqual([first[3].lesson.id])
  })

  it('dia perdido não some: as aulas vão para a frente', () => {
    const plan = planCourse(base(), '2027-01-13')
    expect(plan.days.get('2027-01-13')?.[0].lesson.title).toBe('Legalidade tributária')
    expect(plan.late).toBe(2)
  })

  it('mostra o fim de cada ritmo', () => {
    const finish = finishByPace(base(), '2027-01-11')
    expect(finish[4]).toBe('2027-06-14')
    expect(String(finish[6]) < String(finish[2])).toBe(true)
  })
})

describe('histórico', () => {
  it('mede o tempo por aula quando há sessões que bastam', () => {
    expect(lessonMinutes([])).toEqual({ minutes: 26, measured: false })
    const session = { id: 'a', day: '2027-01-11', kind: 'curso' as const, key: '', title: '', min: 120, n: 4 }
    expect(lessonMinutes([session]).measured).toBe(false)
    expect(lessonMinutes([session, { ...session, id: 'b' }])).toEqual({ minutes: 30, measured: true })
  })

  it('a sequência aguenta folga, mas não dia largado', () => {
    const days = ['2027-01-09', '2027-01-10', '2027-01-12']
    const checks = Object.fromEntries(days.map((day) => [day, true]))
    const when = Object.fromEntries(days.map((day) => [day, day]))
    expect(streak(base({ checks, when }), [], '2027-01-12')).toBe(1)
    expect(streak(base({ checks, when, off: ['2027-01-11'] }), [], '2027-01-12')).toBe(3)
    expect(streak(base({ checks, when, off: ['2027-01-11'] }), [], '2027-01-13')).toBe(3)
    expect(streak(base({ checks, when, off: ['2027-01-11'] }), [], '2027-01-14')).toBe(0)
  })
})
