import { HOLIDAYS, daysLabel, diffDays, formatBR, formatLong, isWeekday, nextWeekday, weekdaysIn } from './dates'
import {
  AZ_MODULES,
  COURSES,
  CURSO_FIRST_DAY,
  DEFAULT_CURSO_PACE,
  EXAMS,
  MIN_CURSO_HOUR,
  MIN_TCC_NORMAL,
  PLAN_START,
  SCHEDULE_AFTER_AZ,
  buildQueue,
  buildTccCalendar,
  courseCheckId,
  courseKey,
  library,
  readings,
  setupChecks,
  tccPlanEnd,
  type QueueItem,
  type TccEntry,
} from './plan'

export type Phase = 'before' | 'study'
export type Kind = 'prep' | 'rest' | 'task' | 'done'

export type TodayCard = {
  phase: Phase
  kind: Kind
  kicker: string
  title: string
  detail: string
  minutes: string
  short: string
  weekLine: string
  tag?: string
  optional?: boolean
  holiday?: string
  checks: { id: string; label: string }[]
  href?: string
  hrefLabel?: string
  anchor?: string
  footnote?: string
  groupId?: string
}

const calendar = buildTccCalendar()
const byDate = new Map(calendar.map((entry) => [entry.date, entry]))
const queue = buildQueue()
const TCC_END = tccPlanEnd()

export function getTccCalendar(): TccEntry[] {
  return calendar
}

export function getQueue(): QueueItem[] {
  return queue
}

export function phaseOf(iso: string): Phase {
  return iso < PLAN_START ? 'before' : 'study'
}

function emptyChecks(): TodayCard['checks'] {
  return []
}

function startCountdown(iso: string): string {
  return daysLabel(diffDays(iso, PLAN_START))
}

function tccFromEntry(entry: TccEntry): TodayCard {
  const holiday = HOLIDAYS[entry.date]
  let kicker = 'Ritmo normal'
  if (entry.optional) kicker = 'Opcional · pode pular'
  if (holiday) kicker = holiday
  const holidayNote = holiday
    ? `${holiday}. Se descansar, retome no próximo dia. O calendário não se rearruma sozinho.`
    : undefined
  const footnote = [entry.footnote, holidayNote].filter(Boolean).join(' ')
  return {
    phase: 'study',
    kind: 'task',
    kicker,
    title: entry.title,
    detail: entry.detail,
    minutes: MIN_TCC_NORMAL,
    short: entry.short,
    weekLine: `${entry.title} · ${entry.rowLabel}`,
    tag: entry.tag,
    optional: entry.optional,
    holiday,
    checks: entry.checks,
    href: entry.href,
    hrefLabel: entry.hrefLabel,
    anchor: entry.anchor,
    footnote: footnote || undefined,
  }
}

export function getTccToday(iso: string): TodayCard {
  if (iso < PLAN_START) {
    const first = calendar[0]
    return {
      phase: 'before',
      kind: 'prep',
      kicker: 'Antes do início',
      title: 'O plano ainda não começou',
      detail: `A leitura começa em ${formatBR(PLAN_START)}, depois da volta de Buenos Aires. Até lá não há trecho marcado. Se quiser, instale o Zotero e leia Como estudar: isso é preparação.`,
      minutes: '',
      short: 'Preparar',
      weekLine: 'Ainda não começou',
      checks: emptyChecks(),
      anchor: 'metodo',
      footnote: first
        ? `${startCountdown(iso)}. Primeiro trecho: ${formatBR(first.date)}, ${first.title}, ${MIN_TCC_NORMAL}.`
        : startCountdown(iso),
    }
  }
  const entry = byDate.get(iso)
  if (entry) return tccFromEntry(entry)
  return {
    phase: 'study',
    kind: 'done',
    kicker: 'Depois do roteiro',
    title: 'Calendário do capítulo 2 encerrado',
    detail: `O roteiro marcado vai até ${formatBR(TCC_END)}. Siga na lista: o que estiver sem Lido ou sem fichamento.`,
    minutes: '',
    short: 'Revisão',
    weekLine: 'Revisão da lista',
    checks: emptyChecks(),
    anchor: 'leituras',
  }
}

export function paceMinutes(pace: number): string {
  if (pace <= 2) return MIN_CURSO_HOUR
  if (pace === 3) return 'cerca de 1h20'
  return 'cerca de 1h45'
}

export function aulasPhrase(aulas: number[], total: number): string {
  if (aulas.length === 1) return `Aula ${aulas[0]} de ${total}.`
  if (aulas.length === 2) return `Aulas ${aulas[0]} e ${aulas[1]} de ${total}.`
  const last = aulas[aulas.length - 1]
  return `Aulas ${aulas.slice(0, -1).join(', ')} e ${last} de ${total}.`
}

function weekLineOf(title: string, aulas: number[], material?: boolean): string {
  if (material) return title
  if (aulas.length === 1) return `${title} · aula ${aulas[0]}`
  if (aulas.length === 2) return `${title} · aulas ${aulas[0]} e ${aulas[1]}`
  return `${title} · aulas ${aulas[0]} a ${aulas[aulas.length - 1]}`
}

type SliceGroup = {
  id: string
  title: string
  code: string
  aulas: number[]
  total: number
  href: string
  hrefLabel: string
  material?: boolean
}

function groupSlice(items: QueueItem[]): SliceGroup[] {
  const groups: SliceGroup[] = []
  for (const item of items) {
    const last = groups[groups.length - 1]
    if (last && last.id === item.groupId) last.aulas.push(item.aula)
    else {
      groups.push({
        id: item.groupId,
        title: item.title,
        code: item.code,
        aulas: [item.aula],
        total: item.total,
        href: item.href,
        hrefLabel: item.hrefLabel,
        material: item.material,
      })
    }
  }
  return groups
}

function studyDayIndex(iso: string): number | null {
  if (iso < CURSO_FIRST_DAY || !isWeekday(iso)) return null
  return weekdaysIn(CURSO_FIRST_DAY, iso).length - 1
}

/** Aulas do dia útil, a partir do início do plano. */
export function cursoSlice(iso: string, pace = DEFAULT_CURSO_PACE): QueueItem[] {
  const index = studyDayIndex(iso)
  if (index == null) return []
  const start = index * pace
  if (start >= queue.length) return []
  return queue.slice(start, start + pace)
}

function cursoFromSlice(iso: string, items: QueueItem[], pace: number): TodayCard {
  const holiday = HOLIDAYS[iso]
  const groups = groupSlice(items)
  const first = groups[0]
  const phrase = (group: SliceGroup) =>
    group.material ? 'Material para consultar, sem vídeo.' : aulasPhrase(group.aulas, group.total)
  const detail =
    groups.length === 1
      ? phrase(first)
      : groups.map((group) => `${group.title}. ${phrase(group)}`).join(' ')
  const holidayNote = holiday ? `${holiday}. Se pular, retome no próximo dia útil.` : undefined
  const end = formatLong(cursoOutlook(pace).finishDate)
  const baseNote = `Estimativa de tempo. A plataforma não publica a duração de cada aula. O calendário completo fecha em ${end}.`
  return {
    phase: 'study',
    kind: 'task',
    kicker: holiday ? holiday : 'Ritmo normal',
    title: first.title,
    detail,
    minutes: paceMinutes(pace),
    short: first.material ? first.code : first.code,
    weekLine: groups.length === 1 ? weekLineOf(first.title, first.aulas, first.material) : `${first.title} e mais`,
    holiday,
    checks: [{ id: `curso.day.${iso}`, label: 'Fiz a parte de hoje' }],
    href: first.href,
    hrefLabel: first.hrefLabel,
    anchor: first.id === 'extras' || first.id === 'reforma-az' ? 'az-extra' : first.id.startsWith('m') ? 'az' : 'outros',
    footnote: [baseNote, holidayNote].filter(Boolean).join(' '),
    groupId: first.id,
  }
}

export function getCursoToday(iso: string, pace = DEFAULT_CURSO_PACE): TodayCard {
  if (iso < PLAN_START) {
    const first = getCursoToday(CURSO_FIRST_DAY, pace)
    return {
      phase: 'before',
      kind: 'prep',
      kicker: 'Antes do início',
      title: 'O plano ainda não começou',
      detail: `O plano começa em ${formatBR(PLAN_START)}, depois da volta de Buenos Aires. As aulas ficam nos dias úteis, a partir de ${formatBR(CURSO_FIRST_DAY)}: ${pace} aulas por dia útil, ${paceMinutes(pace)}. Hoje não há aula.`,
      minutes: '',
      short: 'Preparar',
      weekLine: 'Ainda não começou',
      checks: emptyChecks(),
      footnote: `${startCountdown(iso)}. Primeira parte: ${formatBR(CURSO_FIRST_DAY)}, ${first.weekLine}.`,
    }
  }
  if (!isWeekday(iso)) {
    const next = nextWeekday(iso)
    const upcoming = cursoSlice(next, pace)
    const nextCard = upcoming.length ? cursoFromSlice(next, upcoming, pace) : null
    return {
      phase: 'study',
      kind: 'rest',
      kicker: 'Fim de semana',
      title: 'Sem aula hoje',
      detail: nextCard
        ? `O curso volta no próximo dia útil (${formatBR(next)}): ${nextCard.weekLine}.`
        : 'O curso fica nos dias úteis.',
      minutes: '',
      short: 'Descanso',
      weekLine: 'Descanso',
      checks: emptyChecks(),
      footnote: `O curso segue em ${pace} aulas por dia útil (${paceMinutes(pace)}).`,
    }
  }
  const items = cursoSlice(iso, pace)
  if (items.length === 0) {
    return {
      phase: 'study',
      kind: 'done',
      kicker: 'Fila encerrada',
      title: 'Fila do curso encerrada',
      detail: 'O calendário desta fila chegou ao fim. Use a lista para o que ficou sem marcar.',
      minutes: '',
      short: 'Fim',
      weekLine: 'Fila encerrada',
      checks: emptyChecks(),
      anchor: 'outros',
    }
  }
  return cursoFromSlice(iso, items, pace)
}

export type CursoDay = { date: string; items: QueueItem[] }

const calendarCache = new Map<number, CursoDay[]>()

/** Um dia útil por linha, do primeiro dia de aula até a última lição. */
export function cursoCalendar(pace = DEFAULT_CURSO_PACE): CursoDay[] {
  const cached = calendarCache.get(pace)
  if (cached) return cached
  const days: CursoDay[] = []
  let date = CURSO_FIRST_DAY
  for (let index = 0; index < queue.length; index += pace) {
    days.push({ date, items: queue.slice(index, index + pace) })
    date = nextWeekday(date)
  }
  calendarCache.set(pace, days)
  return days
}

export type Outlook = {
  total: number
  days: number
  startDate: string
  finishDate: string
}

export function cursoOutlook(pace: number): Outlook {
  const days = cursoCalendar(pace)
  return {
    total: queue.length,
    days: days.length,
    startDate: days[0]?.date ?? CURSO_FIRST_DAY,
    finishDate: days[days.length - 1]?.date ?? CURSO_FIRST_DAY,
  }
}

export type CourseTally = { id: string; name: string; done: number; total: number }

export function courseTallies(checks: Record<string, boolean>, pace = DEFAULT_CURSO_PACE): CourseTally[] {
  const totals = new Map<string, number>()
  for (const item of queue) {
    const key = courseKey(item.groupId)
    totals.set(key, (totals.get(key) ?? 0) + 1)
  }
  const done = new Map<string, number>()
  for (const day of cursoCalendar(pace)) {
    if (!checks[`curso.day.${day.date}`]) continue
    for (const item of day.items) {
      const key = courseKey(item.groupId)
      done.set(key, (done.get(key) ?? 0) + 1)
    }
  }
  return (['az', ...SCHEDULE_AFTER_AZ] as const).map((id) => ({
    id,
    name: id === 'az' ? 'A a Z 2026' : (COURSES.find((course) => course.id === id)?.name ?? id),
    done: done.get(id) ?? 0,
    total: totals.get(id) ?? 0,
  }))
}

export function lessonsDone(checks: Record<string, boolean>, pace = DEFAULT_CURSO_PACE): number {
  return courseTallies(checks, pace).reduce((sum, course) => sum + course.done, 0)
}

export function countDone(checks: Record<string, boolean>, ids: string[]): number {
  return ids.filter((id) => checks[id]).length
}

export function tccRequiredIds(): string[] {
  const ids = setupChecks.map((item) => item.id)
  for (const reading of readings) {
    if (!reading.optional) ids.push(...reading.checks.map((item) => item.id))
  }
  return ids
}

export function tccOptionalIds(): string[] {
  const ids: string[] = []
  for (const reading of readings) {
    if (reading.optional) ids.push(...reading.checks.map((item) => item.id))
    for (const extra of reading.extras ?? []) ids.push(extra.id)
  }
  return [...new Set(ids)]
}

export function tccChunkIds(): string[] {
  const required = new Set(tccRequiredIds())
  const optional = new Set(tccOptionalIds())
  const ids = calendar.flatMap((entry) => entry.checks.map((item) => item.id))
  return [...new Set(ids.filter((id) => !required.has(id) && !optional.has(id)))]
}

export function libraryIds(): string[] {
  return library.map((item) => item.id)
}

export function moduleIds(): string[] {
  return AZ_MODULES.map((mod) => `az.${mod.id}`)
}

export function otherCourseIds(): string[] {
  return COURSES.filter((course) => course.id !== 'az').map((course) => courseCheckId(course.id))
}

export function nextCourseId(checks: Record<string, boolean>): string | null {
  for (const id of SCHEDULE_AFTER_AZ) {
    if (!checks[courseCheckId(id)]) return id
  }
  return null
}

export function examOn(iso: string): (typeof EXAMS)[number] | undefined {
  return EXAMS.find((exam) => exam.date === iso)
}

export function tccCatchupDates(): string[] {
  return calendar.filter((entry) => entry.readingId === 'catchup').map((entry) => entry.date)
}

export { PLAN_START, TCC_END }
