# Glider

One hover highlight that glides between the rows of a list.

Most lists light up each row by itself, so a quick pass leaves two or three glowing at once. Glider puts a single highlight behind the whole list and slides it to the row under the pointer. It's one small React component and a stylesheet, with no dependencies beyond React.

<a href="https://hanif.rest/projects/glider">
  <img src="https://raw.githubusercontent.com/hanifrestian/glider/main/.github/assets/glider.gif" width="600" alt="A cursor moves down a list of folders. One grey highlight slides from row to row behind it, taking the same time for a short hop as for the whole list." />
</a>

## Install

```sh
pnpm add @hanifrestian/glider
```

Or `npm install @hanifrestian/glider`. It needs `react` 18 or 19.

## Use

```tsx
import { Glider } from '@hanifrestian/glider'
import '@hanifrestian/glider/style.css'

export function Folders({ folders }) {
  return (
    <Glider>
      <ul>
        {folders.map((folder) => (
          <li key={folder.id} data-glider-row="">
            <a href={folder.href}>{folder.name}</a>
          </li>
        ))}
      </ul>
    </Glider>
  )
}
```

Mark every row with `data-glider-row`, and take off the hover background your rows had. Import the stylesheet once. Without it, the highlight has no look and doesn't move.

## Menus and arrow keys

By default Glider follows the pointer. Menus from Radix and Base UI mark the active item with `data-highlighted`, whether the mouse or the arrow keys got there. Follow that instead and one highlight serves both. Put Glider inside the popup, next to the items:

```tsx
<DropdownMenu.Portal>
  <DropdownMenu.Content>
    <Glider follow="highlight">
      <DropdownMenu.Item data-glider-row="">Rename</DropdownMenu.Item>
      <DropdownMenu.Item data-glider-row="">Duplicate</DropdownMenu.Item>
    </Glider>
  </DropdownMenu.Content>
</DropdownMenu.Portal>
```

Wrapped around the portal instead, it can't see the items and does nothing.

## Props

| Prop | Default | What it does |
| --- | --- | --- |
| `follow` | `'pointer'` | `'pointer'` follows the mouse or pen. `'highlight'` follows the row marked `data-highlighted`. |
| `className` | | Added to the wrapper's own `glider` class. |
| `style` | | Inline styles for the wrapper, a handy place for the variables below. |

## Styling

Set any of these on the wrapper or anything above it:

```css
.glider {
  --glider-color: rgb(0 0 0 / 0.06); /* default 6% of the text colour */
  --glider-radius: 8px; /* default 10px */
  --glider-reach: 12px; /* how far it goes past the rows on each side, default 0px */
  --glider-duration: 240ms; /* default 200ms */
  --glider-wait: 80ms; /* the pause before it fades, default 100ms */
}
```

## How it behaves

- **Every glide takes the same time.** One row or ten, it's 200ms, so a long trip never leaves you waiting.
- **Gaps don't blink.** It waits 100ms before fading, long enough to cross the space between two rows.
- **It never flies in.** The highlight fades in on the first row you touch and only glides after that.
- **You can change your mind.** The movement is a CSS transition, so it turns around from wherever it is.
- **It keeps up with the list.** Rows can expand, move or disappear under the highlight, and it stays on the right one.
- **Taps leave nothing behind.** When it follows the pointer, touch gets no highlight, because a tap would strand it on a row.
- **Reduced motion.** It jumps from row to row instead of sliding.
- **High contrast.** In Windows high-contrast themes it gets an outline, since the browser drops the tint there.
- **Server rendering.** Safe in the Next.js App Router. The package marks itself as a client component.

## In a scrolling list

Put Glider inside the element that scrolls, not around it, so the highlight scrolls with the rows.

## When to skip it

It only moves up and down, so it's for stacked rows, not grids or tab bars. For two or three rows, a plain background on each one does the job.

It reads each row's place from the layout, so rows positioned with `transform` won't work. That includes most virtualised lists.

Glider is a hover, not a focus style. Keep a visible `:focus-visible` outline on your links and buttons.

## Where it came from

I built it for the lists on [hanif.rest](https://hanif.rest/projects/glider), where the page explains how the two numbers, 200 and 100, came about.

## License

MIT

Made with love by [Hanif Restian Pratikno](https://hanif.rest)
