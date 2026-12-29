# Cursed Wolf UI

Shared palettes, primitives and components for the Cursed Wolf apps, usable from plain HTML, React and
Dioxus.

Eight palettes and the components for a first release. No app uses it yet.

- [UX rules](docs/rules.md): how our apps should behave, and how to check it
- [Package plan](docs/plan.md): what gets built, how, and in what order

## Try it

Download `sample.html` from the latest [release](https://github.com/cursed-wolf-forge/cursedwolf-ui/releases)
and open it in a browser. It is one self-contained file. To see your own changes, run `npm install`, then open
`sample/index.html`.

### Buttons

![Buttons: primary, outline, quiet, danger, disabled and saving](docs/images/button.png)

### Form fields

![Text fields, select, search, segmented control, checkbox and textarea](docs/images/fields.png)

### Menu and toast

![An open menu, and a toast offering Undo](docs/images/menu-and-toast.png)

### Dialog

![A rename dialog over the page](docs/images/dialog.png)

### Searchable picker, stepper, switch and chips

![Typing "to" in a picker, a number stepper, two switches and three chips](docs/images/choosing.png)

### Tick-off list, load state and badges

![A shopping list with one item ticked, an empty state and five badges](docs/images/shopping-list.png)

### Alerts

![Info, success, warning and error alerts](docs/images/alerts.png)

### Cards, lists and waiting

![A card, a collapsible, a list, an empty state, a spinner and a skeleton](docs/images/layout.png)

### Reorderable list

![A list with one item being dragged between two others](docs/images/reorderable-list.png)

### Icons

![Every icon with its name](docs/images/icons.png)

### Palettes

![All eight palettes, each in light and dark](docs/images/palettes.png)

## What there is

Everything belongs to one of three tiers. [AGENTS.md](AGENTS.md) says how to choose one and how to add to it.
For a plain page, copy the markup from the sample page, which is built from the React components.

- A **primitive** is one native element with a look. It has no script.
- A **component** is one interaction, made from primitives and sometimes a script.
- A **block** is a section of a screen that does one whole job. It only lays out components and primitives.

`npm run lint` checks these tables against the code. Something that is only a class has no React or
Dioxus component, because one would add nothing.

### Primitives

| Folder | HTML | React and Dioxus | Use it for |
|---|---|---|---|
| `badge` | `.cw-badge` | | A short status, such as "Cooked". It cannot be pressed |
| `button` | `.cw-button`, `.cw-icon-button` | `Button`, `IconButton` | Doing something. At most one `primary` in view |
| `card` | `.cw-card` | | Grouping one thing, or a link to it |
| `checkbox` | `.cw-check` | `Checkbox` | A yes or no in a form that is saved later |
| `collapsible` | `.cw-collapsible` | | Hiding what is rarely needed |
| `icon` | `.cw-icon` | `Icon` | A picture beside words, or in an icon button |
| `input` | `.cw-input` | | The look of a text box. Use a field, which adds the label |
| `list` | `.cw-list`, `.cw-row` | | Several of the same thing |
| `skeleton` | `.cw-skeleton` | | Holding the place of content whose shape is known |
| `spinner` | `.cw-spinner` | `Spinner` | Waiting for content whose shape is not known |
| `switch` | `.cw-switch` | `Switch` | A setting that applies at once |
| `visually-hidden` | `.cw-visually-hidden` | | Words that are read out but not shown |

### Components

| Folder | HTML | React and Dioxus | Use it for |
|---|---|---|---|
| `alert` | `.cw-alert` | `Alert` | A message that stays, next to its cause |
| `chip` | `.cw-chip`, `.cw-chips` | `Chip`, `ToggleChip` | A tag that can be removed, or choices that are each on or off |
| `dialog` | `.cw-dialog` | `Dialog`, `ConfirmDialog` | A short task over the page. Confirm only what cannot be undone |
| `empty-state` | `.cw-empty`, `.cw-empty-title` | `EmptyState` | Nothing here yet, with the action that fills it |
| `field` | `.cw-field`, `.cw-field-note` | `TextField`, `TextArea`, `Select` | Text, or a choice of up to about seven |
| `load-state` | `.cw-loading` | `LoadState` | Anything that loads: loading, failed, empty or ready |
| `menu` | `<cw-menu>`, `.cw-menu`, `.cw-menu-item` | `Menu`, `MenuItem`, `MenuSeparator` | Actions that are used less often |
| `number-stepper` | `<cw-stepper>` | `NumberStepper` | A small whole number that is nudged up and down |
| `picker` | `<cw-picker>`, `.cw-picker-list` | `Picker` | A choice from more than about seven, by typing |
| `search-field` | `.cw-search` | `SearchField` | Filtering what is on screen |
| `segmented-control` | `.cw-segmented` | `SegmentedControl` | Switching between two to four views |
| `sortable-list` | `<cw-sortable>` | `SortableList` | A list that people put in order |
| `tick-row` | `.cw-tick-row` | `TickRow` | A list that is ticked off, such as shopping |
| `toast` | `CursedWolf.showToast({ text, action })` | `showToast`, `show_toast` | Saying what just happened, with Undo |

### Blocks

| Folder | HTML | React and Dioxus | Use it for |
|---|---|---|---|

None yet.

## Use it

Load `palettes.css` for all eight palettes, or one file from `palettes/`. Set `data-palette` on any element to
use a palette inside it: `neutral`, `sunny`, `warm`, `herb`, `paprika`, `paper`, `oven` or `dusk`. Set
`data-theme` to `light` or `dark` to force a theme. Without them you get the neutral palette and the system's
theme.

The list never reorders itself. It says what was asked for, and the app changes its own data and renders
again. To refuse a move, do nothing.

### Plain HTML

```html
<link rel="stylesheet" href="cw.css" />
<link rel="stylesheet" href="palettes.css" />
<script src="cw.js"></script>

<button type="button" class="cw-button" data-variant="primary">Keep week</button>
<cw-sortable id="categories"></cw-sortable>

<script>
  let items = [{ id: 'dairy', label: 'Dairy' }, { id: 'bakery', label: 'Bakery' }];
  const list = document.getElementById('categories');
  const render = () => CursedWolf.renderSortable(list, { label: 'Categories', items });
  list.addEventListener('cw-reorder', ({ detail }) => {
    items = CursedWolf.applyReorder(items, detail);
    render();
  });
  render();
  list.dataset.ready = 'true';
</script>
```

### React

```tsx
import 'cursedwolf-ui/cw.css';
import { applyReorder, Button, SortableList } from 'cursedwolf-ui/react';

<Button variant="primary" busy={saving} onClick={save}>Keep week</Button>
<SortableList
  label="Categories"
  items={items}
  onReorder={(move) => setItems((items) => applyReorder(items, move))}
/>
```

### Dioxus

```rust
use cursedwolf_ui::{Button, ButtonVariant, CursedWolfAssets, Reorder, SortableList};

CursedWolfAssets {} // once, at the root
Button { variant: ButtonVariant::Primary, busy: saving(), onclick: save, "Keep week" }
SortableList {
    label: "Categories",
    items: items(),
    on_reorder: move |change: Reorder| change.apply(&mut items.write()),
}
```

### Undo

Prefer doing it and offering Undo over asking first. `showToast` resolves to true if its action was pressed:

```js
setDinner(next);
if (await showToast({ text: 'Dinner swapped', action: 'Undo' })) setDinner(previous);
```

```rust
show_toast(Toast::new("Dinner swapped").action("Undo", move || dinner.set(previous)));
```

In Dioxus the action can run after the component that showed it has gone, so it may only use signals that
live longer, such as the page's.

### Dialogs

In React and Dioxus, render a dialog to open it and stop rendering it in `onClose`. Its contents are already
a form, so a submit button and Enter both run `onSubmit`. While `busy`, it cannot be closed. Once something is
typed, a press outside no longer closes it.

Use `data-cw-autofocus` on the control to start on, and `data-cw-close` on a button that closes it. Place a
dialog outside any `<p>`: the HTML parser moves it out of one, which breaks server rendering.

### Choosing from a list

Up to about seven choices, use a `Select` or `SegmentedControl`. For more, use a `Picker`: type part of a name
and press Enter. Names that start with what was typed come first for Enter, and accents do not matter.

```tsx
<Picker label="Food" options={foods} value={food} onChange={setFood} onCreate={addFood} />
```

`onCreate` offers to add a name that is not there: add it to `options` and set `value` to it. With `optional`
the field can be emptied. On a plain page, listen for `cw-pick` and `cw-create`, then mark the chosen option
`aria-selected="true"`.

### Icons

The names are in [`icons.json`](icons.json), beside the name each has in [Lucide](https://lucide.dev/icons).
To add one, add a line there and run `npm run build`.

### Good to know

- Use a switch for a setting that applies at once, and a checkbox inside a form that is saved later.
- While refreshing something already on screen, leave `LoadState` ready so the content stays put.
- For a number people nudge up and down, use a stepper. For any other whole number, put `inputmode="numeric"` and `data-cw-digits` on the field. Nothing but digits can be
  typed, and pasting keeps only the digits.
- A toast behind an open dialog cannot be pressed or read out. Inside a dialog, show an `Alert`.
- The package's styles are in the `cw` cascade layer, so any style an app writes outside a layer wins. That
  includes resets such as `button { color: inherit }`: put those in a layer that comes before `cw`.
- While saving, set `busy`. A busy button or list ignores input.
- The list scrolls the page when an item is dragged to the edge of the screen. It does not yet scroll a
  smaller scrolling box around it.

## Work on it

Needs Node 24.15 or later and, for the Dioxus parts, Rust with `dx` 0.7.10.

```sh
npm install          # also builds everything and turns on the commit hooks
npm run build        # dist/, the Dioxus crate's built files and the sample page
npm run check        # types, lint rules and structure. Fix everything it reports
npm run examples     # packs a release and installs it into the React example
(cd examples/dioxus && dx build --web --fullstack --release)
npm test             # every example, in Microsoft Edge. Set CW_BROWSER=chrome for Chrome
npm run screenshots  # the pictures above
```

Each component is written once, in `react/`, with its CSS and script in `src/`. The build makes the rest, and
none of it is in Git: `dist/`, `sample/index.html`, `dioxus/assets/`, `dioxus/src/components.rs`, the markup
that `renderSortable` uses and the two lists of icon names. In `dioxus/src/`, only toasts, the event bridge
and `Reorder::apply` are written by hand.

### Release

1. On a branch, run `npm version minor --no-git-tag-version`, or `patch` if nothing breaks. It also updates
   the crate.
2. Open a pull request and merge it.

Once its checks pass on `main`, GitHub Actions publishes that version. A version that already has a tag is
left alone, so other merges publish nothing. The tag also holds the built files, so a Dioxus app needs no
Node:

```toml
cursedwolf-ui = { git = "https://github.com/cursed-wolf-forge/cursedwolf-ui", tag = "v0.1.0" }
```
