import { useEffect, useRef, useState } from 'react'
import { moduleByKey } from '../domain/course'
import { fileNote, sourceById, stepByKey } from '../domain/tcc'
import { newId } from '../storage'
import { liveMs, useApp } from '../store'
import { islandUrl, keepAwake, ring, tap, wakeSound } from './device'
import { clock } from './Hoje'
import { Button, Digits, Field, IconButton, Mark, TextLink, TickRow, useNow } from './bits'

/** Vigia o relógio mesmo com a tela da sessão fechada: som, tela acesa e hora de parar. */
export function LiveKeeper() {
  const { data, act } = useApp()
  const live = data.more.live
  const { sound, awake } = data.more.settings
  const running = Boolean(live && live.since != null)
  const now = useNow(running)

  useEffect(() => {
    if (!live || live.since == null || live.rang || !live.goal) return
    if (liveMs(live, now) < live.goal * 60000) return
    const late = liveMs(live, now) - live.goal * 60000
    if (sound && late < 20000) ring()
    if (late < 20000) tap()
    act.live((item) => ({ ...item, rang: true }))
  }, [live, now, sound, act])

  useEffect(() => {
    const sync = () => void keepAwake(running && awake)
    sync()
    document.addEventListener('visibilitychange', sync)
    return () => {
      document.removeEventListener('visibilitychange', sync)
      void keepAwake(false)
    }
  }, [running, awake])
  return null
}

export function Sessao() {
  const { data, act, showSession, sessionOpen, input, open } = useApp()
  const live = data.more.live
  const box = useRef<HTMLDivElement>(null)
  const [note, setNote] = useState('')
  const [quoting, setQuoting] = useState<string | null>(null)
  const running = Boolean(live && live.since != null)
  const now = useNow(sessionOpen && running)

  useEffect(() => {
    if (sessionOpen) box.current?.focus({ preventScroll: true })
  }, [sessionOpen])

  if (!live || !sessionOpen) return null
  const spent = liveMs(live, now)
  const goal = live.goal * 60000
  const left = goal - spent
  const over = left <= 0
  const step = live.kind === 'tcc' ? stepByKey(live.key) : undefined
  const mod = live.kind === 'curso' ? moduleByKey(live.key) : undefined
  const source = step?.source ? sourceById(step.source) : undefined
  const tone = live.kind === 'curso' ? 'curso' : 'tcc'
  const quote = source && quoting ? (data.more.quotes[source.id] ?? []).find((item) => item.id === quoting) : undefined

  const toggle = () => {
    wakeSound()
    act.live((item) =>
      item.since == null ? { ...item, since: Date.now() } : { ...item, since: null, kept: liveMs(item) },
    )
  }
  const goalBy = (n: number) =>
    act.live((item) => {
      const next = Math.min(240, Math.max(5, item.goal + n))
      return { ...item, goal: next, rang: item.rang && liveMs(item) >= next * 60000 }
    })
  const keepNote = () => {
    const text = note.trim()
    if (!text) return
    if (source)
      act.text(
        fileNote(source.id, 'args'),
        [data.texts[fileNote(source.id, 'args')]?.trim(), text].filter(Boolean).join('\n'),
      )
    else act.note(null, text)
    setNote('')
  }
  const end = (finished: boolean) => {
    keepNote()
    tap()
    act.stop(finished)
  }

  return (
    <div className="ss" ref={box} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Sessão de estudo">
      <div className="ss-h">
        <p className="mt">{live.sub}</p>
        <IconButton name="close" label="Esconder a sessão, o relógio continua" onClick={() => showSession(false)} />
      </div>
      <h1 className="d ss-t">
        <Mark p={goal ? spent / goal : 0} tone={tone}>
          {live.title}
        </Mark>
      </h1>
      <p className={`ck${over ? ' over' : ''}${Math.abs(left) >= 3600000 ? ' long' : ''}`} role="timer" aria-live="off">
        <Digits>{over ? `+${clock(-left)}` : clock(left + 999)}</Digits>
      </p>
      <div className="ck-r">
        <button type="button" className="tl" onClick={() => goalBy(-5)}>
          Menos 5
        </button>
        <span>{over ? `passou dos ${live.goal} min` : running ? `de ${live.goal} min` : 'pausado'}</span>
        <button type="button" className="tl" onClick={() => goalBy(5)}>
          Mais 5
        </button>
      </div>
      <div className="bts">
        <Button look={over ? 'line' : 'fill'} icon={running ? 'pause' : 'play'} onClick={toggle}>
          {running ? 'Pausar' : 'Continuar'}
        </Button>
        {live.kind === 'tcc' ? (
          <Button look={over ? 'fill' : 'line'} icon="check" onClick={() => end(true)}>
            Terminei o trecho
          </Button>
        ) : (
          <Button look={over ? 'fill' : 'line'} icon="check" onClick={() => end(false)}>
            Encerrar
          </Button>
        )}
      </div>
      <div className="lk">
        {live.kind === 'tcc' ? <TextLink onClick={() => end(false)}>Parar por aqui</TextLink> : null}
        {left < -15 * 60000 ? (
          <TextLink onClick={() => act.live((item) => ({ ...item, since: null, kept: item.goal * 60000 }))}>
            Esqueci ligado, conte só {live.goal} min
          </TextLink>
        ) : null}
        {step?.links?.slice(0, 1).map((link) => (
          <TextLink key={link.href} href={link.href}>
            {link.label}
          </TextLink>
        ))}
        {source ? <TextLink onClick={() => open({ t: 'source', id: source.id })}>Abrir a ficha</TextLink> : null}
        {live.kind === 'escrita' ? (
          <TextLink onClick={() => open({ t: 'section', id: live.key })}>Abrir a seção</TextLink>
        ) : null}
        {data.more.settings.island && !over ? (
          <a className="tl" href={islandUrl(left / 1000, data.more.settings.islandBack)}>
            Pôr na ilha
          </a>
        ) : null}
      </div>

      {mod ? (
        <div className="ls">
          {mod.lessons.map((lesson) => (
            <TickRow
              key={lesson.id}
              tone="curso"
              on={Boolean(input.checks[lesson.id])}
              label={lesson.title}
              onToggle={() => act.mark([lesson.id], !input.checks[lesson.id])}
            />
          ))}
        </div>
      ) : null}

      <div className="ss-n">
        {quote && source ? (
          <div className="qt">
            <Field
              label="Citação literal"
              value={quote.text}
              placeholder="Copie o trecho como está"
              onChange={(text) =>
                act.quotes(source.id, (list) => list.map((item) => (item.id === quote.id ? { ...item, text } : item)))
              }
            />
            <div className="qt-f">
              <label className={quote.page.trim() ? 'pg' : 'pg miss'}>
                <span>p.</span>
                <input
                  value={quote.page}
                  inputMode="numeric"
                  placeholder="?"
                  aria-label="Página"
                  onChange={(event) =>
                    act.quotes(source.id, (list) =>
                      list.map((item) => (item.id === quote.id ? { ...item, page: event.target.value } : item)),
                    )
                  }
                />
              </label>
              <Button small look="fill" onClick={() => setQuoting(null)}>
                Guardar
              </Button>
            </div>
          </div>
        ) : (
          <>
            <Field
              label={source ? `Anotar na ficha, ${source.short}` : 'Anotar'}
              rows={1}
              placeholder="Uma ideia por linha"
              value={note}
              onChange={setNote}
            />
            <div className="bts">
              {note.trim() ? (
                <Button small look="fill" onClick={keepNote}>
                  Guardar
                </Button>
              ) : null}
              {source ? (
                <Button
                  small
                  icon="plus"
                  onClick={() => {
                    const id = newId('q')
                    act.quotes(source.id, (list) => [...list, { id, text: '', page: '' }])
                    setQuoting(id)
                  }}
                >
                  Citação com página
                </Button>
              ) : null}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
