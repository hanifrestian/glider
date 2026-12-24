import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'

import { Glider } from '../glider'

const ROW_HEIGHT = 40
const MOUSE = { pointerType: 'mouse' }

const animate = vi.fn(() => ({ cancel: vi.fn() }))
let isReducedMotion = false

const highlight = () => document.querySelector<HTMLElement>('.glider-highlight')!

function renderList(follow?: 'pointer' | 'highlight') {
  render(
    <Glider follow={follow}>
      <ul>
        <li data-glider-row="">First</li>
        <li data-glider-row="">Second</li>
        <li>Footer</li>
      </ul>
    </Glider>,
  )
  // Hidden at rest, as the stylesheet has it: the tests don't load it.
  highlight().style.opacity = '0'
}

describe('Glider', () => {
  beforeEach(() => {
    isReducedMotion = false
    animate.mockClear()
    vi.stubGlobal('matchMedia', () => ({ matches: isReducedMotion }))
    Object.defineProperty(Element.prototype, 'animate', { value: animate, configurable: true })
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(ROW_HEIGHT)
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(240)
    vi.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockImplementation(function (this: HTMLElement) {
      return this.textContent === 'Second' ? ROW_HEIGHT : 0
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
    Reflect.deleteProperty(Element.prototype, 'animate')
  })

  test('appears on the first row entered without gliding or squashing', () => {
    renderList()

    fireEvent.pointerOver(screen.getByText('Second'), MOUSE)

    expect(highlight()).toHaveAttribute('data-shown')
    expect(highlight().style.translate).toBe('0 40px')
    expect(highlight().style.height).toBe('40px')
    expect(animate).not.toHaveBeenCalled()
  })

  test('glides and squashes once when the pointer moves to another row', () => {
    renderList()
    fireEvent.pointerOver(screen.getByText('First'), MOUSE)
    highlight().style.opacity = '1'

    fireEvent.pointerOver(screen.getByText('Second'), MOUSE)
    fireEvent.pointerOver(screen.getByText('Second'), MOUSE)

    expect(highlight().style.translate).toBe('0 40px')
    expect(animate).toHaveBeenCalledTimes(1)
  })

  test('does not squash under reduced motion', () => {
    isReducedMotion = true
    renderList()
    fireEvent.pointerOver(screen.getByText('First'), MOUSE)
    highlight().style.opacity = '1'

    fireEvent.pointerOver(screen.getByText('Second'), MOUSE)

    expect(highlight().style.translate).toBe('0 40px')
    expect(animate).not.toHaveBeenCalled()
  })

  test('goes when the pointer leaves the list or lands on something that is not a row', () => {
    renderList()
    fireEvent.pointerOver(screen.getByText('First'), MOUSE)
    fireEvent.pointerOver(screen.getByText('Footer'), MOUSE)
    expect(highlight()).not.toHaveAttribute('data-shown')

    fireEvent.pointerOver(screen.getByText('First'), MOUSE)
    fireEvent.pointerLeave(highlight().parentElement!, MOUSE)
    expect(highlight()).not.toHaveAttribute('data-shown')
  })

  test('ignores touch, so a tap leaves no highlight behind', () => {
    renderList()

    fireEvent.pointerOver(screen.getByText('First'), { pointerType: 'touch' })

    expect(highlight()).not.toHaveAttribute('data-shown')
  })

  test("follows a menu's own highlighted row, so arrow keys move it too", async () => {
    renderList('highlight')

    screen.getByText('Second').setAttribute('data-highlighted', '')
    await waitFor(() => expect(highlight()).toHaveAttribute('data-shown'))
    expect(highlight().style.translate).toBe('0 40px')

    screen.getByText('Second').removeAttribute('data-highlighted')
    await waitFor(() => expect(highlight()).not.toHaveAttribute('data-shown'))
  })

  test('counts a positioned element between the row and the list', () => {
    renderList()
    const list = highlight().parentElement!
    const ul = list.querySelector('ul')!
    vi.spyOn(HTMLElement.prototype, 'offsetParent', 'get').mockImplementation(function (this: HTMLElement) {
      return this.tagName === 'LI' ? ul : list
    })
    Object.defineProperty(ul, 'offsetTop', { value: 12 })

    fireEvent.pointerOver(screen.getByText('Second'), MOUSE)

    expect(highlight().style.translate).toBe('0 52px')
  })

  test('passes a class and variables to the list', () => {
    render(<Glider className="menu" style={{ color: 'red' }}>rows</Glider>)

    expect(highlight().parentElement).toHaveClass('glider', 'menu')
    expect(highlight().parentElement).toHaveStyle({ color: 'rgb(255, 0, 0)' })
  })
})
