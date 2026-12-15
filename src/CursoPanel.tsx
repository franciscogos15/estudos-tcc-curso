import { dowLabel, formatBR, formatLong, weekDates } from './domain/dates'
import {
  AZ_MODULES,
  COURSES,
  CURSO_HOME,
  EBOOK_CHECK,
  EXTRA_CHECKS,
  REFORMA_BLOCK_CHECKS,
  SCHEDULE_AFTER_AZ,
  courseCheckId,
  hoursLabel,
  lessonLine,
  moduleCheckId,
  productUrl,
  videosLabel,
} from './domain/plan'
import {
  aulasPhrase,
  courseTallies,
  cursoCalendar,
  cursoOutlook,
  cursoSlice,
  examOn,
  getCursoToday,
  tripContains,
} from './domain/schedule'
import { CheckRow } from './pieces'
import { useStore } from './store'

function WeekList() {
  const { dia, setDia, progress } = useStore()
  return (
    <section id="semana" className="block">
      <h2>Semana</h2>
      <div className="week-list">
        {weekDates(dia).map((date) => {
          const card = getCursoToday(date, progress.pace)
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

function Ritmo() {
  const { progress, setPace } = useStore()
  const outlook = cursoOutlook(progress.pace)
  return (
    <section id="ritmo" className="block">
      <h2>Ritmo</h2>
      <article className="card">
        <p>
          O plano cobre todas as aulas de todos os cursos, {progress.pace} por dia útil, a partir de 21/12, inclusive
          na viagem. A conta usa cerca de 26 minutos por aula. A plataforma não mostra a duração: é estimativa.
        </p>
        <div className="pace" role="group" aria-label="Aulas por dia útil">
          {([2, 3, 4] as const).map((pace) => (
            <button key={pace} type="button" aria-pressed={progress.pace === pace} onClick={() => setPace(pace)}>
              {pace} aulas
              <span>{pace === 2 ? 'cerca de 1 h' : pace === 3 ? 'cerca de 1h20' : 'cerca de 1h45'}</span>
            </button>
          ))}
        </div>
        <p>
          Neste ritmo são {outlook.total} itens em {outlook.days} dias úteis. O calendário fecha em{' '}
          {formatLong(outlook.finishDate)}.
        </p>
        <p className="hint">Mudar o ritmo recalcula os dias seguintes. O que você marcou em cada data continua marcado.</p>
      </article>
    </section>
  )
}

function DataTjsp() {
  return (
    <section id="tjsp" className="block">
      <p className="tjsp-date">TJSP · 14/03/2027</p>
    </section>
  )
}

function Calendario() {
  const { progress, dia, setDia, show } = useStore()
  const outlook = cursoOutlook(progress.pace)
  const days = cursoCalendar(progress.pace).filter((day) => show(Boolean(progress.checks[`curso.day.${day.date}`])))
  return (
    <section id="calendario" className="block">
      <h2>Calendário completo</h2>
      <p className="hint">
        {outlook.total} itens, de {formatBR(outlook.startDate)} a {formatBR(outlook.finishDate)}. Fins de semana ficam
        de fora.
      </p>
      {days.length === 0 ? <p className="empty">Nenhum dia com este filtro.</p> : null}
      {days.map((day) => (
        <article key={day.date} className={day.date === dia ? 'card focus' : 'card cal-day'}>
          <button type="button" className="cal-jump" onClick={() => setDia(day.date)}>
            <span className="when">
              {dowLabel(day.date)} {formatBR(day.date)}
            </span>
            {tripContains(day.date) ? <span className="pill">Viagem</span> : null}
            {day.date === '2027-03-14' ? <span className="pill exam">TJSP</span> : null}
          </button>
          <CheckRow id={`curso.day.${day.date}`} label="Fiz a parte deste dia" />
          <ul className="lessons">
            {day.items.map((item, index) => (
              <li key={`${item.groupId}-${item.aula}-${index}`}>{lessonLine(item)}</li>
            ))}
          </ul>
        </article>
      ))}
    </section>
  )
}

export function CursoPanel() {
  const { progress, show, dia, filter } = useStore()
  const checks = progress.checks
  const card = getCursoToday(dia, progress.pace)
  const slice = cursoSlice(dia, progress.pace)
  const tallies = courseTallies(checks, progress.pace)
  const tallyOf = (id: string) => tallies.find((item) => item.id === id)
  const proximo = SCHEDULE_AFTER_AZ.find((id) => !checks[courseCheckId(id)])
  const proximoName = COURSES.find((course) => course.id === proximo)?.name
  const modulesOn = AZ_MODULES.some((mod) => show(Boolean(checks[moduleCheckId(mod.id)])))
  const ebookOn = show(Boolean(checks[EBOOK_CHECK]), true)
  const extrasOn =
    EXTRA_CHECKS.some((item) => show(Boolean(checks[item.id]))) ||
    REFORMA_BLOCK_CHECKS.some((item) => show(Boolean(checks[item.id])))
  const coursesOn = COURSES.filter((course) => course.id !== 'az').some((course) =>
    show(Boolean(checks[courseCheckId(course.id)])),
  )
  const listEmpty = !modulesOn && !ebookOn && !extrasOn && !coursesOn

  return (
    <div className="panel">
      <WeekList />
      <DataTjsp />
      <Ritmo />
      <Calendario />

      {modulesOn || ebookOn || extrasOn ? (
        <section id="az" className="block">
          <h2>A a Z 2026</h2>
          <article className="card course-head">
            <p>
              {videosLabel(COURSES[0])} · {hoursLabel(COURSES[0])}
            </p>
            <a className="out" href={productUrl('670972')} target="_blank" rel="noopener noreferrer">
              Abrir o A a Z
            </a>
            <p className="hint">
              {tallyOf('az') ? `${tallyOf('az')?.done} de ${tallyOf('az')?.total} itens no calendário.` : null} Módulos,
              aulas extras e o bloco da reforma vêm primeiro. O TCC, na viagem, continua em cerca de 30 min.
            </p>
          </article>
          {ebookOn ? (
            <article className="card">
              <h3>E-book</h3>
              <CheckRow id={EBOOK_CHECK} label="E-book lido" optional />
            </article>
          ) : null}
          {AZ_MODULES.map((mod) => {
            const id = moduleCheckId(mod.id)
            if (!show(Boolean(checks[id]))) return null
            const mine = slice.filter((item) => item.groupId === mod.id)
            return (
              <article key={mod.id} id={mod.id} className={mine.length ? 'card focus' : 'card'}>
                <h3>
                  {mod.code} {mod.name}
                </h3>
                <p className="hint">{mod.aulas} aulas</p>
                {mine.length > 0 ? (
                  <p className="focus-line">No dia em foco: {aulasPhrase(mine.map((item) => item.aula), mod.aulas)}</p>
                ) : null}
                <CheckRow id={id} label="Módulo concluído" />
              </article>
            )
          })}
          {extrasOn ? (
            <article className="card" id="az-extra">
              <h3>Aulas extras e bloco da reforma</h3>
              <p className="hint">
                Aulas extras 1 a 5 (IBS/CBS, imóveis e Imposto Seletivo) e o bloco da reforma, M01 a M11. Entram no
                calendário logo depois do M20, ainda dentro do A a Z.
              </p>
              {EXTRA_CHECKS.map((item) => (
                <CheckRow key={item.id} id={item.id} label={item.label} />
              ))}
              {REFORMA_BLOCK_CHECKS.map((item) => (
                <CheckRow key={item.id} id={item.id} label={item.label} />
              ))}
            </article>
          ) : null}
        </section>
      ) : null}

      {coursesOn ? (
        <section id="cursos" className="block">
          <h2>Progresso por curso</h2>
          {proximoName ? (
            <p className="suggest">Próximo da fila, depois do que está em andamento: {proximoName}.</p>
          ) : (
            <p className="suggest">Todos os cursos da fila estão marcados como concluídos.</p>
          )}
          {SCHEDULE_AFTER_AZ.map((courseId) => {
            const course = COURSES.find((item) => item.id === courseId)
            if (!course) return null
            const id = courseCheckId(course.id)
            if (!show(Boolean(checks[id]))) return null
            const tally = tallyOf(course.id)
            const agora = card.groupId === course.id
            const badge = agora ? 'Agora' : course.id === proximo ? 'Próximo' : null
            const pct = tally && tally.total ? Math.round((tally.done / tally.total) * 100) : 0
            return (
              <article key={course.id} className={agora ? 'card focus' : 'card'}>
                <div className="course-line">
                  <h3>{course.name}</h3>
                  {badge ? <span className={badge === 'Agora' ? 'pill now' : 'pill next'}>{badge}</span> : null}
                </div>
                <p className="hint">
                  {tally ? `${tally.done} de ${tally.total}` : null}
                  {course.material ? ' · consultar material' : ` · ${videosLabel(course)} · ${hoursLabel(course)}`}
                </p>
                <div className="bar" aria-hidden="true">
                  <span style={{ width: `${pct}%` }} />
                </div>
                <a className="out" href={productUrl(course.product)} target="_blank" rel="noopener noreferrer">
                  Abrir na plataforma
                </a>
                <CheckRow id={id} label="Concluído" />
              </article>
            )
          })}
          {filter === 'todas' ? (
            <p className="hint">
              Plataforma:{' '}
              <a href={CURSO_HOME} target="_blank" rel="noopener noreferrer">
                cursos.formacaotributaria.com.br
              </a>
            </p>
          ) : null}
        </section>
      ) : null}

      {listEmpty ? <p className="empty">Nenhum item da lista com este filtro.</p> : null}
    </div>
  )
}
