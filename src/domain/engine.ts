/**
 * O motor da agenda. Nada tem data fixa: o que falta é distribuído a partir de hoje.
 * Pulou um dia? A fila anda sozinha e nada some.
 */
import { HOLIDAYS, addDays, diffDays, dow, maxISO } from './dates'
import { countDone, queueOf, type Checks, type QueueItem } from './course'
import { CHAPTERS, STEPS, draftId, stepDone, type Chapter, type Section, type Step } from './tcc'

/** Primeiro dia de estudo, na volta de Buenos Aires. */
export const PLAN_START = '2027-01-09'
export const DEFAULT_PACE = 4
export const PACES = [2, 3, 4, 5, 6] as const
/** 160 vídeos dão cerca de 70 h na conta da plataforma. */
export const LESSON_MINUTES = 26
export const TCC_MINUTES = 50

export type MyDate = { id: string; date: string; name: string }

export type PlanInput = {
  checks: Checks
  when: Record<string, string>
  skip: Record<string, boolean>
  start: string
  pace: number
  /** 0 = segunda … 6 = domingo */
  tccDays: number[]
  courseDays: number[]
  restHolidays: boolean
  off: string[]
  order: string[]
  dates: MyDate[]
}

/** Dia em que nada anda: folga marcada, prova ou feriado (se ele quiser). */
export function dayOff(input: PlanInput, iso: string): string | null {
  const exam = input.dates.find((item) => item.date === iso)
  if (exam) return exam.name
  if (input.off.includes(iso)) return 'Folga'
  if (input.restHolidays && HOLIDAYS[iso]) return HOLIDAYS[iso]
  return null
}

export function isTccDay(input: PlanInput, iso: string): boolean {
  return iso >= input.start && input.tccDays.includes(dow(iso)) && !dayOff(input, iso)
}
export function isCourseDay(input: PlanInput, iso: string): boolean {
  return iso >= input.start && input.courseDays.includes(dow(iso)) && !dayOff(input, iso)
}

const LIMIT = 366 * 3

/** Distribui a fila pelos dias que valem. `first` é quanto cabe no primeiro dia. */
function spread<T>(items: T[], from: string, valid: (iso: string) => boolean, perDay: number, first = perDay) {
  const days = new Map<string, T[]>()
  let finish: string | null = null
  let index = 0
  let day = from
  for (let guard = 0; index < items.length && guard < LIMIT; guard += 1) {
    if (valid(day)) {
      const room = day === from ? first : perDay
      if (room > 0) {
        days.set(day, items.slice(index, index + room))
        index += room
        finish = day
      }
    }
    day = addDays(day, 1)
  }
  return { days, finish }
}

// ---------------------------------------------------------------- TCC

export type TccPlan = {
  days: Map<string, Step[]>
  /** Passos fechados hoje. */
  doneToday: Step[]
  next: Step | null
  finish: string | null
  /** Último dia de leitura: o previsto ou, se já acabou, o dia em que acabou. */
  end: string
  planned: string
  /** Dias depois do plano original. Negativo é adiantado. */
  late: number
  left: number
  /** Folgas do plano que o atraso já consumiu. */
  usedSlack: number
}

/** O dia em que o passo foi fechado: a marca mais recente. */
export function stepDate(when: Record<string, string>, step: Step): string {
  return step.ticks.reduce((latest, tick) => maxISO(latest, when[tick.id] ?? ''), '')
}

function plannedFinish(
  count: number,
  input: PlanInput,
  valid: (input: PlanInput, iso: string) => boolean,
  perDay: number,
) {
  const clean = { ...input, off: [] }
  const slots = Array.from({ length: count }, (_, index) => index)
  return spread(slots, input.start, (iso) => valid(clean, iso), perDay).finish ?? input.start
}

export function planTcc(input: PlanInput, today: string): TccPlan {
  const { checks, when, skip } = input
  const planned = plannedFinish(STEPS.length, input, isTccDay, 1)
  const doneToday = STEPS.filter((step) => stepDone(checks, step) && stepDate(when, step) === today)
  const from = maxISO(today, input.start)
  const first = from === today && doneToday.length > 0 ? 0 : 1
  const valid = (iso: string) => isTccDay(input, iso)
  let pending = STEPS.filter((step) => !stepDone(checks, step) && !skip[step.key])
  let result = spread(pending, from, valid, 1, first)
  let usedSlack = 0
  while (result.finish && result.finish > planned) {
    const slack = pending.map((step) => step.kind).lastIndexOf('folga')
    if (slack < 0) break
    pending = pending.filter((_, index) => index !== slack)
    usedSlack += 1
    result = spread(pending, from, valid, 1, first)
  }
  return {
    days: result.days,
    doneToday,
    next: pending[0] ?? null,
    finish: result.finish,
    end: result.finish ?? (STEPS.reduce((latest, step) => maxISO(latest, stepDate(when, step)), '') || planned),
    planned,
    late: result.finish ? diffDays(planned, result.finish) : 0,
    left: pending.length,
    usedSlack,
  }
}

export function tccProgress(checks: Checks, skip: Record<string, boolean>) {
  const counted = STEPS.filter((step) => step.kind !== 'folga' && !(skip[step.key] && !stepDone(checks, step)))
  return { done: counted.filter((step) => stepDone(checks, step)).length, total: counted.length }
}

// ---------------------------------------------------------------- escrita

export type WritingTask = { chapter: Chapter; section: Section; target: string }

/** A meta de cada seção: o período do cronograma dividido por igual entre as seções. */
export function writingTargets(input: PlanInput, readingFinish: string): WritingTask[] {
  const tasks: WritingTask[] = []
  let from = addDays(readingFinish, 1)
  for (const chapter of CHAPTERS) {
    const days: string[] = []
    for (let day = from; day <= chapter.until; day = addDays(day, 1)) if (isTccDay(input, day)) days.push(day)
    chapter.sections.forEach((section, index) => {
      const at = Math.ceil(((index + 1) * days.length) / chapter.sections.length) - 1
      tasks.push({ chapter, section, target: days[at] ?? chapter.until })
    })
    from = maxISO(from, addDays(chapter.until, 1))
  }
  return tasks
}

export type WritingPlan = { tasks: WritingTask[]; current: WritingTask | null; done: number; starts: string }

export function planWriting(input: PlanInput, tcc: TccPlan): WritingPlan {
  const starts = addDays(tcc.end, 1)
  const tasks = writingTargets(input, tcc.end)
  const open = tasks.filter((task) => !input.checks[draftId(task.section.id)])
  return { tasks, current: open[0] ?? null, done: tasks.length - open.length, starts }
}

/**
 * O que escrever num dia. Hoje é sempre a primeira seção em aberto, mesmo com a meta vencida.
 * Para a frente, vale a meta de cada seção.
 */
export function writingOn(input: PlanInput, writing: WritingPlan, iso: string, today: string): WritingTask | null {
  if (iso < writing.starts || !isTccDay(input, iso) || !writing.current) return null
  if (iso <= today) return writing.current
  const open = writing.tasks.filter((task) => !input.checks[draftId(task.section.id)])
  const last = CHAPTERS[CHAPTERS.length - 1].until
  return open.find((task) => task.target >= iso) ?? (iso <= last ? writing.current : null)
}

// ---------------------------------------------------------------- curso

export type CoursePlan = {
  days: Map<string, QueueItem[]>
  doneToday: QueueItem[]
  queue: QueueItem[]
  next: QueueItem | null
  finish: string | null
  planned: string
  late: number
  left: number
}

export function planCourse(input: PlanInput, today: string): CoursePlan {
  const queue = queueOf(input.order)
  const planned = plannedFinish(queue.length, input, isCourseDay, input.pace)
  const pending = queue.filter((item) => !input.checks[item.lesson.id])
  const doneToday = queue.filter((item) => input.checks[item.lesson.id] && input.when[item.lesson.id] === today)
  const from = maxISO(today, input.start)
  const first = from === today ? Math.max(0, input.pace - doneToday.length) : input.pace
  const result = spread(pending, from, (iso) => isCourseDay(input, iso), input.pace, first)
  return {
    days: result.days,
    doneToday,
    queue,
    next: pending[0] ?? null,
    finish: result.finish,
    planned,
    late: result.finish ? diffDays(planned, result.finish) : 0,
    left: pending.length,
  }
}

/** Quando o curso acaba em cada ritmo, contando de hoje. */
export function finishByPace(input: PlanInput, today: string): Record<number, string | null> {
  return Object.fromEntries(PACES.map((pace) => [pace, planCourse({ ...input, pace }, today).finish]))
}

export function courseProgress(checks: Checks, order: string[]) {
  const queue = queueOf(order)
  return {
    done: countDone(
      checks,
      queue.map((item) => item.lesson),
    ),
    total: queue.length,
  }
}

// ---------------------------------------------------------------- histórico

export type Session = {
  id: string
  day: string
  kind: 'tcc' | 'curso' | 'escrita'
  key: string
  title: string
  min: number
  n?: number
}

/** Minutos por aula: a média das sessões dele, quando já dá para confiar. */
export function lessonMinutes(sessions: Session[]): { minutes: number; measured: boolean } {
  const list = sessions.filter((item) => item.kind === 'curso' && (item.n ?? 0) > 0)
  const lessons = list.reduce((sum, item) => sum + (item.n ?? 0), 0)
  if (lessons < 5) return { minutes: LESSON_MINUTES, measured: false }
  const minutes = list.reduce((sum, item) => sum + item.min, 0) / lessons
  return { minutes: Math.min(90, Math.max(5, minutes)), measured: true }
}

export function minutesOn(sessions: Session[], iso: string): number {
  return sessions.reduce((sum, item) => (item.day === iso ? sum + item.min : sum), 0)
}

/** Dias em que alguma coisa andou. */
export function activeDays(input: Pick<PlanInput, 'checks' | 'when'>, sessions: Session[]): Set<string> {
  const days = new Set<string>()
  for (const [id, day] of Object.entries(input.when)) if (day && input.checks[id]) days.add(day)
  for (const item of sessions) if (item.min >= 10) days.add(item.day)
  return days
}

/** Dias seguidos estudando. Folga, prova e dia sem plano não quebram a sequência. */
export function streak(input: PlanInput, sessions: Session[], today: string): number {
  const active = activeDays(input, sessions)
  let count = 0
  let day = today
  if (!active.has(day)) day = addDays(day, -1)
  for (let guard = 0; guard < LIMIT; guard += 1) {
    if (active.has(day)) count += 1
    else if (day < input.start || isTccDay(input, day) || isCourseDay(input, day)) break
    day = addDays(day, -1)
  }
  return count
}
