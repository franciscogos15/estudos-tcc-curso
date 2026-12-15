import { createContext, useContext, type ReactNode } from 'react'
import type { Progress } from './storage'

export type FilterName = 'todas' | 'pendentes' | 'feitas'

type Store = {
  progress: Progress
  toggle: (id: string) => void
  setNote: (id: string, value: string) => void
  setPace: (pace: 2 | 3 | 4) => void
  dia: string
  setDia: (dia: string) => void
  today: string
  filter: FilterName
  setFilter: (filter: FilterName) => void
  hideOptional: boolean
  setHideOptional: (value: boolean) => void
  show: (done: boolean, optional?: boolean) => boolean
  dismissHint: () => void
  replaceProgress: (progress: Progress) => void
}

const Ctx = createContext<Store | null>(null)

export function useStore(): Store {
  const value = useContext(Ctx)
  if (!value) throw new Error('useStore fora do provedor')
  return value
}

export function StoreProvider({
  value,
  children,
}: {
  value: Store
  children: ReactNode
}) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
