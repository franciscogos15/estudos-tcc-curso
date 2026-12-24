import { useMemo } from 'react'
import { dayMonth, minutesLabel, shortDay } from '../domain/dates'
import {
  COURSES,
  COURSE_HOME,
  countDone,
  courseById,
  courseUrl,
  lessonsOfCourse,
  moduleRatio,
  modulesOf,
  moduleWhere,
} from '../domain/course'
import { PACES, courseProgress, finishByPace } from '../domain/engine'
import { lateLabel, useApp } from '../store'
import { TopIcons } from './Hoje'
import { Button, Mark, Phrase, Row, Section, TextLink, TickRow, plural } from './bits'

export function Curso() {
  const { today, input, course, lesson, act, open } = useApp()
  const { checks } = input
  const count = courseProgress(checks, input.order)
  const finish = useMemo(() => finishByPace(input, today), [input, today])
  const mod = course.next?.mod
  const materials = COURSES.filter((item) => lessonsOfCourse(item.id).length === 0)
  return (
    <>
      <header className="tp big">
        <h1 className="d">Curso</h1>
        <TopIcons />
      </header>
      <p className="lead">
        {count.done} de {count.total} aulas.{' '}
        {course.finish ? (
          <>
            Fecha em {dayMonth(course.finish)},{' '}
            <span className={course.late > 0 ? 'red' : undefined}>{lateLabel(course.late)}</span>.
          </>
        ) : (
          'Todas vistas.'
        )}
      </p>

      {mod ? (
        <Section title="Agora">
          <p className="mt">{moduleWhere(mod)}</p>
          <h3 className="d t2">{mod.name}</h3>
          <div className="ls">
            {mod.lessons.map((item) => (
              <TickRow
                key={item.id}
                tone="curso"
                on={Boolean(checks[item.id])}
                label={item.title}
                onToggle={() => act.mark([item.id], !checks[item.id])}
              />
            ))}
          </div>
          <div className="bts">
            <Button look="fill" icon="play" href={courseUrl(mod.course)}>
              Assistir
            </Button>
            <Button onClick={() => open({ t: 'module', key: mod.key })}>Material</Button>
          </div>
        </Section>
      ) : null}

      <Section title="Ritmo">
        <div className="pc" role="radiogroup" aria-label="Aulas por dia">
          {PACES.map((pace) => (
            <button
              key={pace}
              type="button"
              role="radio"
              aria-checked={input.pace === pace}
              onClick={() => act.setting({ pace })}
            >
              <b className="d">{pace}</b>
              <span>{finish[pace] ? shortDay(finish[pace] as string) : 'fim'}</span>
            </button>
          ))}
        </div>
        <p className="fe">
          Aulas por dia de curso e quando acaba. {input.pace} aulas dão cerca de{' '}
          {minutesLabel(input.pace * lesson.minutes, 5)}
          {lesson.measured ? ', pela sua média.' : '. A plataforma não mostra a duração, então é estimativa.'}
        </p>
      </Section>

      <Section title="Todos os cursos">
        <div className="tx">
          {input.order
            .filter((id) => lessonsOfCourse(id).length > 0)
            .map((id) => {
              const item = courseById(id)
              const lessons = lessonsOfCourse(id)
              const mods = modulesOf(id).filter((entry) => entry.lessons.length > 0)
              return (
                <p key={id}>
                  <Phrase className="hw" onOpen={() => open({ t: 'course', id })}>
                    <b>{item?.name}.</b>
                  </Phrase>{' '}
                  {mods.map((entry, index) => (
                    <span key={entry.key}>
                      <Phrase
                        className={`ph${entry.key === mod?.key ? ' now' : ''}`}
                        onOpen={() => open({ t: 'module', key: entry.key })}
                      >
                        <Mark p={moduleRatio(checks, entry)} tone="curso">
                          {entry.short}
                          {index === mods.length - 1 ? '.' : ','}
                        </Mark>
                      </Phrase>{' '}
                    </span>
                  ))}
                  <small>
                    {countDone(checks, lessons)} de {lessons.length}
                  </small>
                </p>
              )
            })}
        </div>
        <p className="fe">
          Quando a mesma aula aparece em dois cursos, marcar uma marca a outra: são 514 vídeos na plataforma, mas só 443
          diferentes. Toque no nome do curso para mudar a ordem.
        </p>
      </Section>

      <Section title="Para consultar">
        <div className="ls">
          {materials.map((item) => (
            <Row
              key={item.id}
              title={item.name}
              sub={plural(
                modulesOf(item.id).reduce((sum, entry) => sum + entry.materials.length, 0),
                'arquivo',
                'arquivos',
              )}
              onClick={() => open({ t: 'course', id: item.id })}
            />
          ))}
        </div>
        <div className="lk">
          <TextLink href={COURSE_HOME}>Abrir a plataforma</TextLink>
        </div>
      </Section>
    </>
  )
}
