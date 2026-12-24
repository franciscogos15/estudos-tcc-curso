/** Datas civis em America/Sao_Paulo, sem deslocar o dia por causa do fuso. */

export const TIME_ZONE = 'America/Sao_Paulo'

/** Feriados nacionais, de São Paulo capital e do estado, mais o carnaval. */
export const HOLIDAYS: Record<string, string> = {
  '2026-12-25': 'Natal',
  '2027-01-01': 'Ano-Novo',
  '2027-01-25': 'Aniversário de São Paulo',
  '2027-02-08': 'Carnaval',
  '2027-02-09': 'Carnaval',
  '2027-03-26': 'Sexta-feira Santa',
  '2027-04-21': 'Tiradentes',
  '2027-05-01': 'Dia do Trabalho',
  '2027-05-27': 'Corpus Christi',
  '2027-07-09': '9 de Julho',
  '2027-09-07': 'Independência',
  '2027-10-12': 'Nossa Senhora Aparecida',
  '2027-11-02': 'Finados',
  '2027-11-15': 'Proclamação da República',
  '2027-11-20': 'Consciência Negra',
  '2027-12-25': 'Natal',
  '2028-01-01': 'Ano-Novo',
}

export const DOW = ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'] as const
export const DOW_LONG = ['segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado', 'domingo'] as const
export const MONTHS = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
] as const

export function parseISO(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d))
}

export function toISO(date: Date): string {
  const y = date.getUTCFullYear()
  const m = String(date.getUTCMonth() + 1).padStart(2, '0')
  const day = String(date.getUTCDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/** Aceita só data de verdade: 2027-02-31 não passa. */
export function isISO(value: unknown): value is string {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && toISO(parseISO(value)) === value
}

export function addDays(iso: string, n: number): string {
  const date = parseISO(iso)
  date.setUTCDate(date.getUTCDate() + n)
  return toISO(date)
}

/** 0 = segunda … 6 = domingo */
export function dow(iso: string): number {
  const js = parseISO(iso).getUTCDay()
  return js === 0 ? 6 : js - 1
}

export function weekDates(iso: string): string[] {
  const start = addDays(iso, -dow(iso))
  return Array.from({ length: 7 }, (_, i) => addDays(start, i))
}

export function diffDays(from: string, to: string): number {
  return Math.round((parseISO(to).getTime() - parseISO(from).getTime()) / 86400000)
}

export function maxISO(a: string, b: string): string {
  return a > b ? a : b
}

export function saoPauloToday(now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now)
}

export function dayNumber(iso: string): number {
  return Number(iso.slice(8))
}

export function monthName(iso: string): string {
  return MONTHS[Number(iso.slice(5, 7)) - 1]
}

/** 9 de janeiro */
export function dayMonth(iso: string): string {
  const n = dayNumber(iso)
  return `${n === 1 ? '1º' : n} de ${monthName(iso)}`
}

/** segunda, 11 de janeiro */
export function fullDay(iso: string): string {
  return `${DOW_LONG[dow(iso)]}, ${dayMonth(iso)}`
}

/** 22 jun */
export function shortDay(iso: string): string {
  return `${dayNumber(iso)} ${monthName(iso).slice(0, 3)}`
}

/** 14/03/2027 */
export function slashDay(iso: string): string {
  const [y, m, d] = iso.split('-')
  return `${d}/${m}/${y}`
}

/** hoje, amanhã, em 12 dias, há 3 dias */
export function whenLabel(from: string, to: string): string {
  const n = diffDays(from, to)
  if (n === 0) return 'hoje'
  if (n === 1) return 'amanhã'
  if (n === -1) return 'ontem'
  return n > 1 ? `em ${n} dias` : `há ${-n} dias`
}

export function monthStart(iso: string): string {
  return `${iso.slice(0, 7)}-01`
}

export function addMonths(iso: string, n: number): string {
  const date = parseISO(monthStart(iso))
  date.setUTCMonth(date.getUTCMonth() + n)
  return toISO(date)
}

export function monthEnd(iso: string): string {
  return addDays(addMonths(iso, 1), -1)
}

/** Seis semanas de segunda a domingo, ou cinco quando o mês cabe. */
export function monthGrid(iso: string): string[] {
  const first = monthStart(iso)
  const start = addDays(first, -dow(first))
  const last = monthEnd(iso)
  const out: string[] = []
  for (let day = start; day <= last || out.length % 7 !== 0; day = addDays(day, 1)) out.push(day)
  return out
}

/** 104 → 1h45, 50 → 50 min */
export function minutesLabel(min: number, step = 1): string {
  const total = Math.max(0, Math.round(min / step) * step)
  const h = Math.floor(total / 60)
  const m = total % 60
  if (h === 0) return `${m} min`
  return m === 0 ? `${h} h` : `${h}h${String(m).padStart(2, '0')}`
}
