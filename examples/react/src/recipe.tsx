import {
  Alert,
  Button,
  Checkbox,
  ConfirmDialog,
  Dialog,
  EmptyState,
  Menu,
  MenuItem,
  MenuSeparator,
  SearchField,
  SegmentedControl,
  Select,
  showToast,
  TextArea,
  TextField,
} from 'cursedwolf-ui/react';
import { useState } from 'react';

const SORTS = [
  { value: 'name', label: 'Name' },
  { value: 'newest', label: 'Newest' },
] as const;
const VIEWS = [
  { value: 'list', label: 'List' },
  { value: 'grid', label: 'Grid' },
] as const;
type Sort = (typeof SORTS)[number]['value'];
type View = (typeof VIEWS)[number]['value'];

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

export function Recipe() {
  const [name, setName] = useState<string | null>('Pasta bake');
  const [open, setOpen] = useState<'rename' | 'delete' | null>(null);
  const [failing, setFailing] = useState(false);
  const close = () => setOpen(null);

  return (
    <section>
      <h2>Recipe</h2>
      <Checkbox label="Fail saves" checked={failing} onChange={setFailing} />
      {name === null ? (
        <EmptyState title="No recipe" action={<Button onClick={() => setName('Pasta bake')}>Add recipe</Button>} />
      ) : (
        <p>
          <output id="recipe">{name}</output>{' '}
          <Menu label="Recipe actions">
            <MenuItem onSelect={() => setOpen('rename')}>Rename</MenuItem>
            <MenuItem disabled onSelect={() => {}}>
              Share
            </MenuItem>
            <MenuSeparator />
            <MenuItem variant="danger" onSelect={() => setOpen('delete')}>
              Delete
            </MenuItem>
          </Menu>
        </p>
      )}
      {open === 'rename' && name !== null && (
        <RenameDialog name={name} failing={failing} onRename={setName} onClose={close} />
      )}
      {open === 'delete' && name !== null && (
        <DeleteDialog
          name={name}
          failing={failing}
          onClose={close}
          onDelete={async () => {
            setName(null);
            if (await showToast({ text: `${name} deleted`, action: 'Undo' })) setName(name);
          }}
        />
      )}
      <Settings />
    </section>
  );
}

type RenameDialogProps = {
  name: string;
  failing: boolean;
  onRename: (name: string) => void;
  onClose: () => void;
};

function RenameDialog({ name, failing, onRename, onClose }: RenameDialogProps) {
  const [draft, setDraft] = useState(name);
  const [missing, setMissing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  async function save() {
    setMissing(draft === '');
    if (draft === '' || saving) return;
    setSaving(true);
    setFailed(false);
    await wait(600);
    setSaving(false);
    if (failing) {
      setFailed(true);
      return;
    }
    onRename(draft);
    onClose();
    showToast({ text: `Renamed to ${draft}`, tone: 'success' });
  }

  return (
    <Dialog
      title="Rename recipe"
      busy={saving}
      onSubmit={save}
      onClose={onClose}
      footer={
        <Button type="submit" variant="primary" busy={saving}>
          Rename
        </Button>
      }
    >
      {failed && <Alert tone="error">Not saved. Check your connection and try again.</Alert>}
      <TextField
        label="Name"
        hint="Shown on the shopping list"
        error={missing ? 'Enter a name' : null}
        value={draft}
        onChange={setDraft}
        data-cw-autofocus=""
      />
    </Dialog>
  );
}

type DeleteDialogProps = {
  name: string;
  failing: boolean;
  onDelete: () => void;
  onClose: () => void;
};

function DeleteDialog({ name, failing, onDelete, onClose }: DeleteDialogProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <ConfirmDialog
      title={`Delete ${name}?`}
      confirmLabel="Delete recipe"
      cancelLabel="Keep recipe"
      busy={busy}
      error={error}
      onClose={onClose}
      onConfirm={async () => {
        setBusy(true);
        await wait(600);
        setBusy(false);
        if (failing) {
          setError('Not deleted. Try again.');
          return;
        }
        onDelete();
        onClose();
      }}
    >
      It comes off this week's plan too.
    </ConfirmDialog>
  );
}

function Settings() {
  const [sort, setSort] = useState<Sort>('name');
  const [view, setView] = useState<View>('list');
  const [cooked, setCooked] = useState(false);
  const [search, setSearch] = useState('');
  const [notes, setNotes] = useState('');
  const [serves, setServes] = useState('');
  return (
    <>
      <SearchField label="Search recipes" value={search} onChange={setSearch} />
      <Select label="Sort by" choices={SORTS} value={sort} onChange={setSort} />
      <SegmentedControl label="View" choices={VIEWS} value={view} onChange={setView} />
      <Checkbox label="Show cooked" checked={cooked} onChange={setCooked} />
      <TextArea label="Notes" value={notes} onChange={setNotes} />
      <TextField label="Serves" inputMode="numeric" data-cw-digits="" value={serves} onChange={setServes} />
      <p>
        Settings <output id="settings">{[sort, view, String(cooked), search, notes, serves].join('|')}</output>
      </p>
    </>
  );
}
