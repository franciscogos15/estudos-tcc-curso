import { useEffect, useState } from 'react'
import { AppProvider, TABS, useApp } from './store'
import { Agenda } from './ui/Agenda'
import { Curso } from './ui/Curso'
import { Fichas } from './ui/Fichas'
import { Sheets } from './ui/Folhas'
import { Hoje } from './ui/Hoje'
import { LiveKeeper, Sessao } from './ui/Sessao'
import { Tcc } from './ui/Tcc'
import { Mark } from './ui/bits'
import { isInstalled, wakeSound } from './ui/device'

const PAPER = { claro: '#ffffff', escuro: '#000000' }

function Theme() {
  const { data } = useApp()
  const { theme } = data.more.settings
  useEffect(() => {
    const root = document.documentElement
    const dark = window.matchMedia('(prefers-color-scheme: dark)')
    const paint = () => {
      const now = theme === 'auto' ? (dark.matches ? 'escuro' : 'claro') : theme
      root.dataset.tema = now
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', PAPER[now])
    }
    paint()
    dark.addEventListener('change', paint)
    return () => dark.removeEventListener('change', paint)
  }, [theme])
  return null
}

function Shell() {
  const { tab, setTab, sheets, sessionOpen, data, toast, undo } = useApp()
  const live = data.more.live
  const [installed] = useState(isInstalled)
  const covered = sheets.length > 0 || (sessionOpen && Boolean(live))

  useEffect(() => {
    document.body.classList.toggle('lock', covered)
  }, [covered])

  return (
    <>
      {installed ? <div className="tpb" aria-hidden="true" /> : null}
      <div className="app" inert={covered} onPointerDown={wakeSound}>
        <main key={tab} data-tab={tab}>
          {tab === 'hoje' ? (
            <Hoje />
          ) : tab === 'tcc' ? (
            <Tcc />
          ) : tab === 'curso' ? (
            <Curso />
          ) : tab === 'agenda' ? (
            <Agenda />
          ) : (
            <Fichas />
          )}
        </main>
        <nav className="tb" aria-label="Telas">
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-current={tab === item.id ? 'page' : undefined}
              onClick={() => setTab(item.id)}
            >
              <Mark p={tab === item.id ? 1 : 0} tone={item.id === 'curso' ? 'curso' : 'tcc'}>
                {item.label}
              </Mark>
            </button>
          ))}
        </nav>
      </div>
      <Sessao />
      <Sheets />
      {toast ? (
        <div className="ts" role="status" key={toast.id}>
          <span>{toast.text}</span>
          {toast.undo ? (
            <button type="button" onClick={undo}>
              Desfazer
            </button>
          ) : null}
        </div>
      ) : null}
      <LiveKeeper />
    </>
  )
}

export default function App() {
  return (
    <AppProvider>
      <Theme />
      <Shell />
    </AppProvider>
  )
}
