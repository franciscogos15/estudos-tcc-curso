import { useState } from 'react'
import {
  HOLIDAYS,
  dayMonth,
  dayNumber,
  diffDays,
  dow,
  DOW,
  fullDay,
  minutesLabel,
  weekDates,
  whenLabel,
} from '../domain/dates'
import { courseUrl, moduleWhere, type QueueItem } from '../domain/course'
import { dayOff, isCourseDay, isTccDay, minutesOn, stepDate, streak, writingOn } from '../domain/engine'
import {
  METHOD,
  PREP,
  STEPS,
  blockById,
  chapterOf,
  draftId,
  sectionTag,
  sourceById,
  stepDone,
  stepPlace,
  stepRatio,
  type Step,
} from '../domain/tcc'
import { backupAge, liveMs, useApp } from '../store'
import { isIPhone, isInstalled, tap } from './device'
import { Button, Digits, Icon, IconButton, Mark, Section, TextLink, TickRow, join, plural, up, useNow } from './bits'

export function TopIcons() {
  const { open, setSub } = useApp()
  const search = () => {
    setSub('busca', '')
    open({ t: 'search' })
  }
  return (
    <span className="tp-i">
      <IconButton name="search" label="Buscar" onClick={search} />
      <IconButton name="gear" label="Ajustes" onClick={() => open({ t: 'settings' })} />
    </span>
  )
}

export function Hoje() {
  const { today, input, tcc, course } = useApp()
  const before = today < input.start
  const rest = dayOff(input, today)
  const exam = input.dates.find((item) => item.date === today)
  const resting = Boolean(rest) && !tcc.doneToday.length && !course.doneToday.length
  const studying = !before && !exam && !resting
  const closed =
    studying &&
    tcc.doneToday.length + course.doneToday.length > 0 &&
    !tcc.days.has(today) &&
    !course.days.has(today) &&
    (tcc.left > 0 || course.left > 0)
  return (
    <>
      <header className="tp">
        <p className="tp-d">
          {fullDay(today)}
          {closed ? (
            <>
              , <Mark p={1}>dia fechado</Mark>
            </>
          ) : null}
        </p>
        <TopIcons />
      </header>
      <InstallHint />
      <LiveBar />
      <div className="co">
        <div>
          {before ? (
            <Before />
          ) : exam ? (
            <ExamDay name={exam.name} />
          ) : rest && resting ? (
            <RestDay name={rest} />
          ) : (
            <TccToday />
          )}
        </div>
        <div>
          {studying ? <CourseToday /> : null}
          <Week />
          <Ahead />
          {before ? null : <BackupHint />}
        </div>
      </div>
    </>
  )
}

function InstallHint() {
  const { data, act } = useApp()
  const [installed] = useState(isInstalled)
  if (installed || data.hideInstallHint) return null
  return (
    <div className="nb">
      <p>
        {isIPhone()
          ? 'O Safari guarda as marcas separado do app. Se você já tem o ícone na Tela de Início, abra por lá. Se não tem, toque em Compartilhar e em Adicionar à Tela de Início.'
          : 'No iPhone, abra este endereço no Safari e use Compartilhar, Adicionar à Tela de Início.'}
      </p>
      <button type="button" className="tl" onClick={act.hint}>
        Entendi
      </button>
    </div>
  )
}

function LiveBar() {
  const { data, showSession } = useApp()
  const live = data.more.live
  const now = useNow(Boolean(live && live.since != null))
  if (!live) return null
  return (
    <button type="button" className="lb" onClick={() => showSession(true)}>
      <Icon name={live.since == null ? 'pause' : 'play'} size={18} />
      <span className="lb-t">{live.title}</span>
      <b>
        <Digits>{clock(liveMs(live, now))}</Digits>
      </b>
    </button>
  )
}

export function clock(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000))
  const h = Math.floor(total / 3600)
  if (h > 99) return `${h}:00`
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  return `${h ? `${h}:${String(m).padStart(2, '0')}` : m}:${String(s).padStart(2, '0')}`
}

// ---------------------------------------------------------------- antes do início

function Before() {
  const { today, input, data, tcc, course, act, open } = useApp()
  const n = diffDays(today, input.start)
  const done = PREP.filter((item) => data.checks[item.id]).length
  const first = tcc.next
  const lesson = course.next
  const lessonDay = [...course.days.keys()][0]
  return (
    <>
      <section className="hero">
        <h1 className="d big">
          {n === 1 ? 'Começa ' : 'Faltam '}
          <Mark p={1}>{n === 1 ? 'amanhã' : `${n} dias`}</Mark>
        </h1>
        <p className="lead">
          O plano começa {dow(input.start) > 4 ? 'no' : 'na'} {fullDay(input.start)}
          {input.start === '2027-01-09' ? ', na volta de Buenos Aires' : ''}. Até lá não tem trecho marcado.
        </p>
      </section>
      <Section
        title="Para deixar pronto"
        right={
          <span className="sc-r">
            {done} de {PREP.length}
          </span>
        }
      >
        <div className="ls">
          {PREP.map((item) => (
            <TickRow
              key={item.id}
              on={Boolean(data.checks[item.id])}
              label={item.label}
              hint={item.hint}
              onToggle={() => act.mark([item.id], !data.checks[item.id])}
            />
          ))}
        </div>
        <div className="lk">
          <TextLink onClick={() => open({ t: 'method' })}>Ver o método</TextLink>
          <TextLink href="https://www.zotero.org/download/">Baixar o Zotero</TextLink>
        </div>
      </Section>
      <Section title="O primeiro dia">
        {first ? (
          <button type="button" className="fy" onClick={() => open({ t: 'step', key: first.key })}>
            <span className="fy-s tcc" />
            <span>
              <b className="d">{first.title}</b>
              <span className="rw-s">
                {blockName(first)}, {first.where ?? 'primeiro trecho'}
              </span>
            </span>
          </button>
        ) : null}
        {lesson && lessonDay ? (
          <button type="button" className="fy" onClick={() => open({ t: 'module', key: lesson.mod.key })}>
            <span className="fy-s curso" />
            <span>
              <b className="d">{lesson.mod.name}</b>
              <span className="rw-s">
                {moduleWhere(lesson.mod)}, {plural(course.days.get(lessonDay)?.length ?? 0, 'aula', 'aulas')}{' '}
                {lessonDay === input.start
                  ? 'no mesmo dia'
                  : `${dow(lessonDay) > 4 ? 'no' : 'na'} ${fullDay(lessonDay)}`}
              </span>
            </span>
          </button>
        ) : null}
        <div className="lk">
          <TextLink
            onClick={() =>
              open({
                t: 'ask',
                title: 'Começar hoje?',
                text: 'O plano inteiro passa a contar de hoje. Dá para mudar a data de novo em Ajustes.',
                yes: 'Começar hoje',
                run: () => act.setting({ start: today }),
              })
            }
          >
            Quero começar hoje
          </TextLink>
        </div>
      </Section>
    </>
  )
}

// ---------------------------------------------------------------- dias sem plano

function ExamDay({ name }: { name: string }) {
  return (
    <section className="hero">
      <h1 className="d big">
        Hoje é <span className="ring-w">prova</span>
      </h1>
      <p className="lead">{name}. O plano para por um dia e a fila espera. Boa prova.</p>
    </section>
  )
}

function RestDay({ name }: { name: string }) {
  const { today, tcc, course, act, data } = useApp()
  const manual = data.more.off.includes(today)
  const next = tcc.next
  return (
    <section className="hero">
      <h1 className="d big">Folga hoje</h1>
      <p className="lead">
        {manual ? '' : `${name}. `}Nada marcado. {next ? `O TCC volta com “${next.title}”` : 'O TCC está em dia'}
        {course.next ? ` e o curso com ${course.next.mod.name}.` : '.'}
      </p>
      <div className="bts">
        <Button look="fill" onClick={() => (manual ? act.dayOff(today, false) : act.setting({ restHolidays: false }))}>
          {manual ? 'Vou estudar hoje' : 'Estudar nos feriados'}
        </Button>
      </div>
    </section>
  )
}

// ---------------------------------------------------------------- TCC de hoje

export function blockName(step: Step): string {
  return (blockById(step.block)?.head ?? '').replace(/\.$/, '')
}

export function minutesOf(step: Step, minutes: number): string {
  return step.kind === 'folga' ? '' : `uns ${minutes} minutos`
}

function TccToday() {
  const { today, input, tcc } = useApp()
  // Adiantar vale para um trecho: feito esse, o convite volta.
  const [ahead, setAhead] = useState<string | null>(null)
  const assigned = tcc.days.get(today) ?? []
  const showNext = tcc.next && tcc.next.key === ahead && !assigned.includes(tcc.next) ? [tcc.next] : []
  const pull = () => setAhead(tcc.next?.key ?? null)
  const steps = [...tcc.doneToday, ...assigned, ...showNext]

  if (tcc.left === 0 && !tcc.doneToday.length) return <WritingToday />
  if (!steps.length) {
    const next = tcc.next
    const day = [...tcc.days.keys()][0]
    return (
      <section className="hero">
        <p className="mt">TCC</p>
        <h1 className="d t2">Sem leitura hoje</h1>
        <p className="lead">
          {next && day ? `${up(whenLabel(today, day))}: ${next.title}.` : 'A fila de leitura está vazia.'}
        </p>
        {next ? (
          <div className="lk">
            <TextLink onClick={pull}>Adiantar esse trecho</TextLink>
          </div>
        ) : null}
      </section>
    )
  }
  const after = [...tcc.days.keys()].find((day) => day > today)
  const nextStep = after ? tcc.days.get(after)?.[0] : null
  return (
    <>
      {steps.map((step, index) => (
        <StepCard key={step.key} step={step} done={stepDone(input.checks, step)} hero={index === steps.length - 1} />
      ))}
      {!assigned.length && !showNext.length ? (
        <div className="nx">
          {nextStep && after ? (
            <p>
              {up(whenLabel(today, after))}: {nextStep.title}.
            </p>
          ) : null}
          {tcc.next ? <TextLink onClick={pull}>Adiantar</TextLink> : <p>Leituras fechadas. Agora é escrever.</p>}
        </div>
      ) : null}
    </>
  )
}

function StepCard({ step, done, hero }: { step: Step; done: boolean; hero: boolean }) {
  const { input, data, act, open, today, setTab, setSub } = useApp()
  const minutes = data.more.settings.minutes
  const ratio = stepRatio(input.checks, step)
  const multi = step.ticks.length > 1
  const source = step.source ? sourceById(step.source) : undefined
  const feeds = step.feeds.map(sectionTag)
  const holiday = HOLIDAYS[today]
  const openWork = () => {
    if (step.section) open({ t: 'section', id: step.section })
    else if (step.kind === 'quadro') open({ t: 'board', id: step.block === 'r5' ? 'comparado' : 'rubricas' })
    else if (step.kind === 'roteiro') {
      setSub('tcc', 'roteiro')
      setTab('tcc')
    } else if (step.source) open({ t: 'source', id: step.source })
  }
  const workLabel =
    step.kind === 'quadro'
      ? 'Abrir o quadro'
      : step.section
        ? 'Abrir a seção'
        : step.kind === 'roteiro'
          ? 'Abrir o roteiro'
          : 'Abrir a ficha'
  const finish = () => {
    tap()
    act.finishStep(step, true)
  }
  return (
    <section className="hero">
      <p className="mt">
        {blockName(step)}, {step.kind === 'folga' ? stepPlace(step) : `trecho ${stepPlace(step)}`}
        {step.optional ? ', opcional' : ''}
      </p>
      <h1 className={hero ? 'd t1' : 'd t2'}>
        <Mark p={ratio}>{step.title}</Mark>
      </h1>
      {done ? (
        <div className="dn">
          <p>{step.kind === 'folga' ? 'Dia fechado.' : 'Feito hoje.'}</p>
          {step.source ? <TextLink onClick={openWork}>Abrir a ficha</TextLink> : null}
          <TextLink onClick={() => act.finishStep(step, false)}>Desfazer</TextLink>
        </div>
      ) : (
        <>
          <p className="wh">
            {up([step.where, minutesOf(step, minutes)].filter(Boolean).join(', '))}
            {step.where || step.kind !== 'folga' ? '.' : ''}
          </p>
          <p className="lead">{step.todo}</p>
          {feeds.length ? (
            <p className="fe">
              Alimenta {feeds.length === 1 ? 'a seção' : 'as seções'} {join(feeds)}
            </p>
          ) : null}
          {step.kind === 'folga' ? <EmptyFiles /> : null}
          {multi ? (
            <div className="ls tight">
              {step.ticks.map((tick) => (
                <TickRow
                  key={tick.id}
                  on={Boolean(input.checks[tick.id])}
                  label={tick.label}
                  onToggle={() => act.tick(tick, !input.checks[tick.id])}
                />
              ))}
            </div>
          ) : null}
          <div className="bts">
            {step.kind === 'folga' ? null : (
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
            )}
            {multi ? null : (
              <Button look={step.kind === 'folga' ? 'fill' : 'line'} icon="check" onClick={finish}>
                {step.kind === 'ler' ? 'Já li' : step.kind === 'folga' ? 'Fechar o dia' : 'Já fiz'}
              </Button>
            )}
          </div>
          <div className="lk">
            {step.links?.map((link) => (
              <TextLink key={link.href} href={link.href}>
                {link.label}
              </TextLink>
            ))}
            {source || step.kind !== 'folga' ? <TextLink onClick={openWork}>{workLabel}</TextLink> : null}
            {step.optional || step.kind === 'folga' ? (
              <TextLink onClick={() => act.skip(step.key, true)}>Pular</TextLink>
            ) : null}
            <TextLink onClick={() => act.dayOff(today, true)}>{holiday ? `Folgar no feriado` : 'Folgar hoje'}</TextLink>
          </div>
        </>
      )}
    </section>
  )
}

/** Nos dias de recuperação: as fichas das leituras feitas que ainda não têm tese. */
function EmptyFiles() {
  const { input, data, open } = useApp()
  const ids = [
    ...new Set(
      STEPS.filter((step) => step.source && stepDone(input.checks, step)).map((step) => step.source as string),
    ),
  ]
  const empty = ids.filter((id) => !data.texts[`ficha.${id}.tese`]?.trim())
  if (!empty.length) return null
  return (
    <div className="lk col">
      <p className="fe">Fichas ainda sem a tese:</p>
      {empty.slice(0, 5).map((id) => (
        <TextLink key={id} onClick={() => open({ t: 'source', id })}>
          {sourceById(id)?.short}
        </TextLink>
      ))}
    </div>
  )
}

// ---------------------------------------------------------------- escrita

function WritingToday() {
  const { today, input, writing, data, act, open } = useApp()
  const minutes = data.more.settings.minutes
  const task = writingOn(input, writing, today, today) ?? (writing.starts <= today ? null : writing.current)
  if (!writing.current)
    return (
      <section className="hero">
        <p className="mt">TCC</p>
        <h1 className="d t1">
          <Mark p={1}>Todas as seções têm rascunho</Mark>
        </h1>
        <p className="lead">Agora é revisar com o orientador e depositar.</p>
      </section>
    )
  if (!task)
    return (
      <section className="hero">
        <p className="mt">TCC</p>
        <h1 className="d t2">Sem escrita hoje</h1>
        <p className="lead">Próxima: {writing.current.section.title}.</p>
      </section>
    )
  const section = task.section
  const chapter = chapterOf(section.id)
  const late = task.target < today
  return (
    <section className="hero">
      <p className="mt">
        Escrita, {chapter && /^\d$/.test(chapter.n) ? `capítulo ${chapter.n}` : 'fechamento'}, {writing.done} de{' '}
        {writing.tasks.length} seções
      </p>
      <h1 className="d t1">
        {/^\d\.\d/.test(section.id) ? `${section.id} ` : ''}
        {section.short}
      </h1>
      <p className="lead">{section.title}.</p>
      <p className={late ? 'fe red' : 'fe'}>
        {late ? `A meta era ${dayMonth(task.target)}` : `Meta: fechar o rascunho até ${dayMonth(task.target)}`}
      </p>
      <div className="bts">
        <Button
          look="fill"
          icon="play"
          onClick={() =>
            act.start({
              kind: 'escrita',
              key: section.id,
              title: `${/^\d\.\d/.test(section.id) ? `${section.id} ` : ''}${section.short}`,
              sub: 'Escrita do TCC',
              goal: minutes,
            })
          }
        >
          Escrever {minutes} min
        </Button>
        <Button icon="check" onClick={() => act.mark([draftId(section.id)], true, 'Rascunho pronto. Próxima seção.')}>
          Rascunho pronto
        </Button>
      </div>
      <div className="lk">
        <TextLink onClick={() => open({ t: 'section', id: section.id })}>Abrir a seção</TextLink>
        <TextLink onClick={() => act.dayOff(today, true)}>Folgar hoje</TextLink>
      </div>
    </section>
  )
}

// ---------------------------------------------------------------- curso de hoje

function CourseToday() {
  const { today, input, course, lesson, act, open } = useApp()
  // Quantas aulas ele quer fechar hoje além da cota.
  const [target, setTarget] = useState(0)
  const extra = Math.max(0, target - course.doneToday.length)
  const pull = () => setTarget(course.doneToday.length + 1)
  const assigned = course.days.get(today) ?? []
  const pending = course.queue.filter((item) => !input.checks[item.lesson.id])
  const more = extra ? pending.filter((item) => !assigned.includes(item)).slice(0, extra) : []
  const today_ = new Set([...course.doneToday, ...assigned, ...more])
  const items = course.queue.filter((item) => today_.has(item))
  const open_ = items.filter((item) => !input.checks[item.lesson.id])

  if (!course.queue.length || (!pending.length && !items.length))
    return (
      <section className="hero line">
        <p className="mt">Curso</p>
        <h1 className="d t2">
          <Mark p={1} tone="curso">
            Todas as 443 aulas vistas
          </Mark>
        </h1>
      </section>
    )
  if (!items.length) {
    const day = [...course.days.keys()][0]
    const first = day ? course.days.get(day)?.[0] : null
    return (
      <section className="hero line">
        <p className="mt">Curso</p>
        <h1 className="d t2">Sem aula hoje</h1>
        {first && day ? (
          <p className="lead">
            {up(whenLabel(today, day))}: {first.mod.name}, {plural(course.days.get(day)?.length ?? 0, 'aula', 'aulas')}.
          </p>
        ) : null}
        <div className="lk">
          <TextLink onClick={pull}>Adiantar uma aula</TextLink>
        </div>
      </section>
    )
  }
  const groups: { key: string; items: QueueItem[] }[] = []
  for (const item of items) {
    const last = groups[groups.length - 1]
    if (last?.key === item.mod.key) last.items.push(item)
    else groups.push({ key: item.mod.key, items: [item] })
  }
  const focus = open_[0] ?? items[items.length - 1]
  const left = open_.length * lesson.minutes
  return (
    <section className="hero line">
      {groups.map((group, index) => {
        const mod = group.items[0].mod
        return (
          <div key={group.key} className="gp">
            <p className="mt">{moduleWhere(mod)}</p>
            <h2 className={index === 0 ? 'd t2' : 'd t3'}>
              <button type="button" onClick={() => open({ t: 'module', key: mod.key })}>
                {mod.name}
              </button>
            </h2>
            <div className="ls">
              {group.items.map((item) => (
                <TickRow
                  key={item.lesson.id}
                  tone="curso"
                  on={Boolean(input.checks[item.lesson.id])}
                  label={item.lesson.title}
                  onToggle={() => act.mark([item.lesson.id], !input.checks[item.lesson.id])}
                />
              ))}
            </div>
          </div>
        )
      })}
      {open_.length ? (
        <>
          <div className="bts">
            <Button look="fill" icon="play" href={courseUrl(focus.mod.course)}>
              Assistir
            </Button>
            <Button
              onClick={() =>
                act.start({
                  kind: 'curso',
                  key: focus.mod.key,
                  title: focus.mod.name,
                  sub: moduleWhere(focus.mod),
                  goal: Math.max(10, Math.round(left / 5) * 5),
                })
              }
            >
              Cronometrar
            </Button>
          </div>
          <p className="fe">
            {plural(open_.length, 'aula', 'aulas')}, cerca de {minutesLabel(left, 5)}
            {lesson.measured ? ', pela sua média' : ''}
          </p>
        </>
      ) : (
        <div className="nx">
          <p>Aulas de hoje vistas.</p>
          {pending.length ? <TextLink onClick={pull}>Adiantar mais uma</TextLink> : null}
        </div>
      )}
    </section>
  )
}

// ---------------------------------------------------------------- semana

/** Os dois traços de um dia: amarelo é TCC, azul é curso. */
export function DayStrokes({ iso }: { iso: string }) {
  const { today, input, tcc, writing, course, data } = useApp()
  const read = STEPS.some((step) => stepDone(input.checks, step) && stepDate(input.when, step) === iso)
  const wrote = data.more.sessions.some((item) => item.day === iso && item.kind === 'escrita')
  const tccDone = read || wrote
  const tccPlanned =
    iso >= today &&
    !dayOff(input, iso) &&
    (tcc.days.has(iso) || (tcc.left === 0 || iso > tcc.end ? Boolean(writingOn(input, writing, iso, today)) : false))
  const seen = course.queue.filter((item) => input.when[item.lesson.id] === iso && input.checks[item.lesson.id]).length
  const planned = iso >= today ? (course.days.get(iso)?.length ?? 0) : 0
  const ratio = seen
    ? Math.min(1, seen / Math.max(1, iso === today ? seen + planned : Math.min(input.pace, seen + planned)))
    : 0
  const past = iso < today
  const missedTcc = past && !tccDone && isTccDay(input, iso)
  const missedCourse = past && !seen && isCourseDay(input, iso)
  return (
    <span className="st" aria-hidden="true">
      <i className={`tcc${tccDone ? ' full' : tccPlanned ? ' plan' : missedTcc ? ' miss' : ''}`} />
      <i className={`curso${seen ? ' plan' : planned ? ' plan' : missedCourse ? ' miss' : ''}`}>
        {seen ? <b style={{ width: `${(past ? Math.min(1, seen / input.pace) : ratio) * 100}%` }} /> : null}
      </i>
    </span>
  )
}

function Week() {
  const { today, input, data, setDay, setTab } = useApp()
  const week = weekDates(today)
  const sessions = data.more.sessions
  const minutes = week.reduce((sum, day) => sum + minutesOn(sessions, day), 0)
  const inWeek = new Set(week)
  const lessons = Object.entries(input.when).filter(
    ([id, day]) => id.startsWith('c.') && inWeek.has(day) && input.checks[id],
  ).length
  const steps = STEPS.filter(
    (step) => step.kind !== 'folga' && stepDone(input.checks, step) && inWeek.has(stepDate(input.when, step)),
  ).length
  const row = streak(input, sessions, today)
  const facts = [
    steps ? plural(steps, 'trecho', 'trechos') : '',
    lessons ? plural(lessons, 'aula', 'aulas') : '',
    minutes ? `${minutesLabel(minutes)} no relógio` : '',
  ].filter(Boolean)
  const goto = (day: string) => {
    setDay(day)
    setTab('agenda')
  }
  return (
    <Section title="Esta semana" right={row > 1 ? <span className="sc-r">{row} dias seguidos</span> : undefined}>
      <div className="wk">
        {week.map((day) => (
          <button
            key={day}
            type="button"
            className={day === today ? 'wd now' : day < today ? 'wd past' : 'wd'}
            aria-label={fullDay(day)}
            onClick={() => goto(day)}
          >
            <span>{DOW[dow(day)]}</span>
            <b className={input.dates.some((item) => item.date === day) ? 'd ring' : 'd'}>{dayNumber(day)}</b>
            <DayStrokes iso={day} />
          </button>
        ))}
      </div>
      <p className="fe">
        {facts.length ? `${up(join(facts))}.` : 'Amarelo é TCC, azul é curso. O traço enche quando você faz.'}
      </p>
    </Section>
  )
}

// ---------------------------------------------------------------- pela frente

function Ahead() {
  const { today, input, open, tcc, setTab } = useApp()
  const dates = input.dates
    .filter((item) => item.date > today && diffDays(today, item.date) <= 120)
    .sort((a, b) => (a.date < b.date ? -1 : 1))
  const optional = STEPS.filter(
    (step) => step.optional && !stepDone(input.checks, step) && !input.skip[step.key],
  ).length
  const late = tcc.late > 0
  if (!dates.length && !late) return null
  return (
    <Section title="Pela frente">
      {late ? (
        <button type="button" className="al" onClick={() => setTab('tcc')}>
          <b className="d">O TCC fecha {plural(tcc.late, 'dia', 'dias')} depois do plano</b>
          <span>
            {optional
              ? `Pular ${plural(optional, 'opcional', 'opcionais')} devolve ${plural(Math.min(optional, tcc.late), 'dia', 'dias')}.`
              : 'Adiantar um trecho no fim de semana resolve.'}
          </span>
        </button>
      ) : null}
      {dates.slice(0, 3).map((item) => (
        <button key={item.id} type="button" className="dt" onClick={() => open({ t: 'dates' })}>
          <b className="d ring">{dayNumber(item.date)}</b>
          <span>
            <b>{item.name}</b>
            <span className="rw-s">
              {dayMonth(item.date)}, {whenLabel(today, item.date)}
            </span>
          </span>
        </button>
      ))}
    </Section>
  )
}

function BackupHint() {
  const { data, today, open } = useApp()
  const age = backupAge(data, today)
  const marks = Object.keys(data.more.when).length
  if (marks < 8 || (age != null && age < 21)) return null
  return (
    <div className="nb">
      <p>{age == null ? 'Seu progresso só existe neste aparelho.' : `A última cópia tem ${age} dias.`}</p>
      <button type="button" className="tl" onClick={() => open({ t: 'settings' })}>
        Guardar uma cópia
      </button>
    </div>
  )
}

export function MethodBody() {
  const { data, act } = useApp()
  return (
    <>
      <ol className="ol">
        {METHOD.map((item) => (
          <li key={item.title}>
            <b className="d">{item.title}</b>
            <p>{item.text}</p>
          </li>
        ))}
      </ol>
      <div className="ls">
        <TickRow
          on={Boolean(data.checks['tcc.metodo'])}
          label="Li o método"
          onToggle={() => act.mark(['tcc.metodo'], !data.checks['tcc.metodo'])}
        />
      </div>
    </>
  )
}
