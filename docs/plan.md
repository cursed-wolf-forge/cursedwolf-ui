# Package plan

Status: draft. Nothing here is built yet.

## Goal

One set of palettes, primitives and components that gives every Cursed Wolf app a consistent look and
behaviour, so making an app is mostly putting parts together.

It must work in three kinds of app without a rewrite:

| App | Built with |
|---|---|
| Wiki | React 19, TypeScript, Vite |
| Hub, and other simple pages | Plain HTML, CSS and JavaScript, with no build step |
| Meal Roulette | Dioxus 0.7 (Rust), server-rendered then hydrated, with no Node |

Not goals: replacing any app's framework, a general-purpose public design system, data fetching, routing
or form state.

## Approach

HTML and CSS are the shared base, not React.

| Layer | What it is | Used by |
|---|---|---|
| 1. Tokens and palettes | CSS custom properties | Everything |
| 2. Primitives | CSS classes on native elements | Everything |
| 3. Behaviours | Custom elements, only where the browser has no native answer | Everything |
| 4. Wrappers | Thin typed React and Dioxus components over layers 1 to 3 | React and Dioxus apps |

A React core would make plain pages carry React and would not nest inside Dioxus. React 19 supports
custom elements, including their events. Dioxus documents rendering them but
[not listening for their events](https://dioxuslabs.com/learn/0.7/essentials/ui/escape), so that is the
first thing to prove.

### Custom element rules

- **Light DOM only.** Content stays in the page, so palettes, forms, labels and server rendering work
  normally.
- **The app owns its data and its DOM.** An element never adds, removes or reorders children that a
  framework rendered. It reports what the person asked for in an event, and the app re-renders. Anything
  else breaks React and Dioxus.
- **Plain pages get a helper** that applies the event to the DOM, since they have no renderer.
- **Useful before the script loads.** Content is readable and native controls work.

## Tokens and palettes

A component uses only role tokens, never a raw colour.

| Group | Roles |
|---|---|
| Surfaces | `background`, `surface`, `raised`, `border`, `control-border` |
| Text | `text`, `muted` |
| Accent | `accent`, `on-accent`, `accent-text` |
| Status, each with a fill and its text | `danger`, `warning`, `success`, `info`, `neutral` |
| Interaction | `focus`, `hover`, `pressed`, `selected`, `backdrop` |

- A palette is one CSS file that sets the colour roles for light and dark. Interaction roles are derived
  from it by default.
- `data-palette` on any element applies a palette to that part of the page. `data-theme` forces light or
  dark; without it the system setting applies.
- Palettes change colour only. Spacing, type, radius and motion are shared tokens.
- A check fails a palette that misses a role or a contrast rule from [rules.md](rules.md).
- Start with one neutral palette based on the wiki and hub, plus Meal Roulette's seven: Sunny kitchen,
  Warm, Fresh herb, Paprika, Paper and ink, Oven glow and Dusk rose.

## Components

"M" means Meal Roulette has one and "W" means the wiki has one.

### Primitives: CSS on native elements

| Component | Exists in | Base |
|---|---|---|
| Button, icon button | M W | `button`, `a` |
| Field: label, hint, error | M W | `label` and a control |
| Text input, textarea, search | M W | `input`, `textarea` |
| Checkbox, switch | M W | `input type=checkbox` |
| Select | M | `select` |
| Segmented control | M W | Radio group |
| Badge, chip | M | `span`, `button` |
| Alert (notice) | M W | `div` |
| Card, list row | M | `div`, `li` |
| Collapsible | M | `details` |
| Spinner, skeleton | M W | `span` |
| Empty state | M W | `div` |
| Headings and text, stack, separator | M | Native elements |
| Table | M | `table` |

### Components: need behaviour

| Component | Exists in | Notes |
|---|---|---|
| Dialog, confirm dialog | M W | Native `dialog`. Both apps have their own focus handling today |
| Menu | M W | Native popover, plus arrow keys |
| Toast with Undo | M W | One live region. The wiki's has an action; rule 2.1 depends on it |
| Number stepper | M | Native number input with two buttons |
| Combobox | M | Search, pick or create. The hardest one for accessibility |
| Tabs | M | Arrow keys |
| Reorderable list | Partly M W | Drag, keyboard, and "Move up" / "Move down" by tap |

### Later, when an app needs them

Nested reordering (the wiki's page tree), drag between groups (Meal Roulette's week), sidebar shell,
command palette, data table with filters, date picker, inline edit, rating.

A component joins when two apps need it, or one needs it and a second is planned. Until then it stays in
its app.

## Conventions

- **Names:** classes and elements start with `cw-`, tokens with `--cw-`, events with `cw-`.
- **Variants** are data attributes, such as `data-variant="primary"`. State uses the native attribute
  where one exists: `disabled`, `aria-expanded`, `aria-busy`.
- **Same words everywhere:** a variant has the same name in CSS, React and Dioxus.
- **App overrides:** package styles sit in a CSS cascade layer, so an app's own CSS wins without
  `!important`.
- **No runtime dependencies** in layers 1 to 3.
- **Done means:** an example page showing every state in plain HTML, short do and don't notes, a keyboard
  test, an automated accessibility check, and light, dark and 320 px checks.

## Repository and delivery

```
src/tokens/        shared tokens and palettes
src/components/    one folder per component: CSS, element, example, tests
react/             React wrappers
dioxus/            Rust crate of Dioxus wrappers
docs/              rules, patterns, this plan
```

One repository and one version for all of it. A release contains:

- `cw.css`, `cw.js` and a file per palette, for plain pages and Dioxus. Apps keep a copy of a fixed
  version, so none depends on an outside server at runtime.
- An npm package for React apps. Until the organisation name is settled, React apps install from a tagged
  GitHub release, because an npm organisation cannot be renamed.
- The Dioxus crate, by Git tag.

Versions follow semver. Below 1.0, a minor version may break things and says so in the changelog.

The example pages are both the documentation and the test pages.

## Order of work

1. **Prove the approach.** Tokens, two palettes, the button and the reorderable list, running in a plain
   page, a React app and a Dioxus app. Done when a reorder by drag, tap and keyboard updates each app's own
   data, survives a re-render, and hydrates in Dioxus without errors. If Dioxus cannot do this cleanly,
   change the approach before building more.
2. **Primitives**, all palettes, the palette check and the example pages.
3. **Dialog, menu, toast**, the three both apps already duplicate.
4. **Stepper, tabs, combobox.**
5. **Adopt.** The hub first because it is smallest, then the wiki one component at a time.
6. **Meal Roulette's UX overhaul**, built on the finished library.

## Open questions

1. Organisation and npm name.
2. Which app proves the plain-page case besides the hub?
3. Which palette is the shared default?
