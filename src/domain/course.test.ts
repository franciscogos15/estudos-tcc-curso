import { describe, expect, it } from 'vitest'
import {
  ALL_LESSONS,
  COURSES,
  DEFAULT_ORDER,
  MODULES,
  cleanOrder,
  lessonsOfCourse,
  moduleByKey,
  queueOf,
} from './course'

describe('curso', () => {
  it('tem os números do panorama: 514 vídeos, 443 diferentes', () => {
    const videos = MODULES.reduce((sum, mod) => sum + mod.lessons.length, 0)
    expect(videos).toBe(514)
    expect(ALL_LESSONS).toHaveLength(443)
    expect(new Set(ALL_LESSONS.map((lesson) => lesson.id)).size).toBe(443)
  })

  it('conta só vídeo nos módulos: o M01 tem 7 aulas, não 9', () => {
    expect(moduleByKey('az.2')?.lessons).toHaveLength(7)
    const az = MODULES.filter((mod) => mod.course === 'az' && /^Módulo/.test(mod.label))
    expect(az).toHaveLength(20)
    expect(az.reduce((sum, mod) => sum + mod.lessons.length, 0)).toBe(113)
    expect(lessonsOfCourse('az')).toHaveLength(160)
  })

  it('a repetida é a mesma aula: marcar uma marca a outra', () => {
    expect(moduleByKey('reforma.26')?.lessons).toBe(moduleByKey('az.22')?.lessons)
    expect(moduleByKey('planejamento.13')?.lessons).toBe(moduleByKey('az.24')?.lessons)
    expect(moduleByKey('reforma.67')?.lessons).toBe(moduleByKey('renda.1')?.lessons)
  })

  it('a fila passa por cada vídeo uma vez, em qualquer ordem', () => {
    const ids = (order: string[]) => queueOf(order).map((item) => item.lesson.id)
    const normal = ids(DEFAULT_ORDER)
    const inverse = ids([...DEFAULT_ORDER].reverse())
    expect(normal).toHaveLength(443)
    expect(new Set(inverse)).toEqual(new Set(normal))
    expect(queueOf(DEFAULT_ORDER)[0].lesson.title).toBe('Legalidade tributária')
  })

  it('conserta uma ordem estranha', () => {
    expect(cleanOrder(['federais', 'nada', 'federais'])[0]).toBe('federais')
    expect(cleanOrder(null)).toEqual(DEFAULT_ORDER)
    expect(cleanOrder(['banco'])).toHaveLength(COURSES.length)
  })
})
