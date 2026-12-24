import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'

const ROW_SELECTOR = '[data-glider-row]'
const HIGHLIGHTED_ATTRIBUTE = 'data-highlighted'

/** How far each side pulls in mid-glide. In px, because a share of a wide row would uncover its text. */
const SQUASH_PX = 6
const SQUASH_TIMING = { duration: 200, easing: 'ease-out' } as const

export interface GliderProps {
  children: ReactNode
  /** `highlight` follows the row a menu marks `data-highlighted`, so arrow keys move it as well as the pointer. */
  follow?: 'pointer' | 'highlight'
  className?: string
  style?: CSSProperties
}

/** The row's top inside the list, adding up any positioned elements between the two. */
function topWithin(row: HTMLElement, list: HTMLElement): number {
  let top = row.offsetTop
  let parent = row.offsetParent
  while (parent instanceof HTMLElement && parent !== list && list.contains(parent)) {
    top += parent.offsetTop + parent.clientTop
    parent = parent.offsetParent
  }
  return top
}

function placeWithoutGliding(highlight: HTMLElement, place: () => void) {
  highlight.style.transition = 'none'
  place()
  void highlight.offsetHeight // Commits the position before the transition comes back.
  highlight.style.transition = ''
}

function squash(highlight: HTMLElement): Animation | undefined {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined
  const { scale } = getComputedStyle(highlight)
  const squashed = 1 - (SQUASH_PX * 2) / Math.max(highlight.offsetWidth, SQUASH_PX * 4)
  const keyframes = [scale && scale !== 'none' ? scale : '1', String(squashed), '1'].map((value) => ({
    scale: value,
    easing: SQUASH_TIMING.easing,
  }))
  return highlight.animate?.(keyframes, { duration: SQUASH_TIMING.duration })
}

/**
 * One highlight behind a list that glides to the row under the pointer, instead of each row lighting up by itself.
 * Mark each row with `data-glider-row`. It fades in on the first row touched and glides from there. Touch gets none.
 */
export function Glider({ children, follow = 'pointer', className, style }: GliderProps) {
  const listRef = useRef<HTMLDivElement>(null)
  const highlightRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const list = listRef.current
    const highlight = highlightRef.current
    if (!list || !highlight) return

    let currentRow: HTMLElement | null = null
    let squashing: Animation | undefined

    const moveTo = (row: HTMLElement | null) => {
      if (row === currentRow) return
      currentRow = row
      if (!row) {
        highlight.removeAttribute('data-shown')
        return
      }

      const place = () => {
        highlight.style.translate = `0 ${topWithin(row, list)}px`
        highlight.style.height = `${row.offsetHeight}px`
      }
      if (getComputedStyle(highlight).opacity === '0') {
        placeWithoutGliding(highlight, place)
      } else {
        const next = squash(highlight)
        squashing?.cancel()
        squashing = next
        place()
      }
      highlight.setAttribute('data-shown', '')
    }

    if (follow === 'highlight') {
      const followHighlighted = () =>
        moveTo(list.querySelector<HTMLElement>(`${ROW_SELECTOR}[${HIGHLIGHTED_ATTRIBUTE}]`))
      followHighlighted()
      const observer = new MutationObserver(followHighlighted)
      observer.observe(list, { subtree: true, childList: true, attributeFilter: [HIGHLIGHTED_ATTRIBUTE] })
      return () => {
        observer.disconnect()
        moveTo(null)
      }
    }

    const onPointerOver = ({ target, pointerType }: PointerEvent) => {
      if (pointerType === 'touch' || !(target instanceof Element)) return
      moveTo(target.closest<HTMLElement>(ROW_SELECTOR))
    }
    const onPointerLeave = () => moveTo(null)
    list.addEventListener('pointerover', onPointerOver)
    list.addEventListener('pointerleave', onPointerLeave)
    return () => {
      list.removeEventListener('pointerover', onPointerOver)
      list.removeEventListener('pointerleave', onPointerLeave)
      moveTo(null)
    }
  }, [follow])

  return (
    <div ref={listRef} className={className ? `glider ${className}` : 'glider'} style={style}>
      <div ref={highlightRef} aria-hidden className="glider-highlight" />
      {children}
    </div>
  )
}
