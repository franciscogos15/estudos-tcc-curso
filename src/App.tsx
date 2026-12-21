import { useEffect, useMemo, useState } from 'react'
import { CursoPanel } from './CursoPanel'
import { TccPanel } from './TccPanel'
import { addDays, dayNumber, daysLabel, diffDays, dowLabel, formatBR, formatLong, formatNav, saoPauloToday, weekDates } from './domain/dates'
import { CURSO_HOME, CURSO_TITLE, PLAN_START, TCC_LAWS, TCC_TOPIC } from './domain/plan'
import {
  countDone,
  courseTallies,
  cursoOutlook,
  examOn,
  getCursoToday,
  getTccToday,
  lessonsDone,
  libraryIds,
  tccChunkIds,
  tccOptionalIds,
  tccRequiredIds,
} from './domain/schedule'
import { Progress, TodayView } from './pieces'
import { emptyProgress, loadProgress, normalizeProgress, saveProgress, type Progress as ProgressData } from './storage'
import { StoreProvider, type FilterName } from './store'

type TabName = 'tcc' | 'curso'

function readDia(today: string): string {
  const query = new URLSearchParams(window.location.search).get('dia')
  if (!query || !/^\d{4}-\d{2}-\d{2}$/.test(query)) return today
  const [year, month, day] = query.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return today
  return query
}

function standalone(): boolean {
  const nav = navigator as Navigator & { standalone?: boolean }
  return window.matchMedia('(display-mode: standalone)').matches || Boolean(nav.standalone)
}

const TCC_CHIPS = [
  ['hoje', 'Hoje'],
  ['semana', 'Semana'],
  ['tema', 'Tema'],
  ['metodo', 'Método'],
  ['zotero', 'Zotero'],
  ['leituras', 'Leituras'],
  ['biblioteca', 'Biblioteca'],
  ['comprar', 'Comprar'],
  ['consulta', 'Consulta'],
] as const

const CURSO_CHIPS = [
  ['hoje', 'Hoje'],
  ['semana', 'Semana'],
  ['calendario', 'Calendário'],
  ['ritmo', 'Ritmo'],
  ['cursos', 'Cursos'],
  ['az', 'A a Z'],
  ['tjsp', 'TJSP'],
] as const

export default function App() {
  const today = saoPauloToday()
  const [progress, setProgress] = useState<ProgressData>(() => loadProgress())
  const [tab, setTab] = useState<TabName>(() =>
    localStorage.getItem('estudos-francisco-aba') === 'curso' ? 'curso' : 'tcc',
  )
  const [dia, setDia] = useState(() => readDia(today))
  const [filter, setFilter] = useState<FilterName>('todas')
  const [hideOptional, setHideOptional] = useState(false)
  const [installed] = useState(standalone)

  useEffect(() => {
    saveProgress(progress)
  }, [progress])

  useEffect(() => {
    const url = new URL(window.location.href)
    if (dia === today) url.searchParams.delete('dia')
    else url.searchParams.set('dia', dia)
    window.history.replaceState(null, '', url)
  }, [dia, today])

  const show = useMemo(
    () => (done: boolean, optional = false) => {
      if (hideOptional && optional) return false
      if (filter === 'pendentes') return !done
      if (filter === 'feitas') return done
      return true
    },
    [filter, hideOptional],
  )

  const store = {
    progress,
    toggle: (id: string) =>
      setProgress((current) => ({
        ...current,
        checks: { ...current.checks, [id]: !current.checks[id] },
      })),
    setNote: (id: string, value: string) =>
      setProgress((current) => ({ ...current, notes: { ...current.notes, [id]: value } })),
    setPace: (pace: 2 | 3 | 4) => setProgress((current) => ({ ...current, pace })),
    dia,
    setDia,
    today,
    filter,
    setFilter,
    hideOptional,
    setHideOptional,
    show,
    dismissHint: () => setProgress((current) => ({ ...current, hideInstallHint: true })),
    replaceProgress: (next: ProgressData) => setProgress(next),
  }

  const card = tab === 'tcc' ? getTccToday(dia) : getCursoToday(dia, progress.pace)
  const required = tccRequiredIds()
  const chunks = tccChunkIds()
  const optional = tccOptionalIds()
  const refs = libraryIds()
  const outlook = cursoOutlook(progress.pace)
  const aulasFeitas = lessonsDone(progress.checks, progress.pace)
  const cursosAndamento = courseTallies(progress.checks, progress.pace).filter((item) => item.done > 0).length
  const chips = tab === 'tcc' ? TCC_CHIPS : CURSO_CHIPS
  const week = weekDates(dia)
  const weekHasStart = week.includes(PLAN_START)
  const weekHasExam = week.some((date) => examOn(date))
  const beforeStart = dia < PLAN_START

  function jump(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  function chooseTab(next: TabName) {
    setTab(next)
    localStorage.setItem('estudos-francisco-aba', next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function onImport(file: File) {
    void file.text().then((text) => {
      let parsed: unknown
      try {
        parsed = JSON.parse(text)
      } catch {
        window.alert('Não consegui ler o arquivo.')
        return
      }
      const next = normalizeProgress(parsed)
      if (!next) {
        window.alert('Arquivo sem progresso reconhecível.')
        return
      }
      if (!window.confirm('Substituir o progresso deste aparelho pelo arquivo?')) return
      store.replaceProgress(next)
    })
  }

  return (
    <StoreProvider value={store}>
      <div className="app-column">
        <header className="app-header">
          <div className="header-copy">
            <p className="eyebrow">Estudos · Francisco · 9º semestre</p>
            {tab === 'tcc' ? (
              <>
                <h1>TCC</h1>
                <p className="topic">{TCC_TOPIC}</p>
                <p className="laws">{TCC_LAWS}</p>
              </>
            ) : (
              <>
                <h1>Curso</h1>
                <p className="topic">{CURSO_TITLE}</p>
                <a className="out slim" href={CURSO_HOME} target="_blank" rel="noopener noreferrer">
                  Abrir a plataforma
                </a>
              </>
            )}
            <p className="start-meta">Início em {formatBR(PLAN_START)}, depois da volta de Buenos Aires</p>
          </div>
          <div className="header-tabs" role="tablist" aria-label="Planos">
            <button type="button" role="tab" aria-selected={tab === 'tcc'} onClick={() => chooseTab('tcc')}>
              TCC
            </button>
            <button type="button" role="tab" aria-selected={tab === 'curso'} onClick={() => chooseTab('curso')}>
              Curso
            </button>
          </div>
        </header>

        <main>
          {!installed && !progress.hideInstallHint ? (
            <div className="install">
              <p>No iPhone: Compartilhar e Adicionar à Tela de Início.</p>
              <button type="button" onClick={store.dismissHint}>
                Entendi
              </button>
            </div>
          ) : null}

          {beforeStart ? (
            <div className="banner soon" data-testid="plan-soon">
              <strong>Começa em {formatBR(PLAN_START)}</strong>
              <span>
                {daysLabel(diffDays(dia, PLAN_START))}. O TCC e a Formação Tributária começam juntos, depois da volta de
                Buenos Aires. Até lá, prepare o Zotero e leia o método.
              </span>
            </div>
          ) : null}

          <div className="dayhead">
            <div className="strip-nav">
              <button type="button" aria-label="Semana anterior" onClick={() => setDia(addDays(dia, -7))}>
                ‹
              </button>
              <button type="button" className="today-btn" onClick={() => setDia(today)} disabled={dia === today}>
                Hoje
              </button>
              <button type="button" aria-label="Semana seguinte" onClick={() => setDia(addDays(dia, 7))}>
                ›
              </button>
            </div>
            <p className="day-label" data-testid="focus-date">
              {formatNav(dia)}
            </p>
            {dia !== today ? (
              <p className="viewing">Vendo este dia. O dia real é {formatNav(today)}.</p>
            ) : null}
            <div className="strip" role="group" aria-label="Dias da semana">
              {week.map((date) => {
                const mark = examOn(date) ? 'exam' : date === PLAN_START ? 'start' : ''
                const selected = date === dia
                return (
                  <button
                    key={date}
                    type="button"
                    className={selected ? 'daychip on' : 'daychip'}
                    aria-pressed={selected}
                    aria-label={formatNav(date)}
                    onClick={() => setDia(date)}
                  >
                    <span className="dow">{dowLabel(date)}</span>
                    <span className="num">{dayNumber(date)}</span>
                    {mark ? <span className={`dot ${mark}`} /> : <span className="dot ghost" />}
                    {date === today && !selected ? <span className="realmark" /> : null}
                  </button>
                )
              })}
            </div>
            {weekHasStart || weekHasExam ? (
              <p className="legend">
                {weekHasStart ? 'Ponto verde: início do plano.' : ''} {weekHasExam ? 'Ponto vermelho: TJSP.' : ''}
              </p>
            ) : null}
          </div>

          <TodayView card={card} />

          {tab === 'tcc' ? (
            <Progress
              label="Obrigatórios"
              done={countDone(progress.checks, required)}
              total={required.length}
              lines={[
                `Trechos do calendário: ${countDone(progress.checks, chunks)} de ${chunks.length}`,
                `Opcionais: ${countDone(progress.checks, optional)} de ${optional.length}`,
                `Referências no Zotero: ${countDone(progress.checks, refs)} de ${refs.length}`,
              ]}
            />
          ) : (
            <Progress
              label="Aulas do plano"
              done={aulasFeitas}
              total={outlook.total}
              lines={[
                `Fecha em ${formatLong(outlook.finishDate)}`,
                `Cursos com aula marcada: ${cursosAndamento} de ${courseTallies(progress.checks, progress.pace).length}`,
              ]}
            />
          )}

          <div className="sticky-tools">
            <div className="seg" role="group" aria-label="Filtro">
              {(
                [
                  ['todas', 'Todas'],
                  ['pendentes', 'Pendentes'],
                  ['feitas', 'Feitas'],
                ] as const
              ).map(([id, label]) => (
                <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}>
                  {label}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="chip opt"
              aria-pressed={hideOptional}
              onClick={() => setHideOptional((value) => !value)}
            >
              Esconder opcionais
            </button>
            <div className="chips">
              {chips.map(([id, label]) => (
                <button key={id} type="button" onClick={() => jump(id)}>
                  {label}
                </button>
              ))}
            </div>
          </div>

          {tab === 'tcc' ? <TccPanel /> : <CursoPanel />}

          <footer className="device">
            <p>O progresso fica salvo neste aparelho. Para levar ao iPhone ou ao Mac, exporte o arquivo e importe no outro.</p>
            <div className="hoje-actions">
              <button
                type="button"
                className="btn ghost"
                onClick={() => {
                  const blob = new Blob([JSON.stringify(progress, null, 2)], { type: 'application/json' })
                  const link = document.createElement('a')
                  link.href = URL.createObjectURL(blob)
                  link.download = 'progresso-estudos.json'
                  link.click()
                  URL.revokeObjectURL(link.href)
                }}
              >
                Exportar progresso
              </button>
              <label className="btn ghost">
                Importar progresso
                <input
                  type="file"
                  accept="application/json"
                  hidden
                  onChange={(event) => {
                    const file = event.target.files?.[0]
                    event.target.value = ''
                    if (file) onImport(file)
                  }}
                />
              </label>
              <button
                type="button"
                className="btn ghost danger"
                onClick={() => {
                  if (!window.confirm('Apagar o progresso deste aparelho?')) return
                  setProgress(emptyProgress())
                }}
              >
                Apagar deste aparelho
              </button>
            </div>
          </footer>
        </main>

        <nav className="tabbar" role="tablist" aria-label="Planos">
          <div className="tabbar-inner">
            <button type="button" role="tab" id="tab-tcc" aria-selected={tab === 'tcc'} onClick={() => chooseTab('tcc')}>
              TCC
            </button>
            <button
              type="button"
              role="tab"
              id="tab-curso"
              aria-selected={tab === 'curso'}
              onClick={() => chooseTab('curso')}
            >
              Curso
            </button>
          </div>
        </nav>
      </div>
    </StoreProvider>
  )
}
