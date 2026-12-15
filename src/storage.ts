import { DEFAULT_CURSO_PACE } from './domain/plan'

const KEY = 'estudos-francisco-v1'

export type Progress = {
  checks: Record<string, boolean>
  notes: Record<string, string>
  pace: 2 | 3 | 4
  hideInstallHint: boolean
}

export function emptyProgress(): Progress {
  return { checks: {}, notes: {}, pace: DEFAULT_CURSO_PACE, hideInstallHint: false }
}

function asRecord(value: unknown): Record<string, string> | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  const out: Record<string, string> = {}
  for (const [key, item] of Object.entries(value)) {
    if (typeof item === 'string') out[key] = item
  }
  return out
}

function asChecks(value: unknown): Record<string, boolean> | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  const out: Record<string, boolean> = {}
  for (const [key, item] of Object.entries(value)) {
    if (typeof item === 'boolean') out[key] = item
  }
  return out
}

export function normalizeProgress(value: unknown): Progress | null {
  if (!value || typeof value !== 'object') return null
  const data = value as Partial<Progress>
  const checks = asChecks(data.checks)
  if (!checks) return null
  const notes = asRecord(data.notes) ?? {}
  const pace = data.pace === 2 || data.pace === 3 || data.pace === 4 ? data.pace : DEFAULT_CURSO_PACE
  return { checks, notes, pace, hideInstallHint: Boolean(data.hideInstallHint) }
}

export function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return emptyProgress()
    return normalizeProgress(JSON.parse(raw)) ?? emptyProgress()
  } catch {
    return emptyProgress()
  }
}

export function saveProgress(progress: Progress): void {
  localStorage.setItem(KEY, JSON.stringify(progress))
}
