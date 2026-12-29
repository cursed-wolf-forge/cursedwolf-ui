# Cursed Wolf UI

Shared palettes, primitives and components for the Cursed Wolf apps. Each is written once and works in plain
HTML, React and Dioxus.

**[Open the live demo](https://cursed-wolf-forge.github.io/cursedwolf-ui/)** to use every component, in any
palette, light or dark.

- [UX rules](docs/rules.md): how our apps should behave, and how to check it
- [Package plan](docs/plan.md): what gets built, how, and in what order
- [AGENTS.md](AGENTS.md): how to change this library, for people and agents

How to use a component is written on the component, in [`react/`](react) or
[`src/`](src). Editors show it as you type.

## Use it

Replace `X.Y.Z` with the [newest release](https://github.com/cursed-wolf-forge/cursedwolf-ui/releases/latest).

### Plain HTML

Download `cw.css`, `palettes.css` and `cw.js` from the release, and put them beside your page. There is nothing
to build, and it works on a page opened straight from disk.

```html
<link rel="stylesheet" href="cw.css" />
<link rel="stylesheet" href="palettes.css" />
<script src="cw.js"></script>
<div id="app"></div>

<script>
  const { applyReorder, Button, h, render, showToast, SortableList } = CursedWolf;
  let items = [{ id: 'dairy', label: 'Dairy' }, { id: 'bakery', label: 'Bakery' }];

  function update() {
    render(
      h('div', null,
        h(SortableList, { label: 'Categories', items, onReorder: (move) => { items = applyReorder(items, move); update(); } }),
        h(Button, { variant: 'primary', onClick: () => showToast({ text: 'Saved' }) }, 'Save'),
      ),
      document.getElementById('app'),
    );
  }
  update();
</script>
```

`h(Component, props, ...children)` makes a component, with the same names and props as React. `render` shows it.
After your data changes, call `render` again. [`examples/plain`](examples/plain) is a whole app made this way.

- **TypeScript:** download `cw.d.ts` too, and add it to `include` in `tsconfig.json`.
- **Content Security Policy:** `style-src` and `script-src` both need `'self'`.

### React

npm 12 and later refuse packages from a web address unless the app allows it, so put this in its `.npmrc`. Copy
that file into a Docker build before `npm ci`.

```ini
allow-remote=root
```

```sh
npm install https://github.com/cursed-wolf-forge/cursedwolf-ui/releases/download/vX.Y.Z/cursedwolf-ui-X.Y.Z.tgz
```

```tsx
import 'cursedwolf-ui/cw.css';
import 'cursedwolf-ui/palettes.css';
import { applyReorder, Button, SortableList } from 'cursedwolf-ui/react';

<Button variant="primary" busy={saving} onClick={save}>Save</Button>
<SortableList
  label="Categories"
  items={items}
  onReorder={(move) => setItems((items) => applyReorder(items, move))}
/>
```

### Dioxus

```toml
cursedwolf-ui = { git = "https://github.com/cursed-wolf-forge/cursedwolf-ui", tag = "vX.Y.Z" }
```

```rust
use cursedwolf_ui::{apply_reorder, Button, ButtonVariant, CursedWolfAssets, SortableList};

CursedWolfAssets {} // once, at the root
Button { variant: ButtonVariant::Primary, busy: saving(), onclick: save, "Save" }
SortableList {
    label: "Categories",
    items: items(),
    on_reorder: move |change| {
        let next = apply_reorder(items(), change);
        items.set(next);
    },
}
```

### Palettes and your own styles

Set `data-palette` on any element to use a palette inside it, and `data-theme` to `light` or `dark` to force a
theme. Without them you get the neutral palette and the system's theme. The demo lists the palettes.

Our styles are in the `cw` cascade layer, so any style your app writes outside a layer wins. If that spoils our
components, such as with `button { ... }`, put yours in a layer that comes first:
`@layer app, cw; @layer app { button { ... } }`.

## Work on it

Needs Node 24.15 or later and, for the Dioxus parts, Rust with `dx` 0.7.10. Read [AGENTS.md](AGENTS.md) first.

```sh
npm install          # also builds everything and turns on the commit hooks
npm run build        # then open sample/index.html, which is the demo page
npm run check        # fix everything it reports
npm run examples     # packs a release and installs it into the React example
(cd examples/dioxus && dx build --web --fullstack --release)
npm test             # every example, in Microsoft Edge. Set CW_BROWSER=chrome for Chrome
```

Merging a pull request releases it, once the checks pass on `main`. Its title decides the version.
