/** Datas civis em America/Sao_Paulo, sem deslocar o dia por causa do fuso. */

export const TIME_ZONE = 'America/Sao_Paulo'

export const HOLIDAYS: Record<string, string> = {
  '2026-12-25': 'Natal',
  '2027-01-01': 'Ano-Novo',
}

const DOW = ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'] as const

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

export function addDays(iso: string, n: number): string {
  const date = parseISO(iso)
  date.setUTCDate(date.getUTCDate() + n)
  return toISO(date)
}

/** 0 = segunda … 6 = domingo */
export function weekdayMon0(iso: string): number {
  const js = parseISO(iso).getUTCDay()
  return js === 0 ? 6 : js - 1
}

export function isWeekday(iso: string): boolean {
  return weekdayMon0(iso) < 5
}

export function dowLabel(iso: string): string {
  return DOW[weekdayMon0(iso)]
}

export function eachDate(start: string, end: string): string[] {
  const out: string[] = []
  let cursor = start
  while (cursor <= end) {
    out.push(cursor)
    cursor = addDays(cursor, 1)
  }
  return out
}

export function weekdaysIn(start: string, end: string): string[] {
  return eachDate(start, end).filter(isWeekday)
}

export function weekDates(iso: string): string[] {
  const start = addDays(iso, -weekdayMon0(iso))
  return Array.from({ length: 7 }, (_, i) => addDays(start, i))
}

export function nextWeekday(iso: string): string {
  let cursor = addDays(iso, 1)
  while (!isWeekday(cursor)) cursor = addDays(cursor, 1)
  return cursor
}

export function weekdayOnOrAfter(iso: string): string {
  let cursor = iso
  while (!isWeekday(cursor)) cursor = addDays(cursor, 1)
  return cursor
}

export function diffDays(from: string, to: string): number {
  return Math.round((parseISO(to).getTime() - parseISO(from).getTime()) / 86400000)
}

export function saoPauloToday(now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now)
}

export function formatLong(iso: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(parseISO(iso))
}

export function formatNav(iso: string): string {
  return formatLong(iso).replace('-feira', '')
}

export function formatBR(iso: string): string {
  const [y, m, d] = iso.split('-')
  return `${d}/${m}/${y}`
}

export function dayNumber(iso: string): string {
  return String(Number(iso.slice(8)))
}

export function daysLabel(n: number): string {
  if (n === 0) return 'É hoje'
  if (n === 1) return 'Falta 1 dia'
  if (n > 1) return `Faltam ${n} dias`
  if (n === -1) return 'Foi ontem'
  return `Faz ${-n} dias`
}
