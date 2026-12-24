import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react'
import { tap } from './device'

export type Tone = 'tcc' | 'curso'

/** O grifo: `p` de 0 a 1 é quanto do texto já está marcado. */
export function Mark({ p, tone = 'tcc', children }: { p: number; tone?: Tone; children: ReactNode }) {
  const style = { '--p': `${Math.round(Math.min(1, Math.max(0, p)) * 100)}%` } as CSSProperties
  return (
    <span className={tone === 'curso' ? 'mk curso' : 'mk'} style={style}>
      {children}
    </span>
  )
}

const PATHS: Record<string, ReactNode> = {
  gear: (
    <>
      <path d="M3.5 8h9M18.5 8h2M3.5 16h2M11.5 16h9" />
      <circle cx="15.5" cy="8" r="2.9" />
      <circle cx="8.5" cy="16" r="2.9" />
    </>
  ),
  search: (
    <>
      <circle cx="10.8" cy="10.8" r="6.3" />
      <path d="M15.6 15.6 21 21" />
    </>
  ),
  close: <path d="M5.5 5.5l13 13M18.5 5.5l-13 13" />,
  left: <path d="M15 4.5 7.5 12l7.5 7.5" />,
  right: <path d="M9 4.5l7.5 7.5L9 19.5" />,
  check: <path d="M4.5 12.8l5 5L19.5 6.8" />,
  play: <path d="M7 4.5v15l12.5-7.5z" fill="currentColor" stroke="none" />,
  pause: <path d="M8 5v14M16 5v14" strokeWidth="3.4" />,
  plus: <path d="M12 4.5v15M4.5 12h15" />,
  minus: <path d="M4.5 12h15" />,
  out: <path d="M8 5h11v11M19 5 5.5 18.5" />,
  trash: <path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13" />,
  share: <path d="M12 15.5V3.5M7.8 7.5 12 3.3l4.2 4.2M5.5 11.5v9h13v-9" />,
}
export function Icon({ name, size = 22 }: { name: keyof typeof PATHS | string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {PATHS[name]}
    </svg>
  )
}

export function IconButton({ name, label, onClick }: { name: string; label: string; onClick: () => void }) {
  return (
    <button type="button" className="ib" aria-label={label} onClick={onClick}>
      <Icon name={name} />
    </button>
  )
}

export function Button({
  children,
  onClick,
  href,
  look = 'line',
  icon,
  small,
}: {
  children: ReactNode
  onClick?: () => void
  href?: string
  look?: 'fill' | 'line' | 'red'
  icon?: string
  small?: boolean
}) {
  const className = `bt ${look}${small ? ' small' : ''}`
  const inside = (
    <>
      {icon ? <Icon name={icon} size={small ? 17 : 19} /> : null}
      <span>{children}</span>
    </>
  )
  if (href)
    return (
      <a className={className} href={href} target="_blank" rel="noopener noreferrer" onClick={onClick}>
        {inside}
      </a>
    )
  return (
    <button type="button" className={className} onClick={onClick}>
      {inside}
    </button>
  )
}

/** Link de texto, para o que é secundário. */
export function TextLink({ children, onClick, href }: { children: ReactNode; onClick?: () => void; href?: string }) {
  if (href)
    return (
      <a className="tl" href={href} target="_blank" rel="noopener noreferrer">
        {children}
        <Icon name="out" size={14} />
      </a>
    )
  return (
    <button type="button" className="tl" onClick={onClick}>
      {children}
    </button>
  )
}

/** Uma linha que se risca com o marca-texto. */
export function TickRow({
  on,
  label,
  hint,
  tone,
  onToggle,
}: {
  on: boolean
  label: ReactNode
  hint?: ReactNode
  tone?: Tone
  onToggle: () => void
}) {
  return (
    <button
      type="button"
      className="tr"
      role="checkbox"
      aria-checked={on}
      onClick={() => {
        tap()
        onToggle()
      }}
    >
      <span className="tr-t">
        <Mark p={on ? 1 : 0} tone={tone}>
          {label}
        </Mark>
        {hint ? <span className="tr-h">{hint}</span> : null}
      </span>
      <span className={on ? 'bx on' : 'bx'}>{on ? <Icon name="check" size={18} /> : null}</span>
    </button>
  )
}

/** Linha que abre outra coisa. */
export function Row({
  title,
  sub,
  onClick,
  href,
  right,
}: {
  title: ReactNode
  sub?: ReactNode
  onClick?: () => void
  href?: string
  right?: ReactNode
}) {
  const inside = (
    <>
      <span className="rw-t">
        <span className="rw-n">{title}</span>
        {sub ? <span className="rw-s">{sub}</span> : null}
      </span>
      {right ?? <Icon name={href ? 'out' : 'right'} size={18} />}
    </>
  )
  if (href)
    return (
      <a className="rw" href={href} target="_blank" rel="noopener noreferrer">
        {inside}
      </a>
    )
  return (
    <button type="button" className="rw" onClick={onClick}>
      {inside}
    </button>
  )
}

export function Switch({
  on,
  label,
  hint,
  onChange,
}: {
  on: boolean
  label: string
  hint?: string
  onChange: (on: boolean) => void
}) {
  return (
    <button type="button" className="sw" role="switch" aria-checked={on} onClick={() => onChange(!on)}>
      <span className="rw-t">
        <span className="rw-n">{label}</span>
        {hint ? <span className="rw-s">{hint}</span> : null}
      </span>
      <i />
    </button>
  )
}

export function Seg<T extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: T
  options: readonly (readonly [T, string])[]
  onChange: (value: T) => void
  label: string
}) {
  return (
    <div className="sg" role="tablist" aria-label={label}>
      {options.map(([id, name]) => (
        <button key={id} type="button" role="tab" aria-selected={value === id} onClick={() => onChange(id)}>
          {name}
        </button>
      ))}
    </div>
  )
}

/** Campo que cresce com o texto. */
export function Field({
  label,
  value,
  onChange,
  placeholder,
  rows = 2,
  hideLabel,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  rows?: number
  hideLabel?: boolean
}) {
  const id = useId()
  const area = useRef<HTMLTextAreaElement>(null)
  useLayoutEffect(() => {
    const el = area.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight + 2}px`
  }, [value])
  return (
    <div className="fd">
      <label htmlFor={id} className={hideLabel ? 'sr' : undefined}>
        {label}
      </label>
      <textarea
        id={id}
        ref={area}
        rows={rows}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  )
}

/** Folha que sobe de baixo. Fecha no X, no fundo, no Esc ou arrastando o topo. */
export function SheetFrame({
  title,
  children,
  onClose,
  back,
  tall,
}: {
  title: string
  children: ReactNode
  onClose: () => void
  back?: boolean
  tall?: boolean
}) {
  const box = useRef<HTMLDivElement>(null)
  const drag = useRef<{ y: number; at: number } | null>(null)
  const [shift, setShift] = useState(0)

  useEffect(() => {
    const last = document.activeElement
    if (!box.current?.contains(last)) box.current?.focus({ preventScroll: true })
    const key = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
      if (event.key !== 'Tab' || !box.current) return
      const items = [...box.current.querySelectorAll<HTMLElement>('button,a[href],input,textarea,select')].filter(
        (el) => !el.hasAttribute('disabled') && el.offsetParent !== null,
      )
      if (!items.length) return
      const first = items[0]
      const end = items[items.length - 1]
      if (event.shiftKey && (document.activeElement === first || document.activeElement === box.current)) {
        event.preventDefault()
        end.focus()
      } else if (!event.shiftKey && document.activeElement === end) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', key)
    return () => {
      document.removeEventListener('keydown', key)
      if (last instanceof HTMLElement && document.contains(last)) last.focus({ preventScroll: true })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const down = (event: ReactPointerEvent) => {
    if ((event.target as HTMLElement).closest('button')) return
    drag.current = { y: event.clientY, at: Date.now() }
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  const move = (event: ReactPointerEvent) => {
    if (drag.current) setShift(Math.max(0, event.clientY - drag.current.y))
  }
  const up = (event: ReactPointerEvent) => {
    if (!drag.current) return
    const far = event.clientY - drag.current.y
    const quick = far > 40 && Date.now() - drag.current.at < 260
    drag.current = null
    if (far > 120 || quick) onClose()
    else setShift(0)
  }

  return (
    <div className="ov" onClick={(event) => event.target === event.currentTarget && onClose()}>
      <div
        ref={box}
        className={`${tall ? 'sh tall' : 'sh'}${shift ? ' drag' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        style={shift ? { transform: `translateY(${shift}px)` } : undefined}
      >
        <div className="sh-h" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
          {back ? <IconButton name="left" label="Voltar" onClick={onClose} /> : null}
          <h2>{title}</h2>
          {back ? <span className="ib" /> : <IconButton name="close" label="Fechar" onClick={onClose} />}
        </div>
        <div className="sh-b">{children}</div>
      </div>
    </div>
  )
}

/** Pedaço clicável no meio do texto. Um botão de verdade não quebraria a linha. */
export function Phrase({
  className,
  label,
  onOpen,
  children,
}: {
  className: string
  label?: string
  onOpen: () => void
  children: ReactNode
}) {
  return (
    <span
      role="button"
      tabIndex={0}
      className={className}
      aria-label={label}
      onClick={onOpen}
      onKeyDown={(event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return
        event.preventDefault()
        onOpen()
      }}
    >
      {children}
    </span>
  )
}

export function Section({ title, right, children }: { title?: string; right?: ReactNode; children: ReactNode }) {
  return (
    <section className="sc">
      {title || right ? (
        <div className="sc-h">
          {title ? <h2>{title}</h2> : <span />}
          {right}
        </div>
      ) : null}
      {children}
    </section>
  )
}

/** Primeira letra maiúscula, para começar frase. */
export function up(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

/** "a, b e c" */
export function join(items: string[]): string {
  if (items.length < 2) return items[0] ?? ''
  return `${items.slice(0, -1).join(', ')} e ${items[items.length - 1]}`
}

/** Números da Besley têm larguras diferentes: cada um ganha a sua casa, para o relógio não dançar. */
export function Digits({ children }: { children: string }) {
  return (
    <span className="dg" role="text" aria-label={children}>
      {[...children].map((char, index) => (
        <i key={index} className={char === ':' ? 'dg-s' : char === '+' ? 'dg-p' : undefined} aria-hidden="true">
          {char}
        </i>
      ))}
    </span>
  )
}

export function plural(n: number, one: string, many: string): string {
  return `${n}\u00a0${n === 1 ? one : many}`
}

export function useNow(active: boolean, every = 1000): number {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!active) return
    setNow(Date.now())
    const timer = window.setInterval(() => setNow(Date.now()), every)
    return () => window.clearInterval(timer)
  }, [active, every])
  return now
}
