import { daysLabel, dowLabel, formatBR, formatLong, weekDates } from './domain/dates'
import {
  AZ_MODULES,
  COURSE_PRIORITY,
  COURSES,
  CURSO_HOME,
  EBOOK_CHECK,
  EXTRA_CHECKS,
  REFORMA_BLOCK_CHECKS,
  courseCheckId,
  hoursLabel,
  moduleCheckId,
  productUrl,
  videosLabel,
} from './domain/plan'
import {
  aulasPhrase,
  cursoOutlook,
  cursoSlice,
  daysUntilExam,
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
  const fast = cursoOutlook(4)
  return (
    <section id="ritmo" className="block">
      <h2>Ritmo</h2>
      <article className="card">
        <p>
          O padrão é 4 aulas por dia útil, cerca de 1h45, na viagem e depois dela. A conta usa cerca de 26 minutos
          por aula (70 h ÷ 160 vídeos do A a Z). A plataforma não mostra a duração: é estimativa.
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
          Neste ritmo, o M20 fecha em {formatLong(outlook.finishDate)}. Até 05/03/2027 dá para ver{' '}
          {outlook.aulasByLastStudyDay} das {outlook.m20Total} aulas de M01 a M20.
        </p>
        {outlook.leftoverBeforeExam > 0 ? (
          <p>
            Sobra espaço para {outlook.leftoverBeforeExam} aulas da fila seguinte, a partir de Teses Municipais, antes
            de 05/03.
          </p>
        ) : (
          <p>
            Para fechar o M20 até 05/03, use 4 aulas por dia, cerca de 1h45. Nesse ritmo o M20 fecha em{' '}
            {formatLong(fast.finishDate)}.
          </p>
        )}
        <p className="hint">Mudar o ritmo recalcula os dias seguintes. O que você marcou em cada data continua marcado.</p>
      </article>
    </section>
  )
}

function Marcos() {
  const { dia } = useStore()
  return (
    <section id="marcos" className="block">
      <h2>Marcos</h2>
      {([
        { date: '2027-03-07', name: 'Fiscal Tributário de Osasco' },
        { date: '2027-03-14', name: 'TJSP' },
      ] as const).map((exam) => (
        <article key={exam.date} className="card milestone">
          <h3>{exam.name}</h3>
          <p>{formatLong(exam.date)}</p>
          <p className="kicker">{daysLabel(daysUntilExam(dia, exam.date))}</p>
        </article>
      ))}
      <p className="hint">A meta do A a Z (M01 a M20) é chegar antes da prova de Osasco. A conta do ritmo está acima.</p>
    </section>
  )
}

export function CursoPanel() {
  const { progress, show, dia, filter } = useStore()
  const checks = progress.checks
  const card = getCursoToday(dia, progress.pace)
  const slice = cursoSlice(dia, progress.pace)
  const m20Done = AZ_MODULES.every((mod) => checks[moduleCheckId(mod.id)])
  const proximo = COURSE_PRIORITY.find((id) => !checks[courseCheckId(id)])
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
      <Marcos />
      <Ritmo />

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
              O ritmo acima vale na viagem e depois dela, só em dia útil. A prioridade é M01 a M20. O TCC, na viagem,
              continua em cerca de 30 min.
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
                Aulas extras 1 a 5, temas IBS/CBS, imóveis e Imposto Seletivo. O bloco da reforma vai de M01 a M11.
                Entram na fila diária depois de Transação, e podem ser marcados antes se você quiser.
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
        <section id="outros" className="block">
          <h2>Outros cursos</h2>
          {proximoName ? (
            <p className="suggest">
              {m20Done
                ? `Próximo da fila: ${proximoName}.`
                : `Sugestão: feche M01 a M20 antes de abrir outro curso. O próximo da fila é ${proximoName}.`}
            </p>
          ) : (
            <p className="suggest">Todos os cursos da fila estão marcados.</p>
          )}
          {COURSES.filter((course) => course.id !== 'az').map((course) => {
            const id = courseCheckId(course.id)
            if (!show(Boolean(checks[id]))) return null
            const agora = card.groupId === course.id
            const badge = agora ? 'Agora' : course.id === proximo ? 'Próximo' : null
            return (
              <article key={course.id} className={agora ? 'card focus' : 'card'}>
                <div className="course-line">
                  <h3>{course.name}</h3>
                  {badge ? <span className={badge === 'Agora' ? 'pill now' : 'pill next'}>{badge}</span> : null}
                </div>
                <p className="hint">
                  {videosLabel(course)} · {hoursLabel(course)}
                </p>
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
