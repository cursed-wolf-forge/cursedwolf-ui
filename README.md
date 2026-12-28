# Cursed Wolf UI

Shared palettes, primitives and components for the Cursed Wolf apps, usable from plain HTML, React and
Dioxus.

Eight palettes and the components for a first release. No app uses it yet.

- [UX rules](docs/rules.md): how our apps should behave, and how to check it
- [Package plan](docs/plan.md): what gets built, how, and in what order

## Try it

Open [`sample/index.html`](sample/index.html) in a browser. It is one self-contained file, so it needs no
install and no server. GitHub cannot run it, so download it or clone the repository first.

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

**Primitives** are single elements that only look right. **Components** combine primitives, or bring
behaviour.

| Primitive | HTML | React and Dioxus |
|---|---|---|
| Button, icon button | `.cw-button`, `.cw-icon-button` | `Button`, `IconButton` |
| Icon | `.cw-icon[data-icon]` | `Icon` |
| Checkbox | `.cw-check` | `Checkbox` |
| Switch | `.cw-switch` | `Switch` |
| Chip | `.cw-chip`, with `aria-pressed` if it can be on or off | `Chip`, `ToggleChip` |
| Badge | `.cw-badge[data-tone]` | Use the class |
| Spinner | `.cw-spinner` | `Spinner` |
| Skeleton, visually hidden text | `.cw-skeleton`, `.cw-visually-hidden` | Use the class |
| Card, list and row | `.cw-card`, `.cw-list`, `.cw-row` | Use the class |
| Collapsible | `details.cw-collapsible` | Use the class |

| Component | HTML | React and Dioxus |
|---|---|---|
| Fields | `.cw-field` around a label and `.cw-input` | `TextField`, `TextArea`, `Select` |
| Number stepper | `<cw-stepper>` | `NumberStepper` |
| Searchable picker | `<cw-picker>` | `Picker` |
| Search field | `.cw-search` | `SearchField` |
| Segmented control | `.cw-segmented` | `SegmentedControl` |
| Tick-off row | `.cw-row.cw-tick-row` | `TickRow` |
| Load state | Show one of `.cw-loading`, `.cw-alert`, `.cw-empty` or the content | `LoadState` |
| Alert, empty state | `.cw-alert`, `.cw-empty` | `Alert`, `EmptyState` |
| Dialog | `dialog.cw-dialog`, `CursedWolf.openDialog(dialog)` | `Dialog`, `ConfirmDialog` |
| Menu | `<cw-menu>` | `Menu`, `MenuItem`, `MenuSeparator` |
| Toast | `CursedWolf.showToast({ text, action })` | `showToast`, `show_toast` |
| Reorderable list | `<cw-sortable>` | `SortableList` |

Something that is only a class has no wrapper, because a wrapper would add nothing. The markup for each is in
[`sample/template.html`](sample/template.html).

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

Needs Node 24 and, for the Dioxus parts, Rust with `dx` 0.7.10.

```sh
npm install
npm run build        # dist/, the Dioxus crate's copy of the assets, and the sample page
npm run examples     # packs a release and installs it into the React example
(cd examples/dioxus && dx build --web --fullstack --release)
npm test             # every example, in Microsoft Edge. Set CW_BROWSER=chrome for Chrome
npm run screenshots  # the pictures above
```

`sample/index.html`, `dioxus/assets/`, `icon.css` and the two lists of icon names are built files. They are committed so the sample opens straight
away and the crate works without Node. Change `sample/template.html`, `src/` and `icons.json` instead.
