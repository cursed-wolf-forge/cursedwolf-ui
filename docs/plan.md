# Package plan

Status: steps 1 and 2 and the second set of components are built and tested. No app uses the package yet.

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

HTML, CSS and small scripts are the shared base when an app runs. React is only how the markup is written: the
build turns it into Rust and plain HTML, so no other app carries React. Plain pages render it with Preact, which adds about 12 KB when
compressed, components included.

| Layer | What it is | Used by |
|---|---|---|
| 1. Tokens and palettes | CSS custom properties | Everything |
| 2. Primitives | CSS classes on native elements | Everything |
| 3. Behaviours | JavaScript, only where the browser has no native answer | Everything |
| 4. Components for a framework | Typed markup over layers 1 to 3, written in React and built into Dioxus and `cw.js` | Everything |

These are the layers of the technology. What gets built from them is sorted into three tiers: primitives,
components and blocks. [AGENTS.md](../AGENTS.md) defines them, and `npm run lint` enforces them.

Running React everywhere would make plain pages carry it, and it would not nest inside Dioxus.

Each behaviour is a function that attaches to existing markup and returns a way to detach it. A custom
element is a thin shell around that function, and all three kinds of app use the element. Dioxus documents
rendering custom elements but
[not listening for their events](https://dioxuslabs.com/learn/0.7/essentials/ui/escape), so the crate
listens through its JavaScript bridge.

Dioxus support covers the web only. Using the crate needs no Node.

### Behaviour rules

- **Light DOM only.** Content stays in the page, so palettes, forms, labels and server rendering work
  normally.
- **The app owns its data and its elements.** A behaviour never adds, removes or reorders children that
  the app rendered. It reports what the person asked for, and the app re-renders or does nothing.
- **One writer per attribute.** Each component's notes list which attributes the app sets and which the
  behaviour sets, such as `aria-expanded` and `tabindex`. Never both, or a re-render undoes one of them.
- **Attach once, detach fully.** Removing the element leaves no listeners behind.
- **Paragraph-safe markup.** An element that may sit in a line of text is built from spans and buttons. The HTML
  parser moves a `div` out of a `p`, which breaks server-rendered pages and nothing else.
- **Useful before the script loads.** Content is readable and native controls work.
- **Say when it is ready.** The app sets `data-ready="true"` once it is listening. Until then the controls
  look unavailable and do nothing, so an early press is never silently lost.
- **Attribute values are words.** React writes `true` on a custom element as an empty attribute, so components
  send `"true"` and `"false"`.

## Tokens and palettes

A component uses only role tokens, never a raw colour.

| Group | Roles |
|---|---|
| Surfaces | `background`, `surface`, `surface-muted`, `raised` |
| Lines | `border` for decoration, `control-border` for the edge that identifies a control |
| Text | `text`, and `muted`, which placeholders use too |
| Accent | `accent`, `accent-hover`, `on-accent`, `accent-text` |
| Destructive action | `danger`, `danger-hover`, `on-danger`, `danger-text` |
| Status: `info`, `success`, `warning`, `error` | `-tint` for the background, `-text` for its text and icon |
| Interaction | `focus`, `hover`, `pressed`, `selected`, `backdrop` |
| Depth | `shadow-floating` |

- A palette is one CSS file that sets the base colours for light and dark. Hover, borders and similar are
  derived from them by shared formulas.
- `data-palette` on any element applies a palette to that part of the page. `data-theme` forces light or
  dark; without it the system setting applies. The two combine at any depth.
- Palettes change colour only. Spacing, type, radius and motion are shared tokens.
- Each app sets the saved palette and theme before first paint. The package provides the snippet.
- App-specific colours stay in the app: rating scales, search highlights, the wiki's "Important" alert.

**Starting palettes.** One neutral, from the colours the wiki and hub already share, plus Meal Roulette's
seven: Sunny kitchen, Warm, Fresh herb, Paprika, Paper and ink, Oven glow and Dusk rose. Meal Roulette's
saved palette names keep working.

**The seven failed [rule 5.4](rules.md#54-readable-in-every-palette) as they were.** Field borders had 1.6 to
2.1:1 and light placeholders 3.7 to 4.0:1. Shared formulas now give stronger borders and use `muted` for
placeholders. All eight pass in light and dark, measured in the browser.

## Components

What each app has today. **Shared** is a reusable component, **local** is a pattern inside one feature.

### First release

| Component | Meal Roulette | Wiki | Built on |
|---|---|---|---|
| Button, icon button, link button | Shared | Shared | `button`, `a` |
| Field, text input, textarea, search | Shared | Shared | Native controls |
| Checkbox | Shared | Shared | Native checkbox |
| Select | Shared, custom and searchable | Local, native | `select` |
| Segmented control | Local | Shared | Pressed buttons |
| Alert | Shared | Shared | `div` |
| Card, list row | Shared | None | `div`, `li`; the hub needs both |
| Collapsible | Shared | Local | `details` |
| Spinner, skeleton | Shared | Spinner local, skeleton shared | `span` |
| Empty state | Local | Shared | `div` |
| Visually hidden text | Shared style | Shared | `span` |
| Dialog, confirm dialog | Shared | Dialog shared | Native `dialog` |
| Menu | Shared, moves by Tab | Shared, moves by arrow keys | Native popover, arrow keys |
| Toast with an action | Shared, no action | Shared, with action | One live region |
| Reorderable list | Local, by buttons | Local, as a tree | See below |

Toast only shows the Undo button. Reversing the change, and history, belong to the app.

### Reorderable list

A flat list only. Its first real user is Meal Roulette's shopping categories, which already have ids and a
saved order.

- Moves by drag, by keyboard, and by "Move up" and "Move down".
- Reports `cw-reorder` with `itemId` and `beforeId` (`null` for the end). Ids, not positions, so a list that
  changed in the meantime is not misordered.
- Keeps no order of its own. If the app rejects a move, nothing moves and the app says why.
- One Tab stop per item. The arrow buttons are for tapping, and the handle shows which keys work.
- Holds focus on the moved item, announces its new place, and shows when a move is being saved.
- The plain-page example updates an array and renders from it.

The wiki's page tree, moving dinners between days and moving editor blocks are different operations and
stay in their apps.

### Second set (done)

Picked by counting what the apps already use.

| Primitive | Why |
|---|---|
| Badge | 11 Meal Roulette files use one |
| Shared icons | 26 Meal Roulette files. Lucide for all apps, as the wiki uses it already |
| Switch | Meal Roulette's rules and cadence. For settings that apply at once |
| Chip | Tags and rules in Meal Roulette |

| Component | Why |
|---|---|
| Searchable picker | 9 Meal Roulette files, and the wiki's page picker. The largest saving in typing |
| Number stepper | Servings and amounts, with no keyboard needed. Whole numbers only |
| Tick-off row | One action to tick off, and one to take it back. For the shopping list |
| Load state | Loading, failed with a retry, empty or the content. Most screens repeat this |

Differences from the pickers it would replace: Meal Roulette's marks a food as "New" and has a "Manage list"
row, and this has neither.

### Suggested next

Not agreed yet.

| Addition | Why |
|---|---|
| App shell | Top bar, sidebar and phone navigation. Every app draws its own |
| Palette and theme picker | Meal Roulette has both and the wiki has a theme. Would include remembering the choice |
| Save status | "Saving", "Saved", "Not saved, try again", for screens with no Save button |
| Inline edit | Press text to change it in place, with no dialog |
| Decimal amounts | Recipe amounts such as 1.5. Number fields take whole numbers only |
| Tabs | Two Meal Roulette screens |
| Text styles | Headings, body and links, so text matches between apps |
| Key hint | The wiki's shortcuts |
| Update banner | "A new version is ready", for the installed apps |

A table, toolbar, page tree, command palette, date picker and rating wait until a second app needs one. A
component joins when two apps need it, or one needs it and a second is planned.

## Conventions

- **Names:** classes and elements start with `cw-`, tokens with `--cw-`, events with `cw-`.
- **Variants** are data attributes, such as `data-variant="primary"`. State uses the native attribute
  where one exists: `disabled`, `aria-expanded`, `aria-busy`.
- **Same words everywhere:** a variant has the same name in CSS, React and Dioxus.
- **App overrides:** package styles sit in a CSS cascade layer, so an app's own CSS wins without
  `!important`.
- **No runtime dependencies** in layers 1 to 3. `cw.js` includes Preact for layer 4.
- **Done means:** an example page showing every state in plain HTML, short do and don't notes, and every
  automatic check in the rules that applies to it.
- **Migration notes** say when a component behaves differently from the one it replaces, such as Meal
  Roulette's menu gaining arrow keys.

## Repository and delivery

```
src/palettes/      one CSS file per palette, beside the shared src/tokens.css
src/primitives/    one folder per primitive: CSS
src/components/    one folder per component: CSS and behaviour
src/blocks/        one folder per block: layout CSS
src/behaviours/    scripts that several components share
react/             the components, in the same tiers. The only place their markup is written
dioxus/            Rust crate. Its components are built from react/
sample/            the page for trying everything, which is also the live demo
examples/          a plain page, a React app and a Dioxus app, used by the tests
tests/             browser tests, run against every example
docs/              rules, this plan
```

One repository and one version for all of it. Each GitHub release holds:

- **A packed npm file** (`npm pack`) with compiled JavaScript, types and CSS. React apps install it by its
  release address, pinned in their lockfile. This needs no npm organisation.
- **`cw.css`, `cw.js`, its types and the palettes** for plain pages, which keep their own copy.
- **The Dioxus crate** at the same tag, with the matching CSS and JavaScript inside it, so they cannot
  drift apart. The release builds those files and adds them to the tag. `main` does not hold them.

Merging a change that reaches the apps releases it, once its checks pass. The README says how it is numbered.

The repository has to be public before the first app adopts it. While it is private, the apps' Docker
builds would each need a GitHub token to download a release.

Moving to npm later changes only the address, except that an npm organisation cannot be renamed, so its
name is settled first.

Versions follow semver, so a change that breaks an app is always a new major version.

The example pages are both the documentation and the test pages.

## Order of work

1. **Prove the approach (done).** Tokens, the neutral and Sunny kitchen palettes, the contrast check, the button
   and the reorderable list, installed from a packed release into a plain page, a React app and a
   server-rendered Dioxus page.
2. **Build the rest of the first release (done)**, with all eight palettes and the example pages.
3. **Adopt gently.** The hub takes tokens, cards and links. The wiki takes one form and one dialog. Fix
   what that turns up.
4. **Release.** Then the wiki moves over a component at a time.
5. **Build what the Meal Roulette design still needs** from the suggestions.
6. **Meal Roulette's UX overhaul.**

### What the proof must show

The Dioxus list arrives already filled in the server's HTML, since a list added later would skip the risky
part. Then, in React and Dioxus:

- Each drag, tap or key move reaches the app exactly once, and the app's own data changes.
- It works whether the script loads before or after the app takes over the page, and a press made too early
  is either handled or visibly not ready.
- It survives a re-render, outside changes to the data, a rejected move, two lists on one page, and being
  removed and added again.
- Focus stays on the moved item, and the list the server sends matches the one Dioxus builds in the browser.
  Dioxus stays silent when the two differ, so the test compares them.

All of it passes with the custom element, in Microsoft Edge on Windows. Safari, Firefox and a real phone have
not been tried.

## Open questions

1. Organisation and npm name, needed before publishing to npm.
2. Which of our other plain pages could be the second plain-page user, besides the hub?
