import type { TodayCard } from './domain/schedule'
import { useStore } from './store'

export function CheckRow({
  id,
  label,
  hint,
  optional = false,
}: {
  id: string
  label: string
  hint?: string
  optional?: boolean
}) {
  const { progress, toggle, show } = useStore()
  const done = Boolean(progress.checks[id])
  if (!show(done, optional)) return null
  return (
    <label className="check">
      <input
        type="checkbox"
        data-check={id}
        checked={done}
        onChange={() => toggle(id)}
      />
      <span>
        <span className="check-label">{label}</span>
        {hint ? <span className="check-hint">{hint}</span> : null}
      </span>
    </label>
  )
}

export function NoteField({ id, label }: { id: string; label: string }) {
  const { progress, setNote } = useStore()
  return (
    <label className="note-label">
      {label}
      <textarea
        rows={2}
        value={progress.notes[id] ?? ''}
        placeholder="sua nota"
        onChange={(event) => setNote(id, event.target.value)}
      />
    </label>
  )
}

export function TodayView({ card }: { card: TodayCard }) {
  const { progress, toggle } = useStore()
  const tone = card.onTrip ? 'trip' : card.kind
  return (
    <article className={`hoje ${tone}`} id="hoje" data-testid="hoje">
      <div className="hoje-top">
        <p className="kicker" data-testid="hoje-kicker">
          {card.kicker}
        </p>
        {card.minutes ? (
          <p className="minutes" data-testid="hoje-minutes">
            {card.minutes}
          </p>
        ) : null}
      </div>
      <h2 data-testid="hoje-title">{card.title}</h2>
      <p className="detail" data-testid="hoje-detail">
        {card.detail}
      </p>
      <div className="pills">
        {card.tag ? <span className="tag">{card.tag}</span> : null}
        {card.holiday ? <span className="pill">{card.holiday}</span> : null}
        {card.optional ? <span className="pill optional">Opcional</span> : null}
      </div>
      {card.checks.map((check) => (
        <label key={check.id} className="check hoje-check">
          <input
            type="checkbox"
            data-check={check.id}
            checked={Boolean(progress.checks[check.id])}
            onChange={() => toggle(check.id)}
          />
          <span className="check-label">{check.label}</span>
        </label>
      ))}
      {card.href || card.anchor ? (
        <div className="hoje-actions">
          {card.href ? (
            <a className="btn" href={card.href} target="_blank" rel="noopener noreferrer">
              {card.hrefLabel ?? 'Abrir'}
            </a>
          ) : null}
          {card.anchor ? (
            <button
              type="button"
              className="btn ghost"
              onClick={() =>
                document.getElementById(card.anchor!)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }
            >
              Ver na lista
            </button>
          ) : null}
        </div>
      ) : null}
      {card.footnote ? <p className="footnote">{card.footnote}</p> : null}
    </article>
  )
}

export function Progress({
  label,
  done,
  total,
  lines,
}: {
  label: string
  done: number
  total: number
  lines: string[]
}) {
  const pct = total === 0 ? 0 : Math.round((done / total) * 100)
  return (
    <section className="progress" aria-label="Progresso">
      <div className="progress-top">
        <span>{label}</span>
        <span>
          {done} de {total} · {pct}%
        </span>
      </div>
      <div
        className="bar"
        role="progressbar"
        aria-valuenow={done}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-label={label}
      >
        <span style={{ width: `${pct}%` }} />
      </div>
      {lines.map((line) => (
        <p key={line} className="substat">
          {line}
        </p>
      ))}
    </section>
  )
}

export function PaymentTable() {
  const rows = [
    ['multa', 'Multa'],
    ['ressarcimento', 'Ressarcimento'],
    ['lucro', 'Lucro ou vantagem'],
    ['outra', 'Outra rubrica'],
  ] as const
  return (
    <div className="ficha">
      <h3>Tabela de fichamento das rubricas</h3>
      <p className="hint">Multa, ressarcimento, lucro ou vantagem, e o que mais aparecer no acordo.</p>
      {rows.map(([key, label]) => (
        <article key={key} className="rubrica">
          <h4>{label}</h4>
          <NoteField id={`nota.r3.${key}.onde`} label="Onde está" />
          <NoteField id={`nota.r3.${key}.oque`} label="O que é" />
          <NoteField id={`nota.r3.${key}.nota`} label="Nota para o 2.3" />
        </article>
      ))}
    </div>
  )
}

export function CompareTable() {
  const rows = [
    ['regra', 'Regra'],
    ['recusa', 'O que não se deduz'],
    ['efeito', 'Consequência'],
    ['levar', 'O que levar para o 2.4'],
  ] as const
  return (
    <div className="ficha">
      <h3>Fichamento em três colunas</h3>
      <p className="hint">Brasil, Alemanha e Estados Unidos, no mesmo ponto.</p>
      {rows.map(([key, label]) => (
        <article key={key} className="rubrica">
          <h4>{label}</h4>
          <div className="cols3">
            <NoteField id={`nota.r5.${key}.br`} label="Brasil" />
            <NoteField id={`nota.r5.${key}.de`} label="Alemanha" />
            <NoteField id={`nota.r5.${key}.us`} label="Estados Unidos" />
          </div>
        </article>
      ))}
    </div>
  )
}
