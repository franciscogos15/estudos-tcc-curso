import { dayMonth, maxISO, whenLabel } from '../domain/dates'
import { stepDate, tccProgress } from '../domain/engine'
import {
  BLOCKS,
  CHAPTERS,
  GOLDEN_RULE,
  LINKS,
  METHOD,
  PREP,
  REFERENCE_LINKS,
  RULINGS,
  SOURCES,
  STEPS,
  TCC_TITLE,
  draftId,
  revisedId,
  stepDone,
  stepRatio,
  thesisNote,
  type Section as TccSection,
} from '../domain/tcc'
import { lateLabel, useApp } from '../store'
import { TopIcons } from './Hoje'
import { Mark, Phrase, Row, Section, Seg, TextLink, TickRow, plural, up } from './bits'

const PARTS = [
  ['leituras', 'Leituras'],
  ['roteiro', 'Roteiro'],
  ['apoio', 'Apoio'],
] as const
type Part = (typeof PARTS)[number][0]

export function Tcc() {
  const { sub, setSub } = useApp()
  const part = (PARTS.find(([id]) => id === sub.tcc)?.[0] ?? 'leituras') as Part
  return (
    <>
      <header className="tp big">
        <h1 className="d">TCC</h1>
        <TopIcons />
      </header>
      <p className="tt">{TCC_TITLE}</p>
      <Seg label="Partes do TCC" value={part} options={PARTS} onChange={(value) => setSub('tcc', value)} />
      {part === 'leituras' ? <Readings /> : part === 'roteiro' ? <Outline /> : <Support />}
    </>
  )
}

// ---------------------------------------------------------------- leituras em texto corrido

function Readings() {
  const { input, tcc, act, open } = useApp()
  const { checks, skip, when } = input
  const count = tccProgress(checks, skip)
  const current = tcc.next?.key
  const optional = STEPS.filter((step) => step.optional && !stepDone(checks, step))
  const skipped = optional.filter((step) => skip[step.key])
  const waiting = optional.filter((step) => !skip[step.key])
  return (
    <>
      <p className="lead">
        {count.done} de {count.total} trechos.{' '}
        {tcc.finish ? (
          <>
            Fecha em {dayMonth(tcc.finish)},{' '}
            <span className={tcc.late > 0 ? 'red' : undefined}>{lateLabel(tcc.late)}</span>.
          </>
        ) : (
          'Leituras fechadas.'
        )}
      </p>
      <div className="tx">
        {BLOCKS.map((block) => {
          const steps = STEPS.filter((step) => step.block === block.id)
          const open_ = steps.filter((step) => !stepDone(checks, step) && !skip[step.key])
          const last = [...tcc.days.entries()].filter(([, items]) => open_.includes(items[0])).pop()?.[0]
          const ended = open_.length ? '' : steps.reduce((day, step) => maxISO(day, stepDate(when, step)), '')
          return (
            <p key={block.id}>
              <b>{block.head}</b>{' '}
              {steps.map((step, index) => (
                <span key={step.key}>
                  <Phrase
                    className={`ph${step.key === current ? ' now' : ''}${skip[step.key] && !stepDone(checks, step) ? ' off' : ''}`}
                    onOpen={() => open({ t: 'step', key: step.key })}
                  >
                    <Mark p={stepRatio(checks, step)}>
                      {step.phrase}
                      {index === steps.length - 1 ? '.' : ','}
                    </Mark>
                  </Phrase>{' '}
                </span>
              ))}
              {last ? <small>até {dayMonth(last)}</small> : ended ? <small>fechado em {dayMonth(ended)}</small> : null}
            </p>
          )
        })}
      </div>
      <p className="fe">Grifado é lido. O sublinhado é o próximo. Toque num trecho para abrir.</p>
      {waiting.length || skipped.length ? (
        <div className="lk">
          {waiting.length ? (
            <TextLink
              onClick={() =>
                open({
                  t: 'ask',
                  title: `Pular ${plural(waiting.length, 'opcional', 'opcionais')}?`,
                  text: `Saem da fila: ${waiting.map((step) => step.title).join('; ')}. As leituras obrigatórias não mudam e dá para trazer de volta.`,
                  yes: 'Pular os opcionais',
                  run: () =>
                    act.more(
                      (more) => ({
                        ...more,
                        skip: { ...more.skip, ...Object.fromEntries(waiting.map((step) => [step.key, true])) },
                      }),
                      'Opcionais fora da fila.',
                    ),
                })
              }
            >
              Pular os opcionais
            </TextLink>
          ) : null}
          {skipped.length ? (
            <TextLink
              onClick={() =>
                act.more((more) => {
                  const next = { ...more.skip }
                  for (const step of skipped) delete next[step.key]
                  return { ...more, skip: next }
                }, 'Voltaram para a fila.')
              }
            >
              Trazer {plural(skipped.length, 'pulado', 'pulados')} de volta
            </TextLink>
          ) : null}
        </div>
      ) : null}
    </>
  )
}

// ---------------------------------------------------------------- roteiro

/** Frase-tese, rascunho e revisão: um terço do grifo cada. */
export function sectionRatio(checks: Record<string, boolean>, texts: Record<string, string>, id: string): number {
  if (checks[revisedId(id)]) return 1
  if (checks[draftId(id)]) return 2 / 3
  return texts[thesisNote(id)]?.trim() ? 1 / 3 : 0
}

function Outline() {
  const { today, data, writing, open } = useApp()
  const total = writing.tasks.length
  return (
    <>
      <p className="lead">
        {writing.done ? `${writing.done} de ${total} seções com rascunho. ` : ''}
        {writing.starts > today
          ? `A escrita começa em ${dayMonth(writing.starts)}, quando as leituras fecham.`
          : writing.current
            ? `Agora: ${writing.current.section.short.toLowerCase()}.`
            : 'Tudo com rascunho.'}
      </p>
      {CHAPTERS.map((chapter) => {
        const day = chapter.milestone ? data.more.milestones[chapter.milestone.id] : undefined
        return (
          <section key={chapter.n} className="cp">
            <h2 className="d">
              {/^\d$/.test(chapter.n) ? <span>{chapter.n}</span> : null}
              {chapter.title}
            </h2>
            <p className="fe">
              {up(chapter.period)}
              {chapter.milestone ? (
                <>
                  . {chapter.milestone.name.split(',')[0]}
                  {day ? ` em ${dayMonth(day)}, ${whenLabel(today, day)}` : ', dia a marcar'}
                </>
              ) : null}
            </p>
            <ul>
              {chapter.sections.map((section) => (
                <OutlineRow key={section.id} section={section} />
              ))}
            </ul>
          </section>
        )
      })}
      <div className="lk">
        <TextLink onClick={() => open({ t: 'dates' })}>Marcar o dia das entregas</TextLink>
      </div>
      <p className="fe">Um terço grifado é frase-tese, dois terços é rascunho, tudo é revisado.</p>
    </>
  )
}

function OutlineRow({ section }: { section: TccSection }) {
  const { data, open } = useApp()
  const { checks, texts } = data
  const sources = SOURCES.filter((source) => (data.more.feeds[source.id] ?? source.feeds).includes(section.id))
  const quotes = quotesFor(data.more.quotes, data.more.feeds, section.id).length
  const ratio = sectionRatio(checks, texts, section.id)
  const info = [
    checks[revisedId(section.id)]
      ? 'revisada'
      : checks[draftId(section.id)]
        ? 'rascunho pronto'
        : ratio
          ? 'com frase-tese'
          : '',
    sources.length ? plural(sources.length, 'fonte', 'fontes') : '',
    quotes ? plural(quotes, 'citação', 'citações') : '',
  ].filter(Boolean)
  const number = /^\d\.\d/.test(section.id) ? section.id : ''
  return (
    <li>
      <button type="button" onClick={() => open({ t: 'section', id: section.id })}>
        <span className="cp-n">{number}</span>
        <span className="cp-t">
          <Mark p={ratio}>{section.title}</Mark>
          {info.length ? <span className="rw-s">{up(info.join(', '))}</span> : null}
        </span>
      </button>
    </li>
  )
}

export type FoundQuote = { source: string; id: string; text: string; page: string }
/** Citações que vão para uma seção: as marcadas para ela ou as da fonte que a alimenta primeiro. */
export function quotesFor(
  quotes: Record<string, { id: string; text: string; page: string; section?: string }[]>,
  feeds: Record<string, string[]>,
  section: string,
): FoundQuote[] {
  return SOURCES.flatMap((source) => {
    const list = feeds[source.id] ?? source.feeds
    return (quotes[source.id] ?? [])
      .filter((quote) => (quote.section ? quote.section === section : list[0] === section))
      .map((quote) => ({ source: source.id, id: quote.id, text: quote.text, page: quote.page }))
  })
}

// ---------------------------------------------------------------- apoio

function Support() {
  const { data, act, open } = useApp()
  const { checks } = data
  const got = RULINGS.filter((ruling) => checks[ruling.id]).length
  return (
    <>
      <Section title="Método">
        <ol className="ol">
          {METHOD.map((item) => (
            <li key={item.title}>
              <b className="d">{item.title}</b>
              <p>{item.text}</p>
            </li>
          ))}
        </ol>
        <p className="gr">
          <Mark p={1}>{GOLDEN_RULE}</Mark>
        </p>
      </Section>
      <Section title="Preparo">
        <div className="ls">
          {PREP.map((item) => (
            <TickRow
              key={item.id}
              on={Boolean(checks[item.id])}
              label={item.label}
              hint={item.hint}
              onToggle={() => act.mark([item.id], !checks[item.id])}
            />
          ))}
        </div>
        <div className="lk">
          <TextLink href={LINKS.zotero}>Baixar o Zotero e o conector</TextLink>
        </div>
      </Section>
      <Section
        title="Acórdãos do CARF"
        right={
          <span className="sc-r">
            {got} de {RULINGS.length}
          </span>
        }
      >
        <p className="fe">Os nove da lista do projeto. Marque quando o inteiro teor estiver no Zotero.</p>
        <div className="ls">
          {RULINGS.map((ruling) => (
            <TickRow
              key={ruling.id}
              on={Boolean(checks[ruling.id])}
              label={ruling.name}
              hint={`${ruling.about}, seção\u00a0${ruling.section}`}
              onToggle={() => act.mark([ruling.id], !checks[ruling.id])}
            />
          ))}
        </div>
        <div className="lk">
          <TextLink href={LINKS.carf}>Pesquisar no site do CARF</TextLink>
        </div>
      </Section>
      <Section title="Consulta">
        <div className="ls">
          {REFERENCE_LINKS.map((link) => (
            <Row key={link.href} title={link.label} href={link.href} />
          ))}
        </div>
      </Section>
      <div className="lk">
        <TextLink onClick={() => open({ t: 'board', id: 'rubricas' })}>Quadro das rubricas</TextLink>
        <TextLink onClick={() => open({ t: 'board', id: 'comparado' })}>Quadro comparado</TextLink>
      </div>
    </>
  )
}
