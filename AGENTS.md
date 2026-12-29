# AGENTS.md

Instructions for agents and people. This library gives every Cursed Wolf app the same look and behaviour, in
plain HTML, React and Dioxus. Read `docs/rules.md` before changing how something behaves.

## Before you start

1. Never commit to `main`. Make a branch, and open a pull request.
2. Look in the README tables for something that already does the job. Use or extend it before adding more.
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
3. `dioxus/src/blocks/record_bar.rs`, exported from `dioxus/src/blocks/mod.rs`.
4. A row in the README table, which says when to use it.
5. An example of every state in `sample/template.html`.
6. Tests in `tests/` for what it does, by mouse, touch and keyboard.

Something that is only a class needs no wrapper, so skip steps 2 and 3.

## Conventions

- Use `--cw-` tokens for colour, font, radius, shadow, opacity and gap. If none fits, add one to
  `src/tokens.css`.
- A variant is a data attribute, such as `data-variant="primary"`. State uses the native attribute, such as
  `disabled` or `aria-expanded`.
- A component's script is a function that attaches to existing markup and returns a way to detach it.
  `docs/plan.md` has the behaviour rules.
- Scripts that several components share are in `src/behaviours/`.
- Named exports only.
- Comment only on what the code cannot say.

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
- Pull requests are squash merged, once every check passes.
- Do not commit built files. The README says which they are.
- Change the version only to make a release.
