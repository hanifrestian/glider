/** How far each side pulls in mid-glide. In px, because a share of a wide row would uncover its text. */
const SQUASH_PX = 6
const SQUASH_TIMING = { duration: 200, easing: 'ease-out' } as const

interface Placement {
  readonly top: number
  readonly height: number
}

export interface Glide {
  /** Shows the highlight on a row, or lets it go with null. */
  moveTo: (row: HTMLElement | null) => void
  /** Catches up after the list changed under the highlight: a row grew, moved or went. */
  sync: () => void
  stop: () => void
}

/** The row's place inside the list, adding up any positioned elements between the two. */
function measure(row: HTMLElement, list: HTMLElement): Placement {
  let top = row.offsetTop
  let parent = row.offsetParent as HTMLElement | null
  while (parent && parent !== list && list.contains(parent)) {
    top += parent.offsetTop + parent.clientTop
    parent = parent.offsetParent as HTMLElement | null
  }
  return { top, height: row.offsetHeight }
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

/** Moves one highlight around a list by writing to its style, so a hover never re-renders the rows. */
export function createGlide(list: HTMLElement, highlight: HTMLElement): Glide {
  let currentRow: HTMLElement | null = null
  let placed: Placement | undefined
  let squashing: Animation | undefined

  const isPlacedAt = ({ top, height }: Placement) => placed?.top === top && placed.height === height
  const place = (next: Placement) => {
    highlight.style.translate = `0 ${next.top}px`
    highlight.style.height = `${next.height}px`
    placed = next
  }

  const moveTo = (row: HTMLElement | null) => {
    if (row === currentRow) return
    if (currentRow) resizes?.unobserve(currentRow)
    currentRow = row
    if (!row) {
      highlight.removeAttribute('data-shown')
      return
    }

    resizes?.observe(row)
    const next = measure(row, list)
    if (getComputedStyle(highlight).opacity === '0') {
      placeWithoutGliding(highlight, () => place(next))
    } else if (!isPlacedAt(next)) {
      const nextSquash = squash(highlight)
      squashing?.cancel()
      squashing = nextSquash
      place(next)
    }
    highlight.setAttribute('data-shown', '')
  }

  const sync = () => {
    if (!currentRow) return
    if (!list.contains(currentRow)) {
      moveTo(null)
      return
    }
    // The first report after observe() finds nothing changed, so a glide in progress carries on.
    const next = measure(currentRow, list)
    if (!isPlacedAt(next)) placeWithoutGliding(highlight, () => place(next))
  }

  // Missing in jsdom, where the tests of an app using this would otherwise throw.
  const resizes = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(sync)
  resizes?.observe(list)

  return {
    moveTo,
    sync,
    stop: () => {
      moveTo(null)
      resizes?.disconnect()
    },
  }
}
