import { dowLabel, formatBR, weekDates } from './domain/dates'
import {
  LINKS,
  SECTIONS,
  books,
  library,
  methodSteps,
  readings,
  setupChecks,
  zoteroSteps,
  type Reading,
} from './domain/plan'
import { examOn, getTccCalendar, getTccToday, tripContains } from './domain/schedule'
import { CheckRow, CompareTable, PaymentTable } from './pieces'
import { useStore } from './store'

function dateOf(id: string): string | undefined {
  const entry = getTccCalendar().find((item) => item.checks.some((check) => check.id === id))
  return entry ? formatBR(entry.date) : undefined
}

function readingVisible(reading: Reading, checks: Record<string, boolean>, show: (done: boolean, optional?: boolean) => boolean) {
  const optional = Boolean(reading.optional)
  if (reading.checks.some((check) => show(Boolean(checks[check.id]), optional))) return true
  if ((reading.extras ?? []).some((extra) => show(Boolean(checks[extra.id]), true))) return true
  const headerIds = new Set(reading.checks.map((check) => check.id))
  const extraIds = new Set((reading.extras ?? []).map((extra) => extra.id))
  return getTccCalendar().some(
    (entry) =>
      entry.readingId === reading.id &&
      entry.checks.some(
        (check) =>
          !headerIds.has(check.id) &&
          !extraIds.has(check.id) &&
          show(Boolean(checks[check.id]), Boolean(entry.optional || optional)),
      ),
  )
}

function WeekList() {
  const { dia, setDia } = useStore()
  return (
    <section id="semana" className="block">
      <h2>Semana</h2>
      <div className="week-list">
        {weekDates(dia).map((date) => {
          const card = getTccToday(date)
          const exam = examOn(date)
          return (
            <button
              key={date}
              type="button"
              className={date === dia ? 'week-row on' : 'week-row'}
              onClick={() => setDia(date)}
            >
              <span className="when">
                {dowLabel(date)} {formatBR(date)}
              </span>
              {tripContains(date) ? <span className="pill">Viagem</span> : null}
              {card.holiday ? <span className="pill">{card.holiday}</span> : null}
              {exam ? <span className="pill exam">{exam.short}</span> : null}
              <span className="what">{card.weekLine}</span>
            </button>
          )
        })}
      </div>
    </section>
  )
}

function ReadingCard({ reading }: { reading: Reading }) {
  const { progress, dia, filter, show } = useStore()
  if (!readingVisible(reading, progress.checks, show)) return null
  const optional = Boolean(reading.optional)
  const headerIds = new Set(reading.checks.map((check) => check.id))
  const extraIds = new Set((reading.extras ?? []).map((extra) => extra.id))
  const chunks = getTccCalendar().filter((entry) => entry.readingId === reading.id)
  const focused = chunks.some((entry) => entry.date === dia)
  return (
    <article id={reading.anchor} className={focused ? 'card focus' : 'card'}>
      <p className="index-label">{reading.indexLabel}</p>
      <h3>{reading.title}</h3>
      <div className="pills">
        <span className="tag">{reading.tag}</span>
        {reading.optional ? <span className="pill optional">Opcional · pode pular</span> : null}
      </div>
      <details>
        <summary>Orientação</summary>
        <p>{reading.orientacao}</p>
      </details>
      {reading.checks.map((check) => (
        <CheckRow key={check.id} id={check.id} label={check.label} hint={dateOf(check.id)} optional={optional} />
      ))}
      {chunks.map((entry) =>
        entry.checks
          .filter((check) => !headerIds.has(check.id) && !extraIds.has(check.id))
          .map((check) => (
            <CheckRow
              key={check.id}
              id={check.id}
              label={`${formatBR(entry.date)} · ${entry.rowLabel}`}
              optional={Boolean(entry.optional)}
            />
          )),
      )}
      {(reading.extras ?? []).map((extra) => (
        <CheckRow key={extra.id} id={extra.id} label={extra.label} hint={extra.detail} optional />
      ))}
      {reading.table === 'pagamento' && filter !== 'feitas' ? <PaymentTable /> : null}
      {reading.table === 'comparado' && filter !== 'feitas' ? <CompareTable /> : null}
    </article>
  )
}

function Catchup() {
  const { progress, show, dia } = useStore()
  const entries = getTccCalendar().filter((entry) => entry.readingId === 'catchup')
  const visible = entries.some((entry) => entry.checks.some((check) => show(Boolean(progress.checks[check.id]))))
  if (!visible) return null
  const focused = entries.some((entry) => entry.date === dia)
  return (
    <article className={focused ? 'card focus' : 'card'}>
      <p className="index-label">Recuperação</p>
      <h3>Colocar as leituras 1 a 3 em dia</h3>
      <p className="hint">21/01 e 22/01. Se já estiver em dia, o dia fica livre.</p>
      {entries.flatMap((entry) =>
        entry.checks.map((check) => (
          <CheckRow key={check.id} id={check.id} label={`${formatBR(entry.date)} · ${entry.rowLabel}`} />
        )),
      )}
    </article>
  )
}

export function TccPanel() {
  const { progress, show, filter } = useStore()
  const checks = progress.checks
  const methodOn = show(Boolean(checks['tcc.metodo']))
  const zoteroOn = setupChecks.slice(1).some((check) => show(Boolean(checks[check.id])))
  const readingsOn = readings.some((reading) => readingVisible(reading, checks, show))
  const catchupOn = getTccCalendar()
    .filter((entry) => entry.readingId === 'catchup')
    .some((entry) => entry.checks.some((check) => show(Boolean(checks[check.id]))))
  const libraryOn = library.some((item) => show(Boolean(checks[item.id])))
  const booksOn = books.some((item) => show(Boolean(checks[item.id])))
  const listEmpty = !methodOn && !zoteroOn && !readingsOn && !catchupOn && !libraryOn && !booksOn && filter !== 'todas'

  return (
    <div className="panel">
      <WeekList />
      <section id="tema" className="block">
        <h2>O tema</h2>
        <article className="card">
          <p>
            O capítulo 2 deste plano trata da dedutibilidade, no IRPJ e na CSLL, dos valores pagos em acordo de
            leniência. O mapa abaixo é de trabalho: os títulos podem mudar.
          </p>
          <ul className="map">
            {SECTIONS.map((section) => (
              <li key={section.id}>
                <strong>
                  {section.id} {section.title}.
                </strong>{' '}
                {section.feeds}.
              </li>
            ))}
          </ul>
        </article>
      </section>

      {methodOn ? (
        <section id="metodo" className="block">
          <h2>Como estudar</h2>
          <article className="card">
            <ol>
              {methodSteps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <CheckRow id="tcc.metodo" label="Li o método" />
          </article>
        </section>
      ) : null}

      {zoteroOn ? (
        <section id="zotero" className="block">
          <h2>Zotero</h2>
          <article className="card">
            <ol>
              {zoteroSteps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <p>
              <a className="out" href={LINKS.zotero} target="_blank" rel="noopener noreferrer">
                Baixar o Zotero e o conector
              </a>
            </p>
            <CheckRow id="tcc.zotero.app" label="Zotero e o conector instalados" />
            <CheckRow id="tcc.zotero.colecao" label="Coleção TCC criada" />
          </article>
        </section>
      ) : null}

      {readingsOn || catchupOn ? (
        <section id="leituras" className="block">
          <h2>Leituras</h2>
          {readings.map((reading) => (
            <ReadingCard key={reading.id} reading={reading} />
          ))}
          <Catchup />
        </section>
      ) : null}

      {libraryOn ? (
        <section id="biblioteca" className="block">
          <h2>Biblioteca</h2>
          <article className="card">
            <p className="hint">Referências de apoio e teses. Marque quando a nota estiver na coleção do Zotero.</p>
            {library.map((item) => (
              <CheckRow key={item.id} id={item.id} label={item.label} hint="Na coleção do Zotero" />
            ))}
          </article>
        </section>
      ) : null}

      {booksOn ? (
        <section id="comprar" className="block">
          <h2>Livros para comprar</h2>
          <article className="card">
            <p className="hint">Sem link de loja de propósito. Cole o seu quando tiver.</p>
            {books.map((item) => (
              <BookRow key={item.id} id={item.id} label={item.label} />
            ))}
          </article>
        </section>
      ) : null}

      {filter === 'todas' ? (
        <section id="consulta" className="block">
          <h2>Consulta</h2>
          <article className="card links">
            <Link href={LINKS.lei12846} label="Lei nº 12.846/2013" />
            <Link href={LINKS.lei4506} label="Lei nº 4.506/1964 (art. 47)" />
            <Link href={LINKS.portaria} label="Portaria Normativa Interministerial CGU/AGU nº 1/2025" />
            <Link href={LINKS.arlaAcordo} label="Acordo de leniência da Arla (PDF)" />
            <Link href={LINKS.arlaAnexo} label="Anexo II da Arla" />
            <Link href={LINKS.acordosCgu} label="Acordos de leniência celebrados (CGU)" />
            <Link href={LINKS.estg} label="EStG § 4 (Alemanha)" />
            <Link href={LINKS.treas} label="Treas. Reg. § 1.162-21 (Estados Unidos)" />
            <Link href={LINKS.ocde} label="Recomendação OCDE de 2009 (OECD/LEGAL/0371)" />
            <Link href={LINKS.zotero} label="Zotero" />
            <p className="hint">
              Sem URL confirmada, de propósito: Schoueri & Galdino; Simão/Vianna; guias da CGU; Brigagão; Gelbcke;
              Moreira/Antunes; Parecer Normativo CST 61/1979; Larissa Andrade; Alencar; Lacaz Martins. Guarde o PDF na
              coleção TCC.
            </p>
          </article>
        </section>
      ) : null}

      {listEmpty ? <p className="empty">Nada com este filtro.</p> : null}
    </div>
  )
}

function BookRow({ id, label }: { id: string; label: string }) {
  const { progress, setNote, show } = useStore()
  if (!show(Boolean(progress.checks[id]))) return null
  return (
    <div className="book">
      <CheckRow id={id} label={label} hint="Comprado" />
      <label className="note-label">
        Link de compra
        <textarea
          rows={2}
          value={progress.notes[id] ?? ''}
          placeholder="Cole o link quando tiver. Sem link por enquanto."
          onChange={(event) => setNote(id, event.target.value)}
        />
      </label>
    </div>
  )
}

function Link({ href, label }: { href: string; label: string }) {
  return (
    <a className="out" href={href} target="_blank" rel="noopener noreferrer">
      {label}
    </a>
  )
}
