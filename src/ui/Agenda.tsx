import { useEffect, useRef, useState } from 'react'
import {
  DOW,
  HOLIDAYS,
  addMonths,
  dayMonth,
  dayNumber,
  fullDay,
  minutesLabel,
  monthGrid,
  monthName,
  monthStart,
  whenLabel,
} from '../domain/dates'
import { type QueueItem } from '../domain/course'
import { dayOff, isCourseDay, isTccDay, stepDate, writingOn } from '../domain/engine'
import { CHAPTERS, STEPS, stepDone } from '../domain/tcc'
import { useApp } from '../store'
import { DayStrokes, TopIcons, blockName } from './Hoje'
import { IconButton, Mark, Row, Section, Switch, TextLink, plural, up } from './bits'

export function Agenda() {
  const { today, day, setDay, input } = useApp()
  const [month, setMonth] = useState(() => monthStart(day))
  const touch = useRef<{ x: number; y: number } | null>(null)
  useEffect(() => setMonth(monthStart(day)), [day])
  const grid = monthGrid(month)
  const move = (n: number) => setMonth((current) => addMonths(current, n))
  return (
    <>
      <header className="tp big">
        <h1 className="d">{monthName(month)}</h1>
        <TopIcons />
      </header>
      <div className="ag-n">
        <IconButton name="left" label="Mês anterior" onClick={() => move(-1)} />
        {month === monthStart(today) && day === today ? (
          <span className="mt">{month.slice(0, 4)}</span>
        ) : (
          <TextLink
            onClick={() => {
              setDay(today)
              setMonth(monthStart(today))
            }}
          >
            {month.slice(0, 4)}, ir para hoje
          </TextLink>
        )}
        <IconButton name="right" label="Mês seguinte" onClick={() => move(1)} />
      </div>
      <div
        className="mg"
        onTouchStart={(event) => {
          touch.current = { x: event.touches[0].clientX, y: event.touches[0].clientY }
        }}
        onTouchEnd={(event) => {
          if (!touch.current) return
          const dx = event.changedTouches[0].clientX - touch.current.x
          const dy = event.changedTouches[0].clientY - touch.current.y
          touch.current = null
          if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy)) move(dx < 0 ? 1 : -1)
        }}
      >
        {DOW.map((name) => (
          <span key={name} className="mg-h">
            {name}
          </span>
        ))}
        {grid.map((iso) => {
          const out = monthStart(iso) !== month
          const exam = input.dates.some((item) => item.date === iso)
          const off = !exam && dayOff(input, iso)
          return (
            <button
              key={iso}
              type="button"
              className={`md${out ? ' out' : ''}${iso === today ? ' now' : ''}${iso === day ? ' on' : ''}${off ? ' rest' : ''}`}
              aria-label={fullDay(iso)}
              aria-pressed={iso === day}
              onClick={() => setDay(iso)}
            >
              <b className={exam ? 'd ring' : 'd'}>{dayNumber(iso)}</b>
              {out ? null : <DayStrokes iso={iso} />}
            </button>
          )
        })}
      </div>
      <DayDetail iso={day} />
      <DatesList />
    </>
  )
}

function groupLessons(items: QueueItem[]): { name: string; titles: string[] }[] {
  const groups: { name: string; titles: string[] }[] = []
  for (const item of items) {
    const last = groups[groups.length - 1]
    if (last?.name === item.mod.name) last.titles.push(item.lesson.title)
    else groups.push({ name: item.mod.name, titles: [item.lesson.title] })
  }
  return groups
}

function DayDetail({ iso }: { iso: string }) {
  const { today, input, tcc, writing, course, data, act, open } = useApp()
  const past = iso < today
  const exam = input.dates.find((item) => item.date === iso)
  const holiday = HOLIDAYS[iso]
  const off = input.off.includes(iso)
  const steps = STEPS.filter((step) => stepDone(input.checks, step) && stepDate(input.when, step) === iso)
  const planned = past ? [] : (tcc.days.get(iso) ?? [])
  const write = !past && !planned.length && !steps.length ? writingOn(input, writing, iso, today) : null
  const seen = course.queue.filter((item) => input.checks[item.lesson.id] && input.when[item.lesson.id] === iso)
  const lessons = past ? [] : (course.days.get(iso) ?? [])
  const sessions = data.more.sessions.filter((item) => item.day === iso)
  const minutes = sessions.reduce((sum, item) => sum + item.min, 0)
  const nothing = !steps.length && !planned.length && !write && !seen.length && !lessons.length && !sessions.length
  const missed = past && nothing && (isTccDay(input, iso) || isCourseDay(input, iso))
  return (
    <Section title={up(fullDay(iso))} right={<span className="sc-r">{whenLabel(today, iso)}</span>}>
      {exam ? <p className="lead red">{exam.name}. O plano para neste dia.</p> : null}
      {holiday ? <p className="fe">{holiday}.</p> : null}
      {steps.map((step) => (
        <Row
          key={step.key}
          title={<Mark p={1}>{step.title}</Mark>}
          sub={blockName(step)}
          onClick={() => open({ t: 'step', key: step.key })}
        />
      ))}
      {planned.map((step) => (
        <Row
          key={step.key}
          title={step.title}
          sub={`${blockName(step)}${step.where ? `, ${step.where}` : ''}${step.optional ? ', opcional' : ''}`}
          onClick={() => open({ t: 'step', key: step.key })}
        />
      ))}
      {write ? (
        <Row
          title={`Escrever ${/^\d\.\d/.test(write.section.id) ? `a ${write.section.id}` : write.section.short.toLowerCase()}`}
          sub={write.section.short}
          onClick={() => open({ t: 'section', id: write.section.id })}
        />
      ) : null}
      {groupLessons(seen).map((group) => (
        <div key={group.name} className="dl">
          <b>{group.name}</b>
          <p>
            <Mark p={1} tone="curso">
              {group.titles.join(', ')}
            </Mark>
          </p>
        </div>
      ))}
      {groupLessons(lessons).map((group) => (
        <div key={group.name} className="dl">
          <b>{group.name}</b>
          <p>{group.titles.join(', ')}</p>
        </div>
      ))}
      {minutes ? (
        <p className="fe">
          {minutesLabel(minutes)} no relógio, em {plural(sessions.length, 'sessão', 'sessões')}.
        </p>
      ) : null}
      {nothing ? (
        <p className="lead">
          {off
            ? 'Dia de folga.'
            : iso < input.start
              ? 'O plano ainda não começou.'
              : missed
                ? 'Nada marcado aqui. O que era deste dia foi para a frente.'
                : exam
                  ? 'Boa prova.'
                  : 'Nada marcado.'}
        </p>
      ) : null}
      {!past && !exam && iso >= input.start ? (
        <Switch
          on={off}
          label="Folga neste dia"
          hint="O que estava marcado vai para a frente"
          onChange={(on) => act.dayOff(iso, on)}
        />
      ) : null}
    </Section>
  )
}

export function DatesList() {
  const { today, input, data, tcc, course, open } = useApp()
  const dates = [...input.dates].sort((a, b) => (a.date < b.date ? -1 : 1))
  return (
    <Section title="Datas" right={<TextLink onClick={() => open({ t: 'dates' })}>Editar</TextLink>}>
      {dates.map((item) => (
        <div key={item.id} className="dt">
          <b className="d ring">{dayNumber(item.date)}</b>
          <span>
            <b>{item.name}</b>
            <span className="rw-s">
              {dayMonth(item.date)}, {whenLabel(today, item.date)}
            </span>
          </span>
        </div>
      ))}
      <dl className="kv">
        <div>
          <dt>Leituras do TCC</dt>
          <dd>{tcc.finish ? `até ${dayMonth(tcc.finish)}` : 'fechadas'}</dd>
        </div>
        <div>
          <dt>Curso</dt>
          <dd>{course.finish ? `até ${dayMonth(course.finish)}` : 'fechado'}</dd>
        </div>
        {CHAPTERS.map((chapter) =>
          chapter.milestone ? (
            <div key={chapter.n}>
              <dt>{chapter.milestone.name}</dt>
              <dd>
                {data.more.milestones[chapter.milestone.id]
                  ? dayMonth(data.more.milestones[chapter.milestone.id])
                  : `até o fim de ${monthName(chapter.until)}`}
              </dd>
            </div>
          ) : null,
        )}
      </dl>
    </Section>
  )
}
