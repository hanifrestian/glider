import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'

import { createGlide } from './glide'

const ROW_SELECTOR = '[data-glider-row]'
const HIGHLIGHTED_ATTRIBUTE = 'data-highlighted'

export interface GliderProps {
  children: ReactNode
  /** `highlight` follows the row a menu marks `data-highlighted`, so arrow keys move it as well as the pointer. */
  follow?: 'pointer' | 'highlight'
  className?: string
  /** Inline styles for the wrapper, the `--glider-*` variables included. */
  style?: CSSProperties & { [variable: `--${string}`]: string | number | undefined }
}

/** Rows of a Glider nested inside this one belong to that one. */
const isRowOf = (list: HTMLElement, row: HTMLElement) => row.closest('.glider') === list

function findHighlightedRow(list: HTMLElement): HTMLElement | null {
  const rows = list.querySelectorAll<HTMLElement>(`${ROW_SELECTOR}[${HIGHLIGHTED_ATTRIBUTE}]`)
  return Array.from(rows).find((row) => isRowOf(list, row)) ?? null
}

/**
 * One highlight behind a list that glides to the row under the pointer, instead of each row lighting up by itself.
 * Mark each row with `data-glider-row`. It fades in on the first row touched and glides from there.
 */
export function Glider({ children, follow = 'pointer', className, style }: GliderProps) {
  const listRef = useRef<HTMLDivElement>(null)
  const highlightRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const list = listRef.current
    const highlight = highlightRef.current
    if (!list || !highlight) return

    const glide = createGlide(list, highlight)

    if (follow === 'highlight') {
      const followHighlighted = () => {
        glide.moveTo(findHighlightedRow(list))
        glide.sync()
      }
      followHighlighted()
      const changes = new MutationObserver(followHighlighted)
      changes.observe(list, { subtree: true, childList: true, attributeFilter: [HIGHLIGHTED_ATTRIBUTE] })
      return () => {
        changes.disconnect()
        glide.stop()
      }
    }

    const onPointerOver = ({ target, pointerType }: PointerEvent) => {
      if (pointerType === 'touch') return // A tap would leave the highlight stranded on a row.
      // Not `instanceof Element`: in an iframe or a pop-out window, that's a different class.
      const row = (target as Element).closest<HTMLElement>(ROW_SELECTOR)
      glide.moveTo(row && isRowOf(list, row) ? row : null)
    }
    const onPointerLeave = () => glide.moveTo(null)
    const changes = new MutationObserver(glide.sync)
    changes.observe(list, { subtree: true, childList: true })
    list.addEventListener('pointerover', onPointerOver)
    list.addEventListener('pointerleave', onPointerLeave)
    return () => {
      changes.disconnect()
      list.removeEventListener('pointerover', onPointerOver)
      list.removeEventListener('pointerleave', onPointerLeave)
      glide.stop()
    }
  }, [follow])

  return (
    <div ref={listRef} className={className ? `glider ${className}` : 'glider'} style={style}>
      <div ref={highlightRef} aria-hidden className="glider-highlight" />
      {children}
    </div>
  )
}
