import { useState } from 'react'
import { dayMonth } from '../domain/dates'
import {
  COMPARE_COLS,
  COMPARE_ROWS,
  FILE_FIELDS,
  RUBRICS,
  RUBRIC_FIELDS,
  SECTIONS,
  SOURCES,
  fileNote,
  sectionById,
  sectionTag,
  zoteroId,
  type Source,
} from '../domain/tcc'
import { useApp } from '../store'
import { newId, type Data, type Quote } from '../storage'
import { copyText, shareText } from './device'
import { TopIcons } from './Hoje'
import { Button, Field, IconButton, Mark, Row, Section, Seg, TextLink, TickRow, join, plural, up } from './bits'

const PARTS = [
  ['fontes', 'Fontes'],
  ['quadros', 'Quadros'],
  ['notas', 'Notas'],
] as const
type Part = (typeof PARTS)[number][0]

export function Fichas() {
  const { sub, setSub } = useApp()
  const part = (PARTS.find(([id]) => id === sub.fichas)?.[0] ?? 'fontes') as Part
  return (
    <>
      <header className="tp big">
        <h1 className="d">Fichas</h1>
        <TopIcons />
      </header>
      <Seg label="Partes das fichas" value={part} options={PARTS} onChange={(value) => setSub('fichas', value)} />
      {part === 'fontes' ? <Sources /> : part === 'quadros' ? <Boards /> : <Notes />}
    </>
  )
}

/** Uma ficha está pronta com tese, argumentos e pelo menos uma citação com página. */
export function fileRatio(data: Data, id: string): number {
  const text = (field: 'tese' | 'args' | 'onde' | 'banca') => Boolean(data.texts[fileNote(id, field)]?.trim())
  const quotes = data.more.quotes[id] ?? []
  const parts = [text('tese'), text('args'), quotes.some((quote) => quote.page.trim()), text('onde') || text('banca')]
  return parts.filter(Boolean).length / parts.length
}

function sourceInfo(data: Data, source: Source): string {
  const quotes = data.more.quotes[source.id] ?? []
  const missing = quotes.filter((quote) => !quote.page.trim()).length
  const feeds = data.more.feeds[source.id] ?? source.feeds
  const info = [
    data.texts[fileNote(source.id, 'tese')]?.trim() ? 'com tese' : '',
    quotes.length ? plural(quotes.length, 'citação', 'citações') : '',
    missing ? `${missing} sem página` : '',
  ].filter(Boolean)
  return info.length ? up(info.join(', ')) : feeds.length ? `Alimenta ${join(feeds.map(sectionTag))}` : 'Sem seção'
}

function Sources() {
  const { data, open } = useApp()
  const [section, setSection] = useState('')
  const feeds = (source: Source) => data.more.feeds[source.id] ?? source.feeds
  const list = SOURCES.filter((source) => !section || feeds(source).includes(section))
  const started = list.filter((source) => fileRatio(data, source.id) > 0)
  const rest = (group: Source['group']) => list.filter((source) => source.group === group && !started.includes(source))
  const block = (title: string, items: Source[]) =>
    items.length ? (
      <Section title={title} key={title}>
        <div className="ls">
          {items.map((source) => (
            <Row
              key={source.id}
              title={<Mark p={fileRatio(data, source.id)}>{source.short}</Mark>}
              sub={sourceInfo(data, source)}
              onClick={() => open({ t: 'source', id: source.id })}
            />
          ))}
        </div>
      </Section>
    ) : null
  return (
    <>
      <label className="sl">
        <span>Seção</span>
        <select value={section} onChange={(event) => setSection(event.target.value)}>
          <option value="">todas as fontes</option>
          {SECTIONS.filter((item) => /^\d/.test(item.id) && item.id !== '1').map((item) => (
            <option key={item.id} value={item.id}>
              {item.id} {item.short}
            </option>
          ))}
        </select>
      </label>
      {block('Começadas', started)}
      {block('Do plano de leitura', rest('plano'))}
      {block('Da bibliografia do projeto', rest('projeto'))}
      {block('Da biblioteca', rest('biblioteca'))}
      {!list.length ? (
        <p className="lead">Nenhuma fonte alimenta essa seção ainda. Dá para mudar isso dentro da ficha.</p>
      ) : null}
    </>
  )
}

function Boards() {
  const { data, open } = useApp()
  const filled = (keys: string[]) => keys.filter((key) => data.texts[key]?.trim()).length / keys.length
  return (
    <div className="ls first">
      <Row
        title={<Mark p={filled(rubricKeys())}>Quadro das rubricas</Mark>}
        sub="Multa, ressarcimento e perdimento, da portaria e do acordo"
        onClick={() => open({ t: 'board', id: 'rubricas' })}
      />
      <Row
        title={<Mark p={filled(compareKeys())}>Quadro comparado</Mark>}
        sub="Brasil, Alemanha e Estados Unidos, para a seção 3.7"
        onClick={() => open({ t: 'board', id: 'comparado' })}
      />
    </div>
  )
}

const rubricKeys = () =>
  RUBRICS.slice(0, 3).flatMap((row) => RUBRIC_FIELDS.map((field) => `nota.r3.${row.id}.${field.id}`))
const compareKeys = () => COMPARE_ROWS.flatMap((row) => COMPARE_COLS.map((col) => `nota.r5.${row.id}.${col.id}`))

export function BoardBody({ id }: { id: 'rubricas' | 'comparado' }) {
  const { data, act, say } = useApp()
  const [col, setCol] = useState<(typeof COMPARE_COLS)[number]['id']>('de')
  const send = async () => {
    const lines =
      id === 'rubricas'
        ? RUBRICS.map((row) =>
            [
              row.label,
              ...RUBRIC_FIELDS.map((field) => `${field.label}: ${data.texts[`nota.r3.${row.id}.${field.id}`] ?? ''}`),
            ].join('\n'),
          )
        : COMPARE_ROWS.map((row) =>
            [
              row.label,
              ...COMPARE_COLS.map((item) => `${item.label}: ${data.texts[`nota.r5.${row.id}.${item.id}`] ?? ''}`),
            ].join('\n'),
          )
    const result = await shareText(lines.join('\n\n'))
    if (result === 'copied') say('Copiado.')
    if (result === 'failed') say('Não deu para compartilhar por aqui.')
  }
  return (
    <>
      {id === 'rubricas' ? (
        RUBRICS.map((row) => (
          <section key={row.id} className="qd">
            <h3 className="d">
              {row.label}
              {row.feeds ? <small> vai para a {row.feeds}</small> : null}
            </h3>
            {RUBRIC_FIELDS.map((field) => (
              <Field
                key={field.id}
                label={field.label}
                rows={1}
                value={data.texts[`nota.r3.${row.id}.${field.id}`] ?? ''}
                onChange={(value) => act.text(`nota.r3.${row.id}.${field.id}`, value)}
              />
            ))}
          </section>
        ))
      ) : (
        <>
          <Seg
            label="País"
            value={col}
            options={COMPARE_COLS.map((item) => [item.id, item.label] as const)}
            onChange={setCol}
          />
          {COMPARE_ROWS.map((row) => (
            <section key={row.id} className="qd">
              <Field
                label={row.label}
                value={data.texts[`nota.r5.${row.id}.${col}`] ?? ''}
                onChange={(value) => act.text(`nota.r5.${row.id}.${col}`, value)}
              />
              {COMPARE_COLS.filter((item) => item.id !== col && data.texts[`nota.r5.${row.id}.${item.id}`]?.trim()).map(
                (item) => (
                  <p key={item.id} className="ot">
                    <b>{item.label}:</b> {data.texts[`nota.r5.${row.id}.${item.id}`]}
                  </p>
                ),
              )}
            </section>
          ))}
        </>
      )}
      <div className="bts">
        <Button icon="share" onClick={() => void send()}>
          Mandar o quadro
        </Button>
      </div>
    </>
  )
}

// ---------------------------------------------------------------- uma ficha

/** O modelo de fichamento dele, pronto para colar no Zotero ou no Word. */
export function fileText(data: Data, source: Source): string {
  const text = (field: 'tese' | 'args' | 'onde' | 'banca') => data.texts[fileNote(source.id, field)]?.trim() ?? ''
  const quotes = data.more.quotes[source.id] ?? []
  const feeds = data.more.feeds[source.id] ?? source.feeds
  return [
    `Referência ABNT completa:\n${source.ref}`,
    `Tese central:\n${text('tese')}`,
    `Argumentos-chave:\n${text('args')}`,
    `Citações literais (com página):\n${quotes.map((quote) => `“${quote.text.trim()}” (${quote.page.trim() ? `p. ${quote.page.trim()}` : 'sem página'})`).join('\n')}`,
    `Onde entra no meu TCC:\n${[feeds.length ? `Seção ${join(feeds.map(sectionTag))}.` : '', text('onde')].filter(Boolean).join(' ')}`,
    `Concordo / discordo / pergunta de banca:\n${text('banca')}`,
  ].join('\n\n')
}

export function SourceBody({ source }: { source: Source }) {
  const { data, act, say } = useApp()
  const { checks, texts } = data
  const quotes = data.more.quotes[source.id] ?? []
  const feeds = data.more.feeds[source.id] ?? source.feeds
  const zotero = zoteroId(source)
  const send = async () => {
    const result = await shareText(fileText(data, source))
    if (result === 'copied') say('Ficha copiada. É só colar no Zotero.')
    if (result === 'failed') say('Não deu para compartilhar por aqui.')
  }
  const edit = (id: string, change: Partial<Quote>) =>
    act.quotes(source.id, (list) => list.map((quote) => (quote.id === id ? { ...quote, ...change } : quote)))
  return (
    <>
      <p className="rf">{source.ref}</p>
      <div className="lk">
        <TextLink
          onClick={() =>
            void copyText(source.ref).then((ok) => say(ok ? 'Referência copiada.' : 'Não deu para copiar.'))
          }
        >
          Copiar a referência
        </TextLink>
        {source.link ? <TextLink href={source.link.href}>{source.link.label}</TextLink> : null}
      </div>
      {source.hint ? <p className="fe">{source.hint}</p> : null}
      {source.shelf ? <p className="fe">No Mackenzie: {source.shelf}.</p> : null}

      <div className="sp" />
      {FILE_FIELDS.slice(0, 2).map((field) => (
        <Field
          key={field.id}
          label={field.label}
          placeholder={field.hint}
          value={texts[fileNote(source.id, field.id)] ?? ''}
          onChange={(value) => act.text(fileNote(source.id, field.id), value)}
        />
      ))}

      <h3 className="d h3">Citações</h3>
      {quotes.map((quote) => (
        <div key={quote.id} className="qt">
          <Field
            label="Trecho literal"
            hideLabel
            value={quote.text}
            placeholder="Copie o trecho como está"
            onChange={(text) => edit(quote.id, { text })}
          />
          <div className="qt-f">
            <label className={quote.page.trim() ? 'pg' : 'pg miss'}>
              <span>p.</span>
              <input
                value={quote.page}
                inputMode="numeric"
                placeholder="?"
                aria-label="Página"
                onChange={(event) => edit(quote.id, { page: event.target.value })}
              />
            </label>
            <select
              aria-label="Seção em que entra"
              value={quote.section ?? feeds[0] ?? ''}
              onChange={(event) => edit(quote.id, { section: event.target.value })}
            >
              {SECTIONS.filter((item) => /^\d/.test(item.id)).map((item) => (
                <option key={item.id} value={item.id}>
                  {item.id} {item.short}
                </option>
              ))}
            </select>
            <IconButton
              name="trash"
              label="Apagar a citação"
              onClick={() => act.quotes(source.id, (list) => list.filter((item) => item.id !== quote.id))}
            />
          </div>
          {!quote.page.trim() ? <p className="red fe">Sem a página não dá para citar.</p> : null}
        </div>
      ))}
      <Button
        icon="plus"
        small
        onClick={() => act.quotes(source.id, (list) => [...list, { id: newId('q'), text: '', page: '' }])}
      >
        {quotes.length ? 'Outra citação' : 'Primeira citação'}
      </Button>

      <div className="sp" />
      {FILE_FIELDS.slice(2).map((field) => (
        <Field
          key={field.id}
          label={field.label}
          placeholder={field.hint}
          value={texts[fileNote(source.id, field.id)] ?? ''}
          onChange={(value) => act.text(fileNote(source.id, field.id), value)}
        />
      ))}

      <h3 className="d h3">Alimenta</h3>
      <div className="cs">
        {SECTIONS.filter((item) => /^\d/.test(item.id) && item.id !== '1').map((item) => {
          const on = feeds.includes(item.id)
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={on}
              aria-label={`${item.id} ${item.short}`}
              onClick={() => act.feeds(source.id, on ? feeds.filter((id) => id !== item.id) : [...feeds, item.id])}
            >
              {item.id}
            </button>
          )
        })}
      </div>
      {feeds.length ? (
        <p className="fe">
          {feeds.map((id) => `${sectionTag(id)} ${sectionById(id)?.short.toLowerCase() ?? ''}`).join('; ')}.
        </p>
      ) : null}

      <div className="ls">
        <TickRow
          on={Boolean(checks[zotero])}
          label="Na coleção do Zotero"
          onToggle={() => act.mark([zotero], !checks[zotero])}
        />
        {source.buy ? (
          <TickRow
            on={Boolean(checks[source.buy])}
            label="Livro comprado"
            onToggle={() => act.mark([source.buy as string], !checks[source.buy as string])}
          />
        ) : null}
      </div>
      {source.buy && !checks[source.buy] ? (
        <Field
          label="Onde comprar"
          rows={1}
          placeholder="Cole o link quando achar"
          value={texts[source.buy] ?? ''}
          onChange={(value) => act.text(source.buy as string, value)}
        />
      ) : null}
      <div className="bts">
        <Button look="fill" icon="share" onClick={() => void send()}>
          Mandar a ficha
        </Button>
      </div>
      <p className="fe">Vai no seu modelo do Zotero: referência, tese, argumentos, citações e onde entra.</p>
    </>
  )
}

// ---------------------------------------------------------------- notas soltas

function Notes() {
  const { data, act } = useApp()
  const [draft, setDraft] = useState('')
  const save = () => {
    if (!draft.trim()) return
    act.note(null, draft.trim())
    setDraft('')
  }
  return (
    <>
      <Field
        label="Nova nota"
        placeholder="Uma ideia, uma dúvida para o orientador, um termo para pesquisar"
        value={draft}
        onChange={setDraft}
      />
      <Button look="fill" small icon="check" onClick={save}>
        Guardar
      </Button>
      <div className="sp" />
      {data.more.notes.map((note) => (
        <div key={note.id} className="nt">
          <p className="mt">{dayMonth(note.day)}</p>
          <Field label="Nota" hideLabel rows={1} value={note.text} onChange={(text) => act.note(note.id, text)} />
          <IconButton
            name="trash"
            label="Apagar a nota"
            onClick={() =>
              act.more(
                (more) => ({ ...more, notes: more.notes.filter((item) => item.id !== note.id) }),
                'Nota apagada.',
              )
            }
          />
        </div>
      ))}
      {!data.more.notes.length ? (
        <p className="fe">O que você anotar aqui ou no meio de uma sessão fica nesta lista.</p>
      ) : null}
    </>
  )
}
