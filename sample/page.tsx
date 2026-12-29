import { readdirSync, readFileSync } from 'node:fs';
import type { ReactNode } from 'react';
import {
  Alert,
  Button,
  Checkbox,
  Chip,
  ConfirmDialog,
  Dialog,
  EmptyState,
  Icon,
  IconButton,
  type IconName,
  type Load,
  LoadState,
  Menu,
  MenuItem,
  MenuSeparator,
  NumberStepper,
  Picker,
  SearchField,
  SegmentedControl,
  SortableList,
  Spinner,
  Switch,
  TextArea,
  TextField,
  TickRow,
  ToggleChip,
} from '../react/index.ts';

// The page is plain HTML once it is built, and the script in template.html makes it work.
const ignore = () => {};

/** Each palette's file starts with its name. */
const PALETTES = readdirSync('src/palettes').map((file) => ({
  value: file.replace('.css', ''),
  label: readFileSync(`src/palettes/${file}`, 'utf8').match(/^\/\* ([^.]+)\./)?.[1] ?? file,
}));
const ICONS = Object.keys(JSON.parse(readFileSync('icons.json', 'utf8'))) as IconName[];
const SWATCHES = ['background', 'surface', 'raised', 'accent', 'danger', 'muted', 'text'];
const LOADS: Load[] = ['empty', 'loading', 'failed', 'ready'];

const toChoices = (...labels: string[]) => labels.map((label) => ({ value: label.toLowerCase(), label }));
const toOption = (label: string, detail?: string) => ({ value: label.toLowerCase().replaceAll(' ', '-'), label, detail });
const INGREDIENTS = [
  toOption('Onion'),
  toOption('Spring onion', 'bunch'),
  toOption('Garlic', 'bulb'),
  toOption('Carrot'),
  toOption('Potato', 'kg'),
  toOption('Basil', 'bunch'),
  toOption('Milk', 'litre'),
  toOption('Butter', 'block'),
  toOption('Crème fraîche', 'tub'),
  toOption('Cheddar', 'block'),
  toOption('Eggs', 'dozen'),
  toOption('Rice', 'kg'),
  toOption('Pasta', 'packet'),
  toOption('Chickpeas', 'tin'),
  toOption('Tinned tomatoes', 'tin'),
  toOption('Tortillas', 'packet'),
];

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id}>
      <h2 id={id}>{title}</h2>
      {children}
    </section>
  );
}

export const markup = (
  <>
    <main>
      <header className="side">
        <h1>Cursed Wolf UI</h1>
        <p className="note">
          Every palette and component so far. This is the plain HTML version; the React and Dioxus versions use the same
          styles and behaviour.
        </p>
        <div className="settings">
          <Picker label="Palette" value="neutral" options={PALETTES} onChange={ignore} />
          <div className="cw-field" id="theme">
            <span>Theme</span>
            <SegmentedControl label="Theme" value="system" choices={toChoices('System', 'Light', 'Dark')} onChange={ignore} />
          </div>
        </div>
      </header>

      <Section id="buttons" title="Button">
        <div className="row">
          <Button variant="primary">Keep week</Button>
          <Button>Swap dinner</Button>
          <Button variant="quiet">Not now</Button>
          <Button variant="danger">Delete recipe</Button>
          <IconButton label="Edit recipe">
            <Icon name="edit" />
          </IconButton>
          <IconButton label="Edit locked recipe" disabled>
            <Icon name="edit" />
          </IconButton>
        </div>
        <div className="row">
          <Button variant="primary" disabled>
            Unavailable
          </Button>
          <Button busy>Saving</Button>
          <a className="cw-button" href="#buttons">
            A link
          </a>
          <Button>Save (takes 2 seconds)</Button>
          <span className="note" id="saves" role="status">
            Saved 0 times
          </span>
        </div>
        <p className="note">Press Save twice quickly. A busy button ignores the second press, so it only saves once.</p>
      </Section>

      <Section id="sortable" title="Reorderable list">
        <p className="note">
          Drag the dots, press the arrows, or focus the dots and use the Up, Down, Home and End keys. Escape cancels a
          drag.
        </p>
        <div className="try">
          <div id="categories">
            <SortableList label="Shopping categories" items={toChoices('Dairy').map(({ value, label }) => ({ id: value, label }))} onReorder={ignore} />
          </div>
          <div className="side">
            <h3>Try to break it</h3>
            <div>
              <Checkbox label="Refuse every move" checked={false} onChange={ignore} />
              <Checkbox label="Take 1 second to save" checked={false} onChange={ignore} />
            </div>
            <div className="row">
              <Button>Add an item</Button>
              <Button variant="quiet">Start again</Button>
            </div>
            <h3 id="told">What the app was told</h3>
            <p className="log" id="log" aria-labelledby="told">
              Nothing yet. Move something.
            </p>
          </div>
        </div>
      </Section>

      <Section id="fields" title="Form fields">
        <div className="try">
          <div className="side">
            <TextField label="Recipe name" value="" placeholder="Pasta bake" hint="Shown on the shopping list" onChange={ignore} />
            <TextField label="Serves" value="0" inputMode="numeric" data-cw-digits="" error="Enter 1 or more" onChange={ignore} />
            <Picker label="Sort by" searchable={false} value="name" options={toChoices('Name', 'Newest', 'Quickest')} onChange={ignore} />
          </div>
          <div className="side">
            <SearchField label="Search recipes" placeholder="Search recipes" value="" onChange={ignore} />
            <SegmentedControl label="View" value="week" choices={toChoices('Week', 'Month', 'List')} onChange={ignore} />
            <Checkbox label="Show cooked meals" checked onChange={ignore} />
            <TextArea label="Notes" placeholder="Grows as you type" value="" onChange={ignore} />
          </div>
        </div>
      </Section>

      <Section id="choosing" title="Searchable picker, stepper and switch">
        <p className="note">
          Type "on" and press Enter for Onion. "creme" finds Crème fraîche. Type something new to add it. The number can
          be typed, stepped with the buttons, or changed with the Up and Down keys.
        </p>
        <div className="try">
          <div className="side">
            <Picker
              label="Ingredient"
              optional
              placeholder="Search or add"
              options={INGREDIENTS}
              value={null}
              onChange={ignore}
              onCreate={ignore}
            />
            <NumberStepper label="Servings" value={4} min={1} max={12} onChange={ignore} />
          </div>
          <div className="side">
            <div className="cw-card">
              <Switch label="Remind me to defrost" checked onChange={ignore} />
              <Switch label="Skip weekends" checked={false} onChange={ignore} />
            </div>
            <div className="cw-chips">
              <ToggleChip label="Quick" checked onChange={ignore} />
              <ToggleChip label="Freezes well" checked={false} onChange={ignore} />
              <Chip label="Vegetarian" onRemove={ignore} />
            </div>
          </div>
        </div>
      </Section>

      <Section id="shopping-list" title="Tick-off list, load state and badges">
        <div className="try">
          <div className="side">
            <p className="note">
              Press anywhere on a row.<span className="cw-visually-hidden"> This sentence is only read out.</span>
            </p>
            <ul className="cw-list">
              <li>
                <TickRow label="Milk" detail="2 litres" checked onChange={ignore} />
              </li>
              <li>
                <TickRow label="Onions" detail="4" checked={false} onChange={ignore} />
              </li>
              <li>
                <TickRow label="Tortillas" detail="1 packet" checked={false} onChange={ignore} />
              </li>
            </ul>
          </div>
          <div className="side">
            <p className="note">The first try fails on purpose.</p>
            <div className="cw-card" id="offers" />
            <div className="row">
              <span className="cw-badge">Draft</span>
              <span className="cw-badge" data-tone="info">
                Planned
              </span>
              <span className="cw-badge" data-tone="success">
                <Icon name="check" />
                Cooked
              </span>
              <span className="cw-badge" data-tone="warning">
                Use soon
              </span>
              <span className="cw-badge" data-tone="error">
                Out of date
              </span>
            </div>
          </div>
        </div>
        {LOADS.map((state) => (
          <template key={state} id={`offers-${state}`}>
            <LoadState
              state={state}
              loadingLabel="Finding recipes"
              error="Could not load recipes. Check your connection."
              onRetry={ignore}
              empty={<EmptyState title="No recipes found yet" action={<Button>Find recipes</Button>} />}
            >
              <p>Chickpea curry, fish tacos and pasta bake.</p>
            </LoadState>
          </template>
        ))}
      </Section>

      <Section id="overlays" title="Menu, dialog and toast">
        <p className="note">
          Everything here works by keyboard, and focus goes back to where it was. Type in the rename dialog, then press
          outside it: your typing is kept.
        </p>
        <ul className="cw-list">
          <li>
            <div className="cw-row">
              <span className="cw-row-text">
                <span id="dinner">Pasta bake</span>
                <small>Tuesday, serves 4</small>
              </span>
              <Menu label="Dinner actions">
                <MenuItem onSelect={ignore}>Rename</MenuItem>
                <MenuItem onSelect={ignore}>Swap for another</MenuItem>
                <MenuItem disabled onSelect={ignore}>
                  Share
                </MenuItem>
                <MenuSeparator />
                <MenuItem variant="danger" onSelect={ignore}>
                  Delete
                </MenuItem>
              </Menu>
            </div>
          </li>
        </ul>
        <div className="row">
          <Button>Show a message</Button>
          <Button>Show a success</Button>
          <Button>Show an error</Button>
        </div>
      </Section>

      <Section id="alerts" title="Alerts">
        <div className="side">
          <Alert>Pick dinners for the week, and the shopping list fills itself in.</Alert>
          <Alert tone="success">This week is planned.</Alert>
          <Alert tone="warning">Two dinners need basil, and only one bunch is on the list.</Alert>
          <Alert tone="error" action={<Button>Try again</Button>}>
            Not saved. Check your connection.
          </Alert>
        </div>
      </Section>

      <Section id="layout" title="Cards, lists and waiting">
        <div className="try">
          <div className="side">
            <a className="cw-card" href="#layout">
              <h3>Meal Roulette</h3>A card that is a link
            </a>
            <div className="cw-card">
              <details className="cw-collapsible">
                <summary>
                  <Icon name="chevron" />
                  Rarely used options
                </summary>
                <p>Hidden until someone wants them.</p>
              </details>
            </div>
            <ul className="cw-list">
              <li>
                <a className="cw-row" href="#layout">
                  <span className="cw-row-text">
                    Chickpea curry<small>30 minutes</small>
                  </span>
                </a>
              </li>
              <li>
                <a className="cw-row" href="#layout">
                  <span className="cw-row-text">
                    Fish tacos<small>25 minutes</small>
                  </span>
                </a>
              </li>
            </ul>
          </div>
          <div className="side">
            <div className="cw-card">
              <EmptyState title="No dinners yet" action={<Button>Roll a week</Button>}>
                Roll a week, then swap anything you don't fancy.
              </EmptyState>
            </div>
            <div className="cw-card side">
              <Spinner label="Finding recipes" />
              <span className="cw-skeleton" style={{ width: '60%' }} />
              <span className="cw-skeleton" />
              <span className="cw-skeleton" style={{ width: '80%' }} />
            </div>
          </div>
        </div>
      </Section>

      <Section id="icons" title="Icons">
        <ul className="icons">
          {ICONS.map((name) => (
            <li key={name}>
              <Icon name={name} />
              {name}
            </li>
          ))}
        </ul>
      </Section>

      <Section id="palettes" title="Palettes side by side">
        <p className="note">Each card sets its own palette and theme, and everything inside follows.</p>
        <div className="palettes" id="cards">
          {PALETTES.flatMap(({ value, label }) =>
            ['light', 'dark'].map((theme) => (
              <article key={`${value}-${theme}`} className="palette" data-palette={value} data-theme={theme}>
                <h3>
                  {label}, {theme}
                </h3>
                <div className="swatches" aria-hidden="true">
                  {SWATCHES.map((role) => (
                    <span key={role} style={{ background: `var(--cw-${role})` }} />
                  ))}
                </div>
                <p>
                  Quiet text, and <strong>accent text</strong>.
                </p>
                <div className="row">
                  <Button variant="primary">Primary</Button>
                  <Button>Secondary</Button>
                  <Button variant="danger">Delete</Button>
                </div>
              </article>
            )),
          )}
        </div>
      </Section>
    </main>

    <template id="rename">
      <Dialog
        title="Rename dinner"
        onClose={ignore}
        footer={
          <Button submit variant="primary">
            Rename
          </Button>
        }
      >
        <TextField label="Name" value="" required data-cw-autofocus="" onChange={ignore} />
      </Dialog>
    </template>
    <template id="delete">
      <ConfirmDialog
        title="Delete Pasta bake?"
        confirmLabel="Delete recipe"
        cancelLabel="Keep recipe"
        onConfirm={ignore}
        onClose={ignore}
      >
        It comes off this week's plan and the shopping list.
      </ConfirmDialog>
    </template>
  </>
);
