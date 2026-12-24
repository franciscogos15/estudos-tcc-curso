/**
 * Traz as marcas da primeira versão para as aulas de verdade.
 * Lá o curso era marcado por dia (`curso.day.<data>`) ou por módulo (`az.m01`, `course.federais`),
 * com contagens que misturavam vídeo e PDF. Aqui a fila antiga é refeita só para traduzir.
 */
import { addDays, dow } from './dates'
import { lessonsOfCourse, moduleByKey, type Checks, type Lesson } from './course'

const OLD_START = '2027-01-11'
/** Itens por módulo na versão antiga, do M01 ao M20 (vídeos e materiais juntos). */
const OLD_AZ = [9, 11, 4, 13, 4, 8, 7, 17, 6, 6, 4, 4, 9, 8, 5, 8, 8, 5, 4, 12]
/** Cursos na ordem antiga, com a contagem de lá. Zero é curso só de material. */
const OLD_COURSES: [string, number][] = [
  ['municipais', 5],
  ['estaduais', 10],
  ['federais', 65],
  ['transacao-avancado', 13],
  ['transacao-pratica', 12],
  ['reforma', 130],
  ['renda', 13],
  ['planejamento', 92],
  ['minicurso', 8],
  ['simples', 2],
  ['prospeccao', 3],
  ['redes', 1],
  ['modelos', 0],
  ['banco', 0],
]

const two = (n: number) => String(n).padStart(2, '0')
const moduleLessons = (key: string): Lesson[] => moduleByKey(key)?.lessons ?? []

/** M01 é o segundo módulo da planilha (o primeiro é o e-book). */
const azModule = (n: number) => moduleLessons(`az.${n + 1}`)
const azExtra = (n: number) => moduleLessons(`az.${n + 21}`)
/** O bloco da reforma no A a Z pula o módulo 10. */
const azReforma = (n: number) => (n === 10 ? [] : moduleLessons(`az.${n === 11 ? 37 : n + 27}`))

/** A fila antiga, item por item, já apontando para as aulas certas. */
function oldQueue(): Lesson[][] {
  const queue: Lesson[][] = []
  OLD_AZ.forEach((count, index) => {
    const lessons = azModule(index + 1)
    for (let n = 0; n < count; n += 1) queue.push(lessons[n] ? [lessons[n]] : [])
  })
  for (let n = 1; n <= 5; n += 1) queue.push(azExtra(n))
  for (let n = 1; n <= 11; n += 1) queue.push(azReforma(n))
  for (const [id, count] of OLD_COURSES) {
    const lessons = lessonsOfCourse(id)
    for (let n = 0; n < Math.max(1, count); n += 1) queue.push(count && lessons[n] ? [lessons[n]] : [])
  }
  return queue
}

function weekdayIndex(iso: string): number {
  let index = 0
  for (let day = OLD_START; day < iso; day = addDays(day, 1)) if (dow(day) < 5) index += 1
  return index
}

export type Migration = { checks: Checks; when: Record<string, string> }

/** Devolve só o que precisa ser somado ao progresso. */
export function migrateCourse(old: Checks, pace: number): Migration {
  const out: Migration = { checks: {}, when: {} }
  const mark = (lessons: Lesson[], day?: string) => {
    for (const lesson of lessons) {
      if (old[lesson.id]) continue
      out.checks[lesson.id] = true
      if (day && !out.when[lesson.id]) out.when[lesson.id] = day
    }
  }
  const queue = oldQueue()
  const days = Object.keys(old)
    .filter((id) => old[id] && /^curso\.day\.\d{4}-\d{2}-\d{2}$/.test(id))
    .map((id) => id.slice('curso.day.'.length))
    .sort()
  for (const day of days) {
    if (day < OLD_START || dow(day) > 4) continue
    const start = weekdayIndex(day) * pace
    for (const lessons of queue.slice(start, start + pace)) mark(lessons, day)
  }
  for (let n = 1; n <= 20; n += 1) if (old[`az.m${two(n)}`]) mark(azModule(n))
  for (let n = 1; n <= 5; n += 1) if (old[`az.extra.${n}`]) mark(azExtra(n))
  for (let n = 1; n <= 11; n += 1) if (old[`az.reforma.${two(n)}`]) mark(azReforma(n))
  for (const [id] of OLD_COURSES) if (old[`course.${id}`]) mark(lessonsOfCourse(id))
  return out
}
