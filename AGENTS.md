# AGENTS.md

Instructions for agents and people. This library gives every Cursed Wolf app the same look and behaviour, in
plain HTML, React and Dioxus. Each component is written once, in React, and `npm run build` makes the
Dioxus and plain HTML versions from it. Read `docs/rules.md` before changing how something behaves.

## Before you start

1. Never commit to `main`. Make a branch named `type/what-changes`, such as `feat/record-bar`, and open a pull
   request. The types are the ones that pull request titles use.
2. Look in `src/`, `react/` and the sample page for something that already does the job. Use or extend it before adding more.
3. Run `npm install` once. It builds everything and turns on the commit hooks.

## Which tier?

Take the first answer that fits.

| Question | Tier |
|---|---|
| Does it fetch, save, route, or belong to one app? | None. It stays in that app |
| Is it one native element with a look, using nothing but `Icon`, with no script? | `primitives` |
| Is it one interaction, such as picking, confirming or typing? | `components` |
| Is it a section of a screen that does one whole job with several components? | `blocks` |

| | May use | Script | Its CSS |
|---|---|---|---|
| Primitive | Tokens, `Icon` | No | Any look, from tokens |
| Component | Primitives, other components | Yes | Any look, from tokens |
| Block | Primitives, components | No | Layout only: no colour, font, border or shadow |

- If a primitive needs a button or a script, it is a component.
- If a block needs a new look or a script, build that part as a component first.
- A block takes its data as props and reports what the person did. It never loads or stores anything.
- Add something when two apps need it, or one needs it and a second is planned.

## Add or change an item

Each item has the same name everywhere, in kebab-case. For `record-bar` in `blocks`:

1. `src/blocks/record-bar/record-bar.css`, with every class starting `cw-record-bar`.
2. `react/blocks/record-bar.tsx`, exported from `react/index.ts`.
3. A comment just above the component, which says what it is for and anything a person using it must know. If it
   is only a class, that comment is the first line of its CSS.
4. An example of every state in `sample/page.tsx`.
5. Tests in `tests/` for what it does, by mouse, touch and keyboard.

Something that is only a class needs no React component, so skip step 2.

## Write React that can become Rust

`build-dioxus.mjs` turns each file in `react/` into Rust. It stops at anything it does not know, and names the
line. So a component only describes markup:

- Props are text, whole numbers, booleans, named sets of words, lists, `ReactNode` and handlers.
- The body is `const`, an early `return` and a `return`. The only hooks are `useId` and `useReady`.
- Markup may use `&&`, `? :`, `.map()`, `.find()?.field`, comparisons and template text.
- A handler only calls props, such as `(event) => onChange(event.target.value)`.
- Everything else, such as what is typed so far, goes in the component's script, which every app runs.

If a component needs something new, first see whether its script can do it. Teach `build-dioxus.mjs` only
when it cannot. Never edit `dioxus/src/components.rs`: it is built.

## Conventions

- Use `--cw-` tokens for colour, font, radius, shadow, opacity and gap. If none fits, add one to
  `src/tokens.css`.
- A variant is a data attribute, such as `data-variant="primary"`. State uses the native attribute, such as
  `disabled` or `aria-expanded`.
- Named exports only.
- To add an icon, add a line to `icons.json`: our name, then its name in [Lucide](https://lucide.dev/icons).
- Do not list components, their props or how to use them in the README. That goes on the component.
- Comment only on what the code cannot say.

## Write a component's script

A script is a function that attaches to existing markup and returns a way to detach it, leaving no listeners
behind. Scripts that several components share are in `src/behaviours/`.

- **Light DOM only**, so palettes, forms, labels and server rendering work normally.
- **The app owns its data and its elements.** Never add, remove or reorder what the app rendered. Report what the
  person asked for with a `cw-` event, and the app renders again or does nothing.
- **One writer per attribute.** Say in the script's comment which attributes the app sets and which the script sets.
  If both write one, a re-render undoes it.
- **Useful before the script loads.** Content is readable and native controls work. A control that needs the script
  looks unavailable until it is ready.
- **Attribute values are words**, such as `"true"`. React writes `true` on a custom element as an empty attribute.
- **Paragraph-safe markup.** Build anything that may sit in a line of text from spans and buttons. The HTML parser
  moves a `div` out of a `p`, which breaks server rendering.

## Check your work

```sh
npm run check   # types, lint and structure
npm run build   # then open sample/index.html and look at it
npm test        # needs the examples built first: see the README
```

Fix the cause of every failure. Do not weaken a rule, remove a test or skip a hook to get past it. If a rule
is wrong about one line, turn it off for that line and say why in the same comment. To change a rule itself,
ask the person you work for, and give it its own pull request.

## Pull requests

- One change each. The title becomes the commit on `main` and a line of the release notes, so write it as
  `feat: add a record bar`. Use `!` for a change that breaks an app, such as `feat!: rename the chip classes`.
- Fill in `.github/pull_request_template.md`, in 200 words at most, with 60 for the summary. List every component
  you changed under Added or Modified. Check it before you open the pull request:
  `node check-pr.mjs "feat: add a record bar" body.md`.
- Pull requests are squash merged, once every check passes.
- Do not commit built files. `.gitignore` lists them.
- The title decides the release that merging makes: `feat` is minor, `fix` and `perf` are patch, and a `!` on any of
  them is major, for a change that an app has to act on. Anything that alters what apps get must use one of these.
  The other types release nothing. The `description` check says which version it will be.
- Leave the version at 0.0.0. The release sets it.
