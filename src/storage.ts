/**
 * O que fica guardado no aparelho.
 * `estudos-francisco-v1` continua no formato da primeira versão (marcas, notas e ritmo).
 * O que é novo mora em `estudos-francisco-mais-v1`, para a versão antiga abrir sem estragar nada.
 */
import { isISO } from './domain/dates'
import { DEFAULT_ORDER, cleanOrder } from './domain/course'
import { DEFAULT_PACE, PLAN_START, type MyDate, type Session } from './domain/engine'
import { migrateCourse } from './domain/migrate'

export const KEY = 'estudos-francisco-v1'
export const MORE_KEY = 'estudos-francisco-mais-v1'

export type Theme = 'auto' | 'claro' | 'escuro'
export type Settings = {
  theme: Theme
  start: string
  pace: number
  tccDays: number[]
  courseDays: number[]
  restHolidays: boolean
  order: string[]
  minutes: number
  sound: boolean
  awake: boolean
  island: boolean
  islandBack: boolean
}
export type Quote = { id: string; text: string; page: string; section?: string }
export type Note = { id: string; day: string; text: string }
export type Live = {
  kind: Session['kind']
  key: string
  title: string
  sub: string
  /** Quando a contagem atual começou, em ms. Nulo é pausada. */
  since: number | null
  /** Tempo já somado antes da última pausa, em ms. */
  kept: number
  goal: number
  day: string
  rang: boolean
  /** Aulas já marcadas quando a sessão começou. */
  lessons: string[]
}
export type More = {
  when: Record<string, string>
  skip: Record<string, boolean>
  off: string[]
  quotes: Record<string, Quote[]>
  notes: Note[]
  feeds: Record<string, string[]>
  sessions: Session[]
  live: Live | null
  dates: MyDate[]
  /** Dias exatos das entregas, quando a faculdade marcar. */
  milestones: Record<string, string>
  settings: Settings
  backup: string
  migrated: boolean
}
export type Data = {
  checks: Record<string, boolean>
  texts: Record<string, string>
  hideInstallHint: boolean
  more: More
}

export const DEFAULT_SETTINGS: Settings = {
  theme: 'auto',
  start: PLAN_START,
  pace: DEFAULT_PACE,
  tccDays: [0, 1, 2, 3, 4, 5, 6],
  courseDays: [0, 1, 2, 3, 4],
  restHolidays: false,
  order: DEFAULT_ORDER,
  minutes: 50,
  sound: true,
  awake: true,
  island: false,
  islandBack: false,
}

export function emptyMore(): More {
  return {
    when: {},
    skip: {},
    off: [],
    quotes: {},
    notes: [],
    feeds: {},
    sessions: [],
    live: null,
    dates: [{ id: 'tjsp', date: '2027-03-14', name: 'Prova do TJSP' }],
    milestones: {},
    settings: { ...DEFAULT_SETTINGS },
    backup: '',
    migrated: true,
  }
}

export function emptyData(): Data {
  return { checks: {}, texts: {}, hideInstallHint: false, more: emptyMore() }
}

// ---------------------------------------------------------------- leitura desconfiada

type Dict = Record<string, unknown>
const isDict = (value: unknown): value is Dict => Boolean(value) && typeof value === 'object' && !Array.isArray(value)
const pick = <T>(value: unknown, test: (item: unknown) => item is T): Record<string, T> => {
  const out: Record<string, T> = {}
  if (isDict(value)) for (const [key, item] of Object.entries(value)) if (test(item)) out[key] = item
  return out
}
const isStr = (value: unknown): value is string => typeof value === 'string'
const isBool = (value: unknown): value is boolean => typeof value === 'boolean'
const isNum = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value)
const list = (value: unknown): unknown[] => (Array.isArray(value) ? value : [])
const between = (value: unknown, min: number, max: number, fallback: number) =>
  isNum(value) ? Math.min(max, Math.max(min, Math.round(value))) : fallback
const days = (value: unknown, fallback: number[]) => {
  if (!Array.isArray(value)) return fallback
  const out = [...new Set(value.filter((n): n is number => Number.isInteger(n) && n >= 0 && n <= 6))].sort()
  return out.length ? out : fallback
}

export function readSettings(value: unknown): Settings {
  const raw = isDict(value) ? value : {}
  const base = DEFAULT_SETTINGS
  return {
    theme: raw.theme === 'claro' || raw.theme === 'escuro' ? raw.theme : 'auto',
    start: isISO(raw.start) ? raw.start : base.start,
    pace: between(raw.pace, 1, 8, base.pace),
    tccDays: days(raw.tccDays, base.tccDays),
    courseDays: days(raw.courseDays, base.courseDays),
    restHolidays: isBool(raw.restHolidays) ? raw.restHolidays : base.restHolidays,
    order: cleanOrder(raw.order),
    minutes: between(raw.minutes, 10, 180, base.minutes),
    sound: isBool(raw.sound) ? raw.sound : base.sound,
    awake: isBool(raw.awake) ? raw.awake : base.awake,
    island: raw.island === true,
    islandBack: raw.islandBack === true,
  }
}

function readQuotes(value: unknown): Record<string, Quote[]> {
  const out: Record<string, Quote[]> = {}
  if (!isDict(value)) return out
  for (const [key, items] of Object.entries(value)) {
    const quotes = list(items)
      .filter(isDict)
      .filter((item) => isStr(item.id) && isStr(item.text))
      .map((item) => ({
        id: item.id as string,
        text: item.text as string,
        page: isStr(item.page) ? item.page : '',
        ...(isStr(item.section) && item.section ? { section: item.section } : {}),
      }))
    if (quotes.length) out[key] = quotes
  }
  return out
}

function readSessions(value: unknown): Session[] {
  return list(value)
    .filter(isDict)
    .filter((item) => isStr(item.id) && isISO(item.day) && isNum(item.min))
    .map((item) => ({
      id: item.id as string,
      day: item.day as string,
      kind: item.kind === 'curso' || item.kind === 'escrita' ? item.kind : 'tcc',
      key: isStr(item.key) ? item.key : '',
      title: isStr(item.title) ? item.title : '',
      min: Math.min(24 * 60, Math.max(0, item.min as number)),
      ...(isNum(item.n) ? { n: item.n } : {}),
    }))
}

function readLive(value: unknown): Live | null {
  if (!isDict(value) || !isStr(value.title) || !isISO(value.day)) return null
  return {
    kind: value.kind === 'curso' || value.kind === 'escrita' ? value.kind : 'tcc',
    key: isStr(value.key) ? value.key : '',
    title: value.title,
    sub: isStr(value.sub) ? value.sub : '',
    since: isNum(value.since) ? value.since : null,
    kept: isNum(value.kept) ? Math.max(0, value.kept) : 0,
    goal: between(value.goal, 0, 24 * 60, 50),
    day: value.day,
    rang: value.rang === true,
    lessons: list(value.lessons).filter(isStr),
  }
}

export function readMore(value: unknown): More {
  const base = emptyMore()
  if (!isDict(value)) return base
  return {
    when: pick(value.when, isISO),
    skip: pick(value.skip, isBool),
    off: [...new Set(list(value.off).filter(isISO))].sort(),
    quotes: readQuotes(value.quotes),
    notes: list(value.notes)
      .filter(isDict)
      .filter((item) => isStr(item.id) && isStr(item.text) && isISO(item.day))
      .map((item) => ({ id: item.id as string, day: item.day as string, text: item.text as string })),
    feeds: Object.fromEntries(
      Object.entries(isDict(value.feeds) ? value.feeds : {}).map(([key, items]) => [key, list(items).filter(isStr)]),
    ),
    sessions: readSessions(value.sessions),
    live: readLive(value.live),
    dates: Array.isArray(value.dates)
      ? value.dates
          .filter(isDict)
          .filter((item) => isStr(item.id) && isISO(item.date) && isStr(item.name))
          .map((item) => ({ id: item.id as string, date: item.date as string, name: item.name as string }))
      : base.dates,
    milestones: pick(value.milestones, isISO),
    settings: readSettings(value.settings),
    backup: isISO(value.backup) ? value.backup : '',
    migrated: value.migrated === true,
  }
}

/** Junta as duas partes. Sem a parte nova, traduz as marcas da primeira versão. */
export function readData(old: unknown, more: unknown): Data | null {
  if (!isDict(old) || !isDict(old.checks)) return null
  const checks = pick(old.checks, isBool)
  const parsed = readMore(more)
  const data: Data = {
    checks,
    texts: pick(old.notes, isStr),
    hideInstallHint: old.hideInstallHint === true,
    more: parsed,
  }
  if (!isDict(more)) {
    const pace = old.pace === 2 || old.pace === 3 || old.pace === 4 ? old.pace : DEFAULT_PACE
    const found = migrateCourse(checks, pace)
    data.checks = { ...checks, ...found.checks }
    data.more = { ...parsed, when: found.when, settings: { ...parsed.settings, pace }, migrated: true }
  }
  return data
}

const parse = (raw: string | null): unknown => {
  if (!raw) return null
  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

/** Se o que está guardado não abre, a cópia crua fica ao lado antes de qualquer gravação por cima. */
function keepBroken(key: string): void {
  const raw = localStorage.getItem(key)
  if (raw && parse(raw) == null) localStorage.setItem(`${key}-quebrado`, raw)
}

export function loadData(): Data {
  try {
    keepBroken(KEY)
    keepBroken(MORE_KEY)
    return readData(parse(localStorage.getItem(KEY)), parse(localStorage.getItem(MORE_KEY))) ?? emptyData()
  } catch {
    return emptyData()
  }
}

/** O formato que a primeira versão entende. */
export function oldShape(data: Data) {
  const pace = Math.min(4, Math.max(2, data.more.settings.pace))
  return { checks: data.checks, notes: data.texts, pace, hideInstallHint: data.hideInstallHint }
}

export function saveData(data: Data): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(oldShape(data)))
    localStorage.setItem(MORE_KEY, JSON.stringify(data.more))
    return true
  } catch {
    return false
  }
}

/** O arquivo de cópia. Também abre na versão antiga, que ignora o que não conhece. */
export function backupText(data: Data): string {
  return JSON.stringify({ ...oldShape(data), app: 'estudos', version: 2, mais: { ...data.more, live: null } }, null, 1)
}

export function readBackup(text: string): Data | null {
  const raw = parse(text)
  return isDict(raw) ? readData(raw, raw.mais) : null
}

let counter = 0
export function newId(prefix = 'n'): string {
  counter += 1
  return `${prefix}${Date.now().toString(36)}${counter.toString(36)}`
}
