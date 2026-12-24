import { useMemo, useRef, useState } from 'react'
import { DOW, dayMonth, fullDay, isISO, monthName, whenLabel } from '../domain/dates'
import {
  MODULES,
  countDone,
  courseById,
  courseUrl,
  lessonsOfCourse,
  moduleByKey,
  moduleRatio,
  moduleWhere,
  modulesOf,
  type Module,
} from '../domain/course'
import { stepDate } from '../domain/engine'
import {
  CHAPTERS,
  RULINGS,
  SECTIONS,
  SOURCES,
  STEPS,
  draftId,
  missingNote,
  revisedId,
  sectionById,
  sectionTag,
  sourceById,
  stepByKey,
  stepDone,
  stepPlace,
  stepRatio,
  thesisNote,
  type Section as TccSection,
  type Step,
} from '../domain/tcc'
import { backupText, newId, readBackup, type Theme } from '../storage'
import { useApp, type Sheet } from '../store'
import { islandUrl, shareFile, shareText, tap, wakeSound, ring } from './device'
import { BoardBody, SourceBody, fileRatio } from './Fichas'
import { MethodBody, blockName } from './Hoje'
import { quotesFor, sectionRatio } from './Tcc'
import {
  Button,
  Field,
  Icon,
  IconButton,
  Mark,
  Row,
  Section,
  SheetFrame,
  Switch,
  TextLink,
  TickRow,
  join,
  plural,
  up,
} from './bits'

export function Sheets() {
  const { sheets, close } = useApp()
  const sheet = sheets[sheets.length - 1]
  if (!sheet) return null
  const view = render(sheet)
  if (!view) return null
  return (
    <SheetFrame
      key={`${sheets.length}-${sheet.t}`}
      title={view.title}
      back={sheets.length > 1}
      tall={view.tall}
      onClose={close}
    >
      {view.body}
    </SheetFrame>
  )
}

function render(sheet: Sheet): { title: string; body: React.ReactNode; tall?: boolean } | null {
  switch (sheet.t) {
    case 'step': {
      const step = stepByKey(sheet.key)
      return step ? { title: blockName(step), body: <StepBody step={step} /> } : null
    }
    case 'module': {
      const mod = moduleByKey(sheet.key)
      return mod ? { title: up(moduleWhere(mod)), body: <ModuleBody mod={mod} /> } : null
    }
    case 'course':
      return courseById(sheet.id)
        ? { title: courseById(sheet.id)?.name ?? '', body: <CourseBody id={sheet.id} />, tall: true }
        : null
    case 'section': {
      const section = sectionById(sheet.id)
      return section
        ? {
            title: /^\d\.\d/.test(section.id) ? `Seção ${section.id}` : section.short,
            body: <SectionBody section={section} />,
            tall: true,
          }
        : null
    }
    case 'source': {
      const source = sourceById(sheet.id)
      return source ? { title: source.short, body: <SourceBody source={source} />, tall: true } : null
    }
    case 'board':
      return {
        title: sheet.id === 'rubricas' ? 'Quadro das rubricas' : 'Quadro comparado',
        body: <BoardBody id={sheet.id} />,
        tall: true,
      }
    case 'settings':
      return { title: 'Ajustes', body: <SettingsBody />, tall: true }
    case 'island':
      return { title: 'Dynamic Island', body: <IslandBody /> }
    case 'search':
      return { title: 'Buscar', body: <SearchBody />, tall: true }
    case 'method':
      return { title: 'Método', body: <MethodBody /> }
    case 'dates':
      return { title: 'Datas', body: <DatesBody /> }
    case 'ask':
      return { title: sheet.title, body: <AskBody sheet={sheet} /> }
  }
}

function AskBody({ sheet }: { sheet: Extract<Sheet, { t: 'ask' }> }) {
  const { close } = useApp()
  return (
    <>
      <p className="lead">{sheet.text}</p>
      <div className="bts">
        <Button
          look={sheet.danger ? 'red' : 'fill'}
          onClick={() => {
            sheet.run()
            close()
          }}
        >
          {sheet.yes}
        </Button>
        <Button onClick={close}>Deixar como está</Button>
      </div>
    </>
  )
}

// ---------------------------------------------------------------- trecho

function StepBody({ step }: { step: Step }) {
  const { today, input, tcc, data, act, open, close } = useApp()
  const { checks, when, skip } = input
  const done = stepDone(checks, step)
  const minutes = data.more.settings.minutes
  const day = done ? stepDate(when, step) : [...tcc.days.entries()].find(([, steps]) => steps.includes(step))?.[0]
  const skipped = Boolean(skip[step.key]) && !done
  const work = step.section ? 'section' : step.kind === 'quadro' ? 'board' : step.source ? 'source' : null
  return (
    <>
      <p className="mt">
        {step.kind === 'folga' ? up(stepPlace(step)) : `Trecho ${stepPlace(step)}`}
        {step.optional ? ', opcional' : ''}
      </p>
      <h3 className="d t2">
        <Mark p={stepRatio(checks, step)}>{step.title}</Mark>
      </h3>
      <p className="wh">
        {up(
          [
            step.where,
            done
              ? day
                ? `feito ${whenLabel(today, day)}`
                : 'feito'
              : skipped
                ? 'fora da fila'
                : day
                  ? `marcado para ${whenLabel(today, day) === 'hoje' ? 'hoje' : fullDay(day)}`
                  : '',
          ]
            .filter(Boolean)
            .join(', '),
        )}
        .
      </p>
      <p className="lead">{step.todo}</p>
      {step.feeds.length ? <p className="fe">Alimenta {join(step.feeds.map((id) => `a ${sectionTag(id)}`))}.</p> : null}
      <div className="ls">
        {step.ticks.map((tick) => (
          <TickRow
            key={tick.id}
            on={Boolean(checks[tick.id])}
            label={tick.label}
            onToggle={() => act.tick(tick, !checks[tick.id])}
          />
        ))}
      </div>
      {!done && step.kind !== 'folga' ? (
        <div className="bts">
          <Button
            look="fill"
            icon="play"
            onClick={() =>
              act.start({
                kind: 'tcc',
                key: step.key,
                title: step.title,
                sub: `${blockName(step)}${step.where ? `, ${step.where}` : ''}`,
                goal: minutes,
              })
            }
          >
            Estudar {minutes} min
          </Button>
        </div>
      ) : null}
      <div className="lk">
        {step.links?.map((link) => (
          <TextLink key={link.href} href={link.href}>
            {link.label}
          </TextLink>
        ))}
        {work === 'source' ? (
          <TextLink onClick={() => open({ t: 'source', id: step.source as string })}>Abrir a ficha</TextLink>
        ) : null}
        {work === 'section' ? (
          <TextLink onClick={() => open({ t: 'section', id: step.section as string })}>
            Abrir a seção {step.section}
          </TextLink>
        ) : null}
        {work === 'board' ? (
          <TextLink onClick={() => open({ t: 'board', id: step.block === 'r5' ? 'comparado' : 'rubricas' })}>
            Abrir o quadro
          </TextLink>
        ) : null}
        {!done && (step.optional || step.kind === 'folga') ? (
          <TextLink
            onClick={() => {
              act.skip(step.key, !skipped)
              close()
            }}
          >
            {skipped ? 'Trazer de volta' : 'Pular este'}
          </TextLink>
        ) : null}
      </div>
    </>
  )
}

// ---------------------------------------------------------------- módulo e curso

function ModuleBody({ mod }: { mod: Module }) {
  const { input, act, open } = useApp()
  const { checks } = input
  const done = countDone(checks, mod.lessons)
  const all = done === mod.lessons.length && done > 0
  const twins = MODULES.filter(
    (other) => other.key !== mod.key && other.lessons === mod.lessons && other.lessons.length > 0,
  )
  return (
    <>
      <h3 className="d t2">
        <Mark p={moduleRatio(checks, mod)} tone="curso">
          {mod.name}
        </Mark>
      </h3>
      {mod.lessons.length ? (
        <>
          <p className="wh">
            {done} de {plural(mod.lessons.length, 'aula vista', 'aulas vistas')}.
          </p>
          <div className="ls">
            {mod.lessons.map((lesson) => (
              <TickRow
                key={lesson.id}
                tone="curso"
                on={Boolean(checks[lesson.id])}
                label={lesson.title}
                onToggle={() => act.mark([lesson.id], !checks[lesson.id])}
              />
            ))}
          </div>
        </>
      ) : null}
      <div className="bts">
        <Button look="fill" icon="play" href={courseUrl(mod.course)}>
          {mod.lessons.length ? 'Assistir' : 'Abrir'}
        </Button>
        {mod.lessons.length > 1 ? (
          <Button
            onClick={() => {
              tap()
              const ids = mod.lessons.filter((lesson) => Boolean(checks[lesson.id]) === all).map((lesson) => lesson.id)
              act.mark(ids, !all, all ? 'Módulo desmarcado.' : 'Módulo marcado inteiro.')
            }}
          >
            {all ? 'Desmarcar tudo' : 'Já vi tudo'}
          </Button>
        ) : null}
      </div>
      {mod.materials.length ? (
        <p className="fe">
          {mod.lessons.length ? 'Tem na plataforma: ' : ''}
          {join(mod.materials)}.
        </p>
      ) : null}
      {twins.length ? (
        <p className="fe">São os mesmos vídeos de {join(twins.map(moduleWhere))}. Marcou aqui, marca lá.</p>
      ) : null}
      <div className="lk">
        <TextLink onClick={() => open({ t: 'course', id: mod.course })}>Ver o curso inteiro</TextLink>
      </div>
    </>
  )
}

function CourseBody({ id }: { id: string }) {
  const { input, act, open } = useApp()
  const { checks, order } = input
  const mods = modulesOf(id)
  const lessons = lessonsOfCourse(id)
  const queue = order.filter((item) => lessonsOfCourse(item).length > 0)
  const place = queue.indexOf(id)
  const move = (to: number) => {
    const next = queue.filter((item) => item !== id)
    next.splice(to, 0, id)
    act.setting({ order: [...next, ...order.filter((item) => !queue.includes(item))] })
  }
  const files = mods.filter((mod) => !mod.lessons.length)
  return (
    <>
      {lessons.length ? (
        <p className="lead">
          {countDone(checks, lessons)} de {plural(lessons.length, 'aula', 'aulas')}. É o {place + 1}º da fila.
        </p>
      ) : (
        <p className="lead">Só material, sem vídeo. Não entra na conta das aulas.</p>
      )}
      {lessons.length ? (
        <div className="bts">
          {place > 0 ? (
            <Button look="fill" onClick={() => move(0)}>
              Fazer agora
            </Button>
          ) : null}
          {place > 1 ? <Button onClick={() => move(place - 1)}>Subir</Button> : null}
          {place < queue.length - 1 ? <Button onClick={() => move(place + 1)}>Descer</Button> : null}
        </div>
      ) : null}
      <div className="ls">
        {mods
          .filter((mod) => mod.lessons.length)
          .map((mod) => (
            <Row
              key={mod.key}
              title={
                <Mark p={moduleRatio(checks, mod)} tone="curso">
                  {mod.name}
                </Mark>
              }
              sub={`${mod.label === 'Curso' ? '' : `${mod.label}, `}${countDone(checks, mod.lessons)} de ${mod.lessons.length}`}
              onClick={() => open({ t: 'module', key: mod.key })}
            />
          ))}
      </div>
      {files.length ? (
        <Section title={lessons.length ? 'Material' : undefined}>
          <ul className="fl">
            {files
              .flatMap((mod) => (mod.materials.length === 1 ? [mod.name] : mod.materials))
              .map((name, index) => (
                <li key={`${name}-${index}`}>{name}</li>
              ))}
          </ul>
        </Section>
      ) : null}
      <div className="bts">
        <Button icon="out" href={courseUrl(id)}>
          Abrir na plataforma
        </Button>
      </div>
    </>
  )
}

// ---------------------------------------------------------------- seção do TCC

function SectionBody({ section }: { section: TccSection }) {
  const { data, act, open, say } = useApp()
  const { checks, texts } = data
  const feeds = data.more.feeds
  const sources = SOURCES.filter((source) => (feeds[source.id] ?? source.feeds).includes(section.id))
  const quotes = quotesFor(data.more.quotes, feeds, section.id)
  const rulings = RULINGS.filter((ruling) => ruling.section === section.id)
  const chapter = CHAPTERS.find((item) => item.sections.includes(section))
  const send = async () => {
    const text = [
      `${/^\d\.\d/.test(section.id) ? `${section.id} ` : ''}${section.title}`,
      `Frase-tese: ${texts[thesisNote(section.id)] ?? ''}`,
      quotes.length
        ? `Citações:\n${quotes.map((quote) => `“${quote.text.trim()}” (${sourceById(quote.source)?.short}${quote.page.trim() ? `, p. ${quote.page.trim()}` : ', sem página'})`).join('\n')}`
        : '',
      `Fontes:\n${sources.map((source) => source.ref).join('\n')}`,
      texts[missingNote(section.id)] ? `Falta: ${texts[missingNote(section.id)]}` : '',
    ]
      .filter(Boolean)
      .join('\n\n')
    const result = await shareText(text)
    if (result === 'copied') say('Copiado.')
  }
  return (
    <>
      <h3 className="d t2">
        <Mark p={sectionRatio(checks, texts, section.id)}>{section.title}</Mark>
      </h3>
      <div className="sp" />
      <Field
        label="Frase-tese"
        placeholder="O que esta seção sustenta, em uma frase"
        value={texts[thesisNote(section.id)] ?? ''}
        onChange={(value) => act.text(thesisNote(section.id), value)}
      />
      <Field
        label="O que falta"
        rows={1}
        placeholder="Fonte, página, acórdão, conversa com o orientador"
        value={texts[missingNote(section.id)] ?? ''}
        onChange={(value) => act.text(missingNote(section.id), value)}
      />
      <div className="ls">
        <TickRow
          on={Boolean(checks[draftId(section.id)])}
          label="Rascunho pronto"
          onToggle={() => act.mark([draftId(section.id)], !checks[draftId(section.id)])}
        />
        <TickRow
          on={Boolean(checks[revisedId(section.id)])}
          label="Revisada"
          onToggle={() => act.mark([revisedId(section.id)], !checks[revisedId(section.id)])}
        />
      </div>
      <div className="bts">
        <Button
          look="fill"
          icon="play"
          onClick={() =>
            act.start({
              kind: 'escrita',
              key: section.id,
              title: `${/^\d\.\d/.test(section.id) ? `${section.id} ` : ''}${section.short}`,
              sub: chapter && /^\d$/.test(chapter.n) ? `Escrita, capítulo ${chapter.n}` : 'Escrita do TCC',
              goal: data.more.settings.minutes,
            })
          }
        >
          Escrever {data.more.settings.minutes} min
        </Button>
        <Button icon="share" onClick={() => void send()}>
          Mandar
        </Button>
      </div>
      {quotes.length ? (
        <Section title="Citações para usar aqui">
          {quotes.map((quote) => (
            <button key={quote.id} type="button" className="qu" onClick={() => open({ t: 'source', id: quote.source })}>
              <p>“{quote.text || 'trecho em branco'}”</p>
              <span className={quote.page.trim() ? 'rw-s' : 'rw-s red'}>
                {sourceById(quote.source)?.short}
                {quote.page.trim() ? `, p. ${quote.page.trim()}` : ', falta a página'}
              </span>
            </button>
          ))}
        </Section>
      ) : null}
      {rulings.length ? (
        <Section title="Acórdãos">
          <div className="ls">
            {rulings.map((ruling) => (
              <TickRow
                key={ruling.id}
                on={Boolean(checks[ruling.id])}
                label={ruling.name}
                hint={ruling.about}
                onToggle={() => act.mark([ruling.id], !checks[ruling.id])}
              />
            ))}
          </div>
        </Section>
      ) : null}
      <Section title="O que alimenta">
        {sources.length ? (
          <div className="ls">
            {sources.map((source) => (
              <Row
                key={source.id}
                title={<Mark p={fileRatio(data, source.id)}>{source.short}</Mark>}
                onClick={() => open({ t: 'source', id: source.id })}
              />
            ))}
          </div>
        ) : (
          <p className="fe">Nenhuma fonte marcada. Dá para apontar uma fonte para cá dentro da ficha dela.</p>
        )}
      </Section>
    </>
  )
}

// ---------------------------------------------------------------- datas

function DatesBody() {
  const { today, data, act } = useApp()
  const { dates, milestones } = data.more
  const [name, setName] = useState('')
  const [date, setDate] = useState('')
  const change = (id: string, value: { name?: string; date?: string }) =>
    act.more((more) => ({ ...more, dates: more.dates.map((item) => (item.id === id ? { ...item, ...value } : item)) }))
  const ready = name.trim() && isISO(date)
  return (
    <>
      <p className="fe">Em dia de prova o plano para e a fila anda para o dia seguinte.</p>
      {dates.map((item) => (
        <div key={item.id} className="df">
          <input
            aria-label="Nome"
            value={item.name}
            onChange={(event) => change(item.id, { name: event.target.value })}
          />
          <input
            aria-label="Dia"
            type="date"
            value={item.date}
            onChange={(event) => isISO(event.target.value) && change(item.id, { date: event.target.value })}
          />
          <IconButton
            name="trash"
            label={`Apagar ${item.name}`}
            onClick={() =>
              act.more(
                (more) => ({ ...more, dates: more.dates.filter((other) => other.id !== item.id) }),
                'Data apagada.',
              )
            }
          />
        </div>
      ))}
      <Section title="Nova data">
        <div className="df">
          <input
            aria-label="Nome da prova ou do prazo"
            placeholder="Prova ou prazo"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
          <input
            aria-label="Dia da prova ou do prazo"
            type="date"
            value={date}
            min={today}
            onChange={(event) => setDate(event.target.value)}
          />
        </div>
        <Button
          look="fill"
          small
          icon="plus"
          onClick={() => {
            if (!ready) return
            act.more((more) => ({ ...more, dates: [...more.dates, { id: newId('d'), name: name.trim(), date }] }))
            setName('')
            setDate('')
          }}
        >
          Adicionar
        </Button>
        {!ready && (name || date) ? <p className="fe">Falta {name.trim() ? 'o dia' : 'o nome'}.</p> : null}
      </Section>
      <Section title="Entregas do TCC">
        <p className="fe">O cronograma do projeto só traz o mês. Quando a faculdade marcar o dia, ponha aqui.</p>
        {CHAPTERS.map((chapter) =>
          chapter.milestone ? (
            <div key={chapter.n} className="df">
              <span className="df-n">
                {chapter.milestone.name}
                <small>até o fim de {monthName(chapter.until)}</small>
              </span>
              <input
                aria-label={chapter.milestone.name}
                type="date"
                value={milestones[chapter.milestone.id] ?? ''}
                onChange={(event) => {
                  const { value } = event.target
                  const id = chapter.milestone?.id ?? ''
                  act.more((more) => {
                    const next = { ...more.milestones }
                    if (isISO(value)) next[id] = value
                    else delete next[id]
                    return { ...more, milestones: next }
                  })
                }}
              />
            </div>
          ) : null,
        )}
      </Section>
    </>
  )
}

// ---------------------------------------------------------------- ajustes

function DayPicker({ label, value, onChange }: { label: string; value: number[]; onChange: (days: number[]) => void }) {
  return (
    <div className="dp">
      <span>{label}</span>
      <div className="cs seven">
        {DOW.map((name, index) => {
          const on = value.includes(index)
          return (
            <button
              key={name}
              type="button"
              aria-pressed={on}
              onClick={() => {
                const next = on ? value.filter((day) => day !== index) : [...value, index].sort()
                if (next.length) onChange(next)
              }}
            >
              {name}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function SettingsBody() {
  const { today, data, input, act, open, say } = useApp()
  const { settings, backup } = data.more
  const file = useRef<HTMLInputElement>(null)
  const save = async () => {
    const result = await shareFile(`estudos-copia-${today}.json`, backupText(data))
    if (result === 'cancelled') return
    act.more((more) => ({ ...more, backup: today }))
    say(result === 'shared' ? 'Cópia guardada.' : 'Cópia baixada.')
  }
  const load = async (picked: File) => {
    const next = readBackup(await picked.text())
    if (!next) {
      say('Esse arquivo não é uma cópia do Estudos.')
      return
    }
    const marks = Object.values(next.checks).filter(Boolean).length
    open({
      t: 'ask',
      title: 'Trazer esta cópia?',
      text: `Ela tem ${plural(marks, 'marca', 'marcas')}. O que está neste aparelho sai e entra o que está no arquivo. Dá para desfazer logo em seguida.`,
      yes: 'Trazer a cópia',
      run: () => act.replace(next, 'Cópia no lugar.'),
    })
  }
  return (
    <>
      <Section title="Plano">
        <label className="sl">
          <span>Começa em</span>
          <input
            type="date"
            value={settings.start}
            onChange={(event) => isISO(event.target.value) && act.setting({ start: event.target.value })}
          />
        </label>
        <DayPicker label="Dias de TCC" value={settings.tccDays} onChange={(tccDays) => act.setting({ tccDays })} />
        <DayPicker
          label="Dias de curso"
          value={settings.courseDays}
          onChange={(courseDays) => act.setting({ courseDays })}
        />
        <div className="st-p">
          <span>Sessão de TCC</span>
          <span className="stp">
            <IconButton
              name="minus"
              label="Menos 5 minutos"
              onClick={() => act.setting({ minutes: Math.max(10, settings.minutes - 5) })}
            />
            <b>{settings.minutes} min</b>
            <IconButton
              name="plus"
              label="Mais 5 minutos"
              onClick={() => act.setting({ minutes: Math.min(180, settings.minutes + 5) })}
            />
          </span>
        </div>
        <Switch
          on={settings.restHolidays}
          label="Folga nos feriados"
          hint="Nacionais, de São Paulo e carnaval"
          onChange={(restHolidays) => act.setting({ restHolidays })}
        />
        <Row
          title="Provas e entregas"
          sub={
            input.dates.length
              ? join(input.dates.map((item) => `${item.name}, ${dayMonth(item.date)}`))
              : 'Nenhuma data'
          }
          onClick={() => open({ t: 'dates' })}
        />
      </Section>
      <Section title="Durante a sessão">
        <Switch
          on={settings.sound}
          label="Som no fim"
          hint="Com o iPhone no silencioso ele não toca"
          onChange={(sound) => {
            act.setting({ sound })
            if (sound) {
              wakeSound()
              window.setTimeout(ring, 120)
            }
          }}
        />
        <Switch
          on={settings.awake}
          label="Tela sempre acesa"
          hint="Enquanto o relógio está andando"
          onChange={(awake) => act.setting({ awake })}
        />
        <Row
          title="Dynamic Island"
          sub={settings.island ? 'Ligada: o botão aparece na sessão' : 'O tempo contando na ilha do iPhone'}
          onClick={() => open({ t: 'island' })}
        />
      </Section>
      <Section title="Aparência">
        <div className="cs three">
          {(
            [
              ['auto', 'Automática'],
              ['claro', 'Clara'],
              ['escuro', 'Escura'],
            ] as [Theme, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={settings.theme === id}
              onClick={() => act.setting({ theme: id })}
            >
              {label}
            </button>
          ))}
        </div>
      </Section>
      <Section title="Cópia de segurança">
        <p className="fe">
          Tudo fica só neste aparelho.{' '}
          {backup ? `Última cópia: ${dayMonth(backup)}, ${whenLabel(today, backup)}.` : 'Ainda não tem cópia.'}
        </p>
        <div className="bts">
          <Button look="fill" icon="share" onClick={() => void save()}>
            Guardar cópia
          </Button>
          <Button onClick={() => file.current?.click()}>Trazer de volta</Button>
        </div>
        <input
          ref={file}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={(event) => {
            const picked = event.target.files?.[0]
            event.target.value = ''
            if (picked) void load(picked)
          }}
        />
        <div className="lk">
          <TextLink
            onClick={() =>
              open({
                t: 'ask',
                title: 'Apagar tudo?',
                text: 'Marcas, fichas, notas e ajustes deste aparelho. Guarde uma cópia antes se tiver dúvida.',
                yes: 'Apagar tudo',
                danger: true,
                run: act.reset,
              })
            }
          >
            Apagar tudo deste aparelho
          </TextLink>
        </div>
      </Section>
      <p className="fe vs">Estudos 2.0</p>
    </>
  )
}

function IslandBody() {
  const { data, act } = useApp()
  const { island, islandBack } = data.more.settings
  return (
    <>
      <p className="lead">
        Quem aparece na ilha é o timer do iPhone. O app liga ele pelo mesmo atalho do FOCO: se você já criou o{' '}
        <b>FOCO Descanso</b>, vá direto para o teste.
      </p>
      <ol className="ol">
        <li>
          <p>
            Abra o app Atalhos, toque no + e dê o nome <b>FOCO Descanso</b>, igualzinho.
          </p>
        </li>
        <li>
          <p>
            Busque <b>timer</b> e adicione a ação de iniciar um timer, do Relógio.
          </p>
        </li>
        <li>
          <p>
            Toque no número e escolha <b>Entrada do Atalho</b>. Na unidade, segundos.
          </p>
        </li>
      </ol>
      <div className="lk col">
        <a className="tl" href={islandUrl(10, false)}>
          Testar com 10 segundos
        </a>
        <a className="tl" href={islandUrl(10, true)}>
          Testar voltando sozinho para cá
        </a>
      </div>
      <Switch
        on={island}
        label="Botão da ilha na sessão"
        hint="Manda o tempo que falta para o timer"
        onChange={(on) => act.setting({ island: on })}
      />
      <Switch
        on={islandBack}
        label="Voltar sozinho para o Estudos"
        hint="Só ligue se o segundo teste funcionou"
        onChange={(on) => act.setting({ islandBack: on, ...(on ? { island: true } : {}) })}
      />
    </>
  )
}

// ---------------------------------------------------------------- busca

const plain = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()

/** Sem folha, o resultado é uma nota solta e leva para a aba dela. */
type Hit = { key: string; title: string; sub: string; sheet: Sheet | null; text: string; group: string }
const SMALL = new Set([
  'de',
  'da',
  'do',
  'das',
  'dos',
  'e',
  'a',
  'o',
  'as',
  'os',
  'em',
  'no',
  'na',
  'para',
  'por',
  'sobre',
])

const FIXED_HITS: Hit[] = [
  ...STEPS.map((step) => ({
    key: step.key,
    group: 'Leituras',
    title: step.title,
    sub: `${blockName(step)}${step.where ? `, ${step.where}` : ''}`,
    sheet: { t: 'step', key: step.key } as Sheet,
    text: plain(`${step.title} ${step.where ?? ''} ${blockName(step)} ${step.todo}`),
  })),
  ...SECTIONS.map((section) => ({
    key: `s${section.id}`,
    group: 'Seções do TCC',
    title: section.title,
    sub: /^\d/.test(section.id) ? `Seção ${section.id}` : 'Fechamento',
    sheet: { t: 'section', id: section.id } as Sheet,
    text: plain(`${section.id} ${section.title} ${section.short}`),
  })),
  ...SOURCES.map((source) => ({
    key: `f${source.id}`,
    group: 'Fontes',
    title: source.short,
    sub: source.ref,
    sheet: { t: 'source', id: source.id } as Sheet,
    text: plain(`${source.short} ${source.ref} ${source.hint ?? ''}`),
  })),
  ...MODULES.filter((mod) => !mod.same).flatMap((mod) => [
    {
      key: `m${mod.key}`,
      group: 'Módulos',
      title: mod.name,
      sub: moduleWhere(mod),
      sheet: { t: 'module', key: mod.key } as Sheet,
      text: plain(`${mod.name} ${moduleWhere(mod)}`),
    },
    ...mod.lessons.map((lesson) => ({
      key: lesson.id,
      group: 'Aulas',
      title: lesson.title,
      sub: `${mod.name}, ${moduleWhere(mod)}`,
      sheet: { t: 'module', key: mod.key } as Sheet,
      text: plain(`${lesson.title} ${mod.name}`),
    })),
    ...mod.materials
      .filter((name) => name.length > 12)
      .map((name, index) => ({
        key: `x${mod.key}.${index}`,
        group: 'Petições e modelos',
        title: name,
        sub: moduleWhere(mod),
        sheet: { t: 'module', key: mod.key } as Sheet,
        text: plain(`${name} ${mod.name} petição modelo`),
      })),
  ]),
]
const GROUPS = ['Suas anotações', 'Leituras', 'Seções do TCC', 'Fontes', 'Aulas', 'Módulos', 'Petições e modelos']

function SearchBody() {
  const { data, open, input, sub, setSub, setTab, closeAll } = useApp()
  const query = sub.busca ?? ''
  const own = useMemo<Hit[]>(() => {
    const hits: Hit[] = []
    for (const [id, text] of Object.entries(data.texts)) {
      const file = /^ficha\.(.+)\.(tese|args|onde|banca)$/.exec(id)
      const section = /^sec\.(.+)\.(tese|falta)$/.exec(id)
      const board = /^nota\.(r3|r5)\./.exec(id)
      if (file)
        hits.push({
          key: id,
          group: 'Suas anotações',
          title: text,
          sub: sourceById(file[1])?.short ?? 'Ficha',
          sheet: { t: 'source', id: file[1] },
          text: plain(text),
        })
      else if (section)
        hits.push({
          key: id,
          group: 'Suas anotações',
          title: text,
          sub: `Seção ${section[1]}`,
          sheet: { t: 'section', id: section[1] },
          text: plain(text),
        })
      else if (board)
        hits.push({
          key: id,
          group: 'Suas anotações',
          title: text,
          sub: board[1] === 'r3' ? 'Quadro das rubricas' : 'Quadro comparado',
          sheet: { t: 'board', id: board[1] === 'r3' ? 'rubricas' : 'comparado' },
          text: plain(text),
        })
    }
    for (const [id, quotes] of Object.entries(data.more.quotes))
      for (const quote of quotes)
        hits.push({
          key: quote.id,
          group: 'Suas anotações',
          title: `“${quote.text}”`,
          sub: `${sourceById(id)?.short ?? ''}${quote.page ? `, p. ${quote.page}` : ''}`,
          sheet: { t: 'source', id },
          text: plain(quote.text),
        })
    for (const note of data.more.notes)
      hits.push({
        key: note.id,
        group: 'Suas anotações',
        title: note.text,
        sub: `Nota de ${dayMonth(note.day)}`,
        sheet: null,
        text: plain(note.text),
      })
    return hits
  }, [data.texts, data.more.quotes, data.more.notes])
  const all = plain(query).split(/\s+/).filter(Boolean)
  const strong = all.filter((word) => !SMALL.has(word))
  const words = strong.length ? strong : all
  const show = (hit: Hit) => {
    if (hit.sheet) return open(hit.sheet)
    closeAll()
    setSub('fichas', 'notas')
    setTab('fichas')
  }
  const hits =
    words.length && plain(query).length > 1
      ? [...own, ...FIXED_HITS].filter((hit) => words.every((word) => hit.text.includes(word)))
      : []
  const seen = (hit: Hit) => Boolean(input.checks[hit.key])
  return (
    <>
      <div className="se">
        <Icon name="search" size={20} />
        <input
          type="search"
          autoFocus={!query}
          enterKeyHint="search"
          placeholder="ITBI, perdimento, Schoueri, petição de Perse"
          aria-label="Buscar em tudo"
          value={query}
          onChange={(event) => setSub('busca', event.target.value)}
        />
      </div>
      {GROUPS.map((group) => {
        const list = hits.filter((hit) => hit.group === group)
        if (!list.length) return null
        return (
          <Section
            key={group}
            title={group}
            right={list.length > 8 ? <span className="sc-r">{list.length}</span> : undefined}
          >
            <div className="ls">
              {list.slice(0, 8).map((hit) => (
                <Row
                  key={hit.key}
                  title={
                    seen(hit) ? (
                      <Mark p={1} tone={group === 'Aulas' ? 'curso' : 'tcc'}>
                        {hit.title}
                      </Mark>
                    ) : (
                      hit.title
                    )
                  }
                  sub={hit.sub}
                  onClick={() => show(hit)}
                />
              ))}
            </div>
          </Section>
        )
      })}
      {words.length && plain(query).length > 1 && !hits.length ? (
        <p className="lead">Nada com “{query}”. Tente uma palavra só.</p>
      ) : null}
      {!words.length ? (
        <p className="fe">
          Procura nas 443 aulas, nas leituras, nas fontes, nas petições do banco e no que você anotou.
        </p>
      ) : null}
    </>
  )
}
