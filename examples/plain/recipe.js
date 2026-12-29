var toRecipe = (() => {
  const {
    Alert, Button, Checkbox, ConfirmDialog, Dialog, EmptyState, h, Menu, MenuItem, MenuSeparator,
    Picker, SearchField, SegmentedControl, showToast, TextArea, TextField,
  } = CursedWolf;
  const SORTS = [{ value: 'name', label: 'Name' }, { value: 'newest', label: 'Newest' }];
  const VIEWS = [{ value: 'list', label: 'List' }, { value: 'grid', label: 'Grid' }];

  const recipe = { name: 'Pasta bake', failing: false, open: null, draft: '', missing: false, busy: false, error: null };
  const settings = { sort: 'name', view: 'list', cooked: false, search: '', notes: '', serves: '' };
  const change = (changes) => {
    Object.assign(recipe, changes);
    update();
  };
  /** A handler that keeps a setting. */
  const keep = (name) => (value) => {
    settings[name] = value;
    update();
  };

  const rename = async () => {
    const { draft, busy, failing } = recipe;
    change({ missing: draft === '' });
    if (draft === '' || busy) return;
    change({ busy: true, error: null });
    await wait(600);
    if (failing) return change({ busy: false, error: 'Not saved. Check your connection and try again.' });
    change({ busy: false, open: null, name: draft });
    showToast({ text: `Renamed to ${draft}`, tone: 'success' });
  };
  const remove = async () => {
    const { name, failing } = recipe;
    change({ busy: true });
    await wait(600);
    if (failing) return change({ busy: false, error: 'Not deleted. Try again.' });
    change({ busy: false, open: null, name: null });
    if (await showToast({ text: `${name} deleted`, action: 'Undo' })) change({ name });
  };

  const close = () => change({ open: null });
  const toDialog = ({ open, name, draft, missing, busy, error }) => {
    if (open === 'rename')
      return h(
        Dialog,
        {
          title: 'Rename recipe',
          busy,
          onSubmit: rename,
          onClose: close,
          footer: h(Button, { submit: true, variant: 'primary', busy }, 'Rename'),
        },
        error && h(Alert, { tone: 'error' }, error),
        h(TextField, {
          label: 'Name',
          hint: 'Shown on the shopping list',
          error: missing ? 'Enter a name' : null,
          value: draft,
          'data-cw-autofocus': '',
          onChange: (value) => change({ draft: value }),
        }),
      );
    if (open === 'delete')
      return h(
        ConfirmDialog,
        {
          title: `Delete ${name}?`,
          confirmLabel: 'Delete recipe',
          cancelLabel: 'Keep recipe',
          busy,
          error,
          onConfirm: remove,
          onClose: close,
        },
        "It comes off this week's plan too.",
      );
    return null;
  };

  return () =>
    h(
      'section',
      null,
      h('h2', null, 'Recipe'),
      h(Checkbox, { label: 'Fail saves', checked: recipe.failing, onChange: (failing) => change({ failing }) }),
      recipe.name === null
        ? h(EmptyState, {
            title: 'No recipe',
            action: h(Button, { onClick: () => change({ name: 'Pasta bake' }) }, 'Add recipe'),
          })
        : h(
            'p',
            null,
            h('output', { id: 'recipe' }, recipe.name),
            ' ',
            h(
              Menu,
              { label: 'Recipe actions' },
              h(
                MenuItem,
                { onSelect: () => change({ open: 'rename', draft: recipe.name, missing: false, error: null }) },
                'Rename',
              ),
              h(MenuItem, { disabled: true, onSelect: () => {} }, 'Share'),
              h(MenuSeparator, {}),
              h(MenuItem, { variant: 'danger', onSelect: () => change({ open: 'delete', error: null }) }, 'Delete'),
            ),
          ),
      toDialog(recipe),
      h(SearchField, { label: 'Search recipes', value: settings.search, onChange: keep('search') }),
      h(Picker, { label: 'Sort by', searchable: false, options: SORTS, value: settings.sort, onChange: keep('sort') }),
      h(SegmentedControl, { label: 'View', choices: VIEWS, value: settings.view, onChange: keep('view') }),
      h(Checkbox, { label: 'Show cooked', checked: settings.cooked, onChange: keep('cooked') }),
      h(TextArea, { label: 'Notes', value: settings.notes, onChange: keep('notes') }),
      h(TextField, {
        label: 'Serves',
        inputMode: 'numeric',
        'data-cw-digits': '',
        value: settings.serves,
        onChange: keep('serves'),
      }),
      h('p', null, 'Settings ', h('output', { id: 'settings' }, Object.values(settings).join('|'))),
    );
})();
