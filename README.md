# Cursed Wolf UI

Shared palettes, primitives and components for the Cursed Wolf apps, usable from plain HTML, React and
Dioxus.

This is the proof of the approach: two palettes, a button and a reorderable list.

- [UX rules](docs/rules.md): how our apps should behave, and how to check it
- [Package plan](docs/plan.md): what gets built, how, and in what order

## Try it

Open [`sample/index.html`](sample/index.html) in a browser. It is one self-contained file, so it needs no
install and no server. GitHub cannot run it, so download it or clone the repository first.

### Button

![Buttons: primary, outline, quiet, danger, disabled and saving](docs/images/button.png)

### Reorderable list

![A list with one item being dragged between two others](docs/images/reorderable-list.png)

### Palettes

![The neutral and Sunny kitchen palettes, each in light and dark](docs/images/palettes.png)

## Use it

Set `data-palette="sunny"` on any element to use that palette inside it, and `data-theme="light"` or
`"dark"` to force a theme. Without them you get the neutral palette and the system's theme.

The list never reorders itself. It says what was asked for, and the app changes its own data and renders
again. To refuse a move, do nothing.

### Plain HTML

```html
<link rel="stylesheet" href="cw.css" />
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

### Good to know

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

`sample/index.html` and `dioxus/assets/` are built files. They are committed so the sample opens straight
away and the crate works without Node. Change `sample/template.html` and `src/` instead.
