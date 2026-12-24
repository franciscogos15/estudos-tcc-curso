import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { diffDays, saoPauloToday } from './domain/dates'
import { homeOf } from './domain/course'
import {
  lessonMinutes,
  planCourse,
  planTcc,
  planWriting,
  type CoursePlan,
  type PlanInput,
  type Session,
  type TccPlan,
  type WritingPlan,
} from './domain/engine'
import { stepByKey, type Step, type Tick } from './domain/tcc'
import {
  KEY,
  MORE_KEY,
  emptyData,
  loadData,
  newId,
  saveData,
  type Data,
  type Live,
  type More,
  type Quote,
  type Settings,
} from './storage'

export type Tab = 'hoje' | 'tcc' | 'curso' | 'agenda' | 'fichas'
export const TABS: { id: Tab; label: string }[] = [
  { id: 'hoje', label: 'Hoje' },
  { id: 'tcc', label: 'TCC' },
  { id: 'curso', label: 'Curso' },
  { id: 'agenda', label: 'Agenda' },
  { id: 'fichas', label: 'Fichas' },
]

export type Sheet =
  | { t: 'step'; key: string }
  | { t: 'module'; key: string }
  | { t: 'course'; id: string }
  | { t: 'section'; id: string }
  | { t: 'source'; id: string }
  | { t: 'board'; id: 'rubricas' | 'comparado' }
  | { t: 'settings' }
  | { t: 'island' }
  | { t: 'search' }
  | { t: 'method' }
  | { t: 'dates' }
  | { t: 'ask'; title: string; text: string; yes: string; danger?: boolean; run: () => void }

export type Toast = { id: string; text: string; undo?: boolean }

type App = {
  today: string
  data: Data
  input: PlanInput
  tcc: TccPlan
  writing: WritingPlan
  course: CoursePlan
  lesson: { minutes: number; measured: boolean }
  tab: Tab
  setTab: (tab: Tab) => void
  /** Aba de dentro de cada tela, para voltar onde estava. */
  sub: Record<string, string>
  setSub: (key: string, value: string) => void
  day: string
  setDay: (day: string) => void
  sheets: Sheet[]
  open: (sheet: Sheet) => void
  close: () => void
  closeAll: () => void
  sessionOpen: boolean
  showSession: (open: boolean) => void
  toast: Toast | null
  say: (text: string) => void
  undo: () => void
  act: Actions
}

type Actions = {
  mark: (ids: string[], on: boolean, text?: string) => void
  tick: (tick: Tick, on: boolean) => void
  finishStep: (step: Step, on: boolean) => void
  text: (id: string, value: string) => void
  skip: (key: string, on: boolean) => void
  dayOff: (day: string, on: boolean) => void
  setting: (change: Partial<Settings>) => void
  quotes: (source: string, change: (list: Quote[]) => Quote[]) => void
  feeds: (source: string, list: string[]) => void
  note: (id: string | null, text: string) => string
  more: (change: (more: More) => More, text?: string) => void
  start: (live: Omit<Live, 'since' | 'kept' | 'rang' | 'lessons' | 'day'>) => void
  live: (change: (live: Live) => Live) => void
  stop: (finished: boolean) => void
  replace: (data: Data, text: string) => void
  reset: () => void
  hint: () => void
}

const Ctx = createContext<App | null>(null)

export function useApp(): App {
  const value = useContext(Ctx)
  if (!value) throw new Error('useApp fora do provedor')
  return value
}

/** O dia vira sozinho com o app aberto ou quando ele volta para a tela. */
function useToday(): string {
  const [today, setToday] = useState(() => saoPauloToday())
  useEffect(() => {
    const check = () => setToday(saoPauloToday())
    const timer = window.setInterval(check, 20_000)
    document.addEventListener('visibilitychange', check)
    window.addEventListener('focus', check)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', check)
      window.removeEventListener('focus', check)
    }
  }, [])
  return today
}

export function planInput(data: Data): PlanInput {
  const { settings } = data.more
  return {
    checks: data.checks,
    when: data.more.when,
    skip: data.more.skip,
    off: data.more.off,
    dates: data.more.dates,
    start: settings.start,
    pace: settings.pace,
    tccDays: settings.tccDays,
    courseDays: settings.courseDays,
    restHolidays: settings.restHolidays,
    order: settings.order,
  }
}

export function liveMs(live: Live, now = Date.now()): number {
  return live.kept + (live.since == null ? 0 : Math.max(0, now - live.since))
}

/** Sessão encerrada vira histórico, se durou pelo menos um minuto. */
function closeLive(data: Data, live: Live): Session[] {
  const min = Math.round(liveMs(live) / 60000)
  if (min < 1) return data.more.sessions
  const old = new Set(live.lessons)
  const lessons = Object.keys(data.checks).filter((id) => data.checks[id] && homeOf(id) && !old.has(id)).length
  const session: Session = { id: newId('s'), day: live.day, kind: live.kind, key: live.key, title: live.title, min }
  return [...data.more.sessions, live.kind === 'curso' ? { ...session, n: lessons } : session]
}

function startTab(): Tab {
  const query = new URLSearchParams(window.location.search)
  if (query.has('dia')) return 'agenda'
  const asked = query.get('aba')
  return TABS.find((tab) => tab.id === asked)?.id ?? 'hoje'
}

export function AppProvider({ children }: { children: ReactNode }) {
  const today = useToday()
  const [data, setData] = useState<Data>(loadData)
  const [tab, setTabState] = useState<Tab>(startTab)
  const [sub, setSubState] = useState<Record<string, string>>({})
  const [day, setDay] = useState(() => {
    const asked = new URLSearchParams(window.location.search).get('dia')
    return asked && /^\d{4}-\d{2}-\d{2}$/.test(asked) ? asked : saoPauloToday()
  })
  const [sheets, setSheets] = useState<Sheet[]>([])
  const [sessionOpen, showSession] = useState(false)
  const [toast, setToast] = useState<Toast | null>(null)
  const before = useRef<Data | null>(null)
  const scroll = useRef<Partial<Record<Tab, number>>>({})
  const failed = useRef(false)

  const input = useMemo(
    () => planInput(data),
    [data.checks, data.more.when, data.more.skip, data.more.off, data.more.dates, data.more.settings],
  )
  const tcc = useMemo(() => planTcc(input, today), [input, today])
  const writing = useMemo(() => planWriting(input, tcc), [input, tcc])
  const course = useMemo(() => planCourse(input, today), [input, today])
  const lesson = useMemo(() => lessonMinutes(data.more.sessions), [data.more.sessions])

  useEffect(() => {
    const ok = saveData(data)
    if (!ok && !failed.current)
      setToast({ id: newId('t'), text: 'Não consegui salvar. O aparelho pode estar sem espaço.' })
    failed.current = !ok
  }, [data])

  // Outra janela do mesmo navegador mexeu no progresso: fica com o mais novo.
  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key === KEY || event.key === MORE_KEY) setData(loadData())
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), toast.undo ? 6000 : 3200)
    return () => window.clearTimeout(timer)
  }, [toast])

  const setTab = useCallback((next: Tab) => {
    setTabState((current) => {
      if (current === next) {
        window.scrollTo({ top: 0, behavior: 'smooth' })
        return current
      }
      scroll.current[current] = window.scrollY
      const top = scroll.current[next] ?? 0
      requestAnimationFrame(() => window.scrollTo(0, top))
      return next
    })
  }, [])
  const setSub = useCallback(
    (key: string, value: string) => setSubState((current) => ({ ...current, [key]: value })),
    [],
  )
  const open = useCallback((sheet: Sheet) => setSheets((current) => [...current, sheet]), [])
  const close = useCallback(() => setSheets((current) => current.slice(0, -1)), [])
  const closeAll = useCallback(() => setSheets([]), [])
  const say = useCallback((text: string) => setToast({ id: newId('t'), text }), [])
  const undo = useCallback(() => {
    if (before.current) setData(before.current)
    before.current = null
    setToast(null)
  }, [])

  const act = useMemo<Actions>(() => {
    const change = (fn: (data: Data) => Data, text?: string) => {
      setData((current) => {
        if (text) before.current = current
        return fn(current)
      })
      if (text) setToast({ id: newId('t'), text, undo: true })
    }
    const more = (fn: (more: More) => More, text?: string) => change((d) => ({ ...d, more: fn(d.more) }), text)
    const mark: Actions['mark'] = (ids, on, text) =>
      change((d) => {
        const checks = { ...d.checks }
        const when = { ...d.more.when }
        const now = saoPauloToday()
        for (const id of ids) {
          if (on) {
            if (!checks[id]) when[id] = now
            checks[id] = true
          } else {
            delete checks[id]
            delete when[id]
          }
        }
        return { ...d, checks, more: { ...d.more, when } }
      }, text)
    return {
      mark,
      more,
      tick: (tick, on) => mark([tick.id, ...(tick.also ?? [])], on),
      finishStep: (step, on) =>
        mark(
          step.ticks.flatMap((tick) => [tick.id, ...(tick.also ?? [])]),
          on,
        ),
      text: (id, value) =>
        change((d) => {
          const texts = { ...d.texts }
          if (value.trim()) texts[id] = value
          else delete texts[id]
          return { ...d, texts }
        }),
      skip: (key, on) =>
        more(
          (m) => {
            const skip = { ...m.skip }
            if (on) skip[key] = true
            else delete skip[key]
            return { ...m, skip }
          },
          on ? 'Pulado. A fila andou.' : undefined,
        ),
      dayOff: (day, on) =>
        more(
          (m) => ({ ...m, off: on ? [...new Set([...m.off, day])].sort() : m.off.filter((item) => item !== day) }),
          on ? 'Folga marcada. O resto foi para a frente.' : undefined,
        ),
      setting: (value) => more((m) => ({ ...m, settings: { ...m.settings, ...value } })),
      quotes: (source, fn) =>
        more((m) => {
          const quotes = { ...m.quotes }
          const list = fn(quotes[source] ?? [])
          if (list.length) quotes[source] = list
          else delete quotes[source]
          return { ...m, quotes }
        }),
      feeds: (source, list) => more((m) => ({ ...m, feeds: { ...m.feeds, [source]: list } })),
      note: (id, text) => {
        const key = id ?? newId('n')
        more((m) => {
          const exists = m.notes.some((note) => note.id === key)
          if (!exists) return { ...m, notes: [{ id: key, day: saoPauloToday(), text }, ...m.notes] }
          return { ...m, notes: m.notes.map((note) => (note.id === key ? { ...note, text } : note)) }
        })
        return key
      },
      start: (live) => {
        change((d) => {
          const old = d.more.live
          // A mesma sessão continua de onde estava; outra em aberto é guardada antes.
          if (old && old.kind === live.kind && old.key === live.key)
            return old.since == null ? { ...d, more: { ...d.more, live: { ...old, since: Date.now() } } } : d
          return {
            ...d,
            more: {
              ...d.more,
              sessions: old ? closeLive(d, old) : d.more.sessions,
              live: {
                ...live,
                since: Date.now(),
                kept: 0,
                rang: false,
                day: saoPauloToday(),
                lessons: Object.keys(d.checks).filter((id) => d.checks[id] && id.startsWith('c.')),
              },
            },
          }
        })
        setSheets([])
        showSession(true)
      },
      live: (fn) => more((m) => (m.live ? { ...m, live: fn(m.live) } : m)),
      stop: (finished) => {
        change((d) => {
          const { live } = d.more
          if (!live) return d
          const now = saoPauloToday()
          const checks = { ...d.checks }
          const when = { ...d.more.when }
          const step = finished && live.kind === 'tcc' ? stepByKey(live.key) : undefined
          for (const id of step?.ticks.flatMap((tick) => [tick.id, ...(tick.also ?? [])]) ?? []) {
            if (!checks[id]) when[id] = now
            checks[id] = true
          }
          return {
            ...d,
            checks,
            more: { ...d.more, when, live: null, sessions: closeLive(d, live) },
          }
        })
        showSession(false)
      },
      replace: (data, text) => change(() => data, text),
      reset: () => change(() => emptyData(), 'Tudo apagado neste aparelho.'),
      hint: () => change((d) => ({ ...d, hideInstallHint: true })),
    }
  }, [])

  const value: App = {
    today,
    data,
    input,
    tcc,
    writing,
    course,
    lesson,
    tab,
    setTab,
    sub,
    setSub,
    day,
    setDay,
    sheets,
    open,
    close,
    closeAll,
    sessionOpen,
    showSession,
    toast,
    say,
    undo,
    act,
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

/** "no prazo", "4 dias depois do plano", "2 dias antes do plano" */
export function lateLabel(late: number): string {
  if (late === 0) return 'no prazo'
  const n = Math.abs(late)
  return `${n}\u00a0${n === 1 ? 'dia' : 'dias'} ${late > 0 ? 'depois' : 'antes'} do plano`
}

export function backupAge(data: Data, today: string): number | null {
  return data.more.backup ? diffDays(data.more.backup, today) : null
}
