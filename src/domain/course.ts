/** Cursos, módulos e aulas do Formação Tributária. */
import { MODULE_DATA } from './course-data'

export const COURSE_HOME = 'https://cursos.formacaotributaria.com.br'

export type Course = { id: string; name: string; product: string }

/** Na ordem da plataforma. */
export const COURSES: Course[] = [
  { id: 'az', name: 'A a Z', product: '670972' },
  { id: 'reforma', name: 'Reforma Tributária', product: '670968' },
  { id: 'planejamento', name: 'Planejamento Patrimonial', product: '670963' },
  { id: 'federais', name: 'Teses Federais', product: '670967' },
  { id: 'renda', name: 'Reforma da Renda', product: '670966' },
  { id: 'transacao-avancado', name: 'Transação Avançado', product: '670964' },
  { id: 'transacao-pratica', name: 'Transação na Prática', product: '670960' },
  { id: 'estaduais', name: 'Teses Estaduais', product: '670965' },
  { id: 'minicurso', name: 'Impostos de Transmissão', product: '670959' },
  { id: 'municipais', name: 'Teses Municipais', product: '670971' },
  { id: 'simples', name: 'Recuperação no Simples', product: '670970' },
  { id: 'prospeccao', name: 'Prospecção', product: '670961' },
  { id: 'redes', name: 'Redes Sociais', product: '670969' },
  { id: 'modelos', name: 'Modelos de Contratos', product: '670958' },
  { id: 'banco', name: 'Banco de Petições', product: '670962' },
]

/** A ordem do plano: A a Z inteiro, depois as teses curtas, a reforma e o resto. */
export const DEFAULT_ORDER = [
  'az',
  'municipais',
  'estaduais',
  'federais',
  'transacao-avancado',
  'transacao-pratica',
  'reforma',
  'renda',
  'planejamento',
  'minicurso',
  'simples',
  'prospeccao',
  'redes',
  'modelos',
  'banco',
]

export type Lesson = { id: string; title: string; n: number }
export type Module = {
  key: string
  course: string
  label: string
  name: string
  short: string
  lessons: Lesson[]
  materials: string[]
  /** Módulo de onde o vídeo é repetido. */
  same?: string
}

export function courseUrl(id: string): string {
  const course = courseById(id)
  return course ? `${COURSE_HOME}/area/conteudo/produto/${course.product}` : COURSE_HOME
}

const courseMap = new Map(COURSES.map((course) => [course.id, course]))
export function courseById(id: string): Course | undefined {
  return courseMap.get(id)
}

const lessonsOf = new Map<string, Lesson[]>()
for (const row of MODULE_DATA) {
  if (row.same) continue
  const key = `${row.c}.${row.o}`
  lessonsOf.set(
    key,
    (row.v ?? []).map((title, index) => ({ id: `c.${key}.${index + 1}`, title, n: index + 1 })),
  )
}

export const MODULES: Module[] = MODULE_DATA.map((row) => ({
  key: `${row.c}.${row.o}`,
  course: row.c,
  label: row.k,
  name: row.n,
  short: row.s,
  lessons: lessonsOf.get(row.same ?? `${row.c}.${row.o}`) ?? [],
  materials: row.m ?? [],
  same: row.same,
}))

const moduleMap = new Map(MODULES.map((mod) => [mod.key, mod]))
export function moduleByKey(key: string): Module | undefined {
  return moduleMap.get(key)
}

const byCourse = new Map<string, Module[]>()
for (const mod of MODULES) byCourse.set(mod.course, [...(byCourse.get(mod.course) ?? []), mod])
export function modulesOf(course: string): Module[] {
  return byCourse.get(course) ?? []
}

export function lessonsOfCourse(course: string): Lesson[] {
  return modulesOf(course).flatMap((mod) => mod.lessons)
}

export type QueueItem = { lesson: Lesson; mod: Module }

/** Guarda só cursos que existem e completa com os que faltarem. */
export function cleanOrder(order: unknown): string[] {
  const list = Array.isArray(order)
    ? order.filter((id): id is string => typeof id === 'string' && courseMap.has(id))
    : []
  return [...new Set([...list, ...DEFAULT_ORDER])]
}

/** Cada vídeo entra uma vez só, no primeiro curso da ordem em que ele aparece. */
export function queueOf(order: string[]): QueueItem[] {
  const seen = new Set<string>()
  const queue: QueueItem[] = []
  for (const id of order) {
    for (const mod of modulesOf(id)) {
      for (const lesson of mod.lessons) {
        if (seen.has(lesson.id)) continue
        seen.add(lesson.id)
        queue.push({ lesson, mod })
      }
    }
  }
  return queue
}

export const ALL_LESSONS: Lesson[] = [...lessonsOf.values()].flat()
const lessonHome = new Map<string, Module>()
for (const mod of MODULES) if (!mod.same) for (const lesson of mod.lessons) lessonHome.set(lesson.id, mod)
export function homeOf(lessonId: string): Module | undefined {
  return lessonHome.get(lessonId)
}
const lessonMap = new Map(ALL_LESSONS.map((lesson) => [lesson.id, lesson]))
export function lessonById(id: string): Lesson | undefined {
  return lessonMap.get(id)
}

export type Checks = Record<string, boolean>

export function countDone(checks: Checks, lessons: Lesson[]): number {
  let n = 0
  for (const lesson of lessons) if (checks[lesson.id]) n += 1
  return n
}

export function moduleRatio(checks: Checks, mod: Module): number {
  return mod.lessons.length ? countDone(checks, mod.lessons) / mod.lessons.length : 0
}

/** "Módulo 1 do A a Z" */
export function moduleWhere(mod: Module): string {
  const course = courseById(mod.course)?.name ?? ''
  return mod.label === 'Curso' ? course : `${course}, ${mod.label.toLowerCase()}`
}
