{
  const { openDialog, showToast } = CursedWolf;
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  let recipe = 'Pasta bake';

  const showRecipe = (next) => {
    recipe = next;
    byId('recipe').textContent = recipe;
    byId('has-recipe').hidden = recipe === null;
    byId('no-recipe').hidden = recipe !== null;
  };
  const showNameError = (shown) => {
    byId('name').setAttribute('aria-invalid', shown);
    byId('name-note').textContent = shown ? 'Enter a name' : 'Shown on the shopping list';
    if (shown) byId('name-note').dataset.tone = 'error';
    else delete byId('name-note').dataset.tone;
  };

  /** Runs `save` with the dialog busy, then closes it or shows its error. */
  const saveFrom = async (dialog, save) => {
    const submit = dialog.querySelector('[type="submit"]');
    const alert = dialog.querySelector('[role="alert"]');
    alert.hidden = true;
    dialog.setAttribute('aria-busy', 'true');
    submit.setAttribute('aria-busy', 'true');
    await wait(600);
    dialog.removeAttribute('aria-busy');
    submit.removeAttribute('aria-busy');
    if (byId('failing').checked) {
      alert.hidden = false;
      return;
    }
    dialog.close();
    save();
  };

  byId('open-rename').addEventListener('click', () => {
    byId('name').value = recipe;
    showNameError(false);
    byId('rename').querySelector('[role="alert"]').hidden = true;
    openDialog(byId('rename'));
  });
  byId('rename').addEventListener('submit', (event) => {
    event.preventDefault();
    const name = byId('name').value;
    showNameError(name === '');
    if (name === '' || byId('rename').ariaBusy === 'true') return;
    saveFrom(byId('rename'), () => {
      showRecipe(name);
      showToast({ text: `Renamed to ${name}`, tone: 'success' });
    });
  });

  byId('open-delete').addEventListener('click', () => {
    byId('delete-title').textContent = `Delete ${recipe}?`;
    byId('delete').querySelector('[role="alert"]').hidden = true;
    openDialog(byId('delete'));
  });
  byId('delete').addEventListener('submit', (event) => {
    event.preventDefault();
    saveFrom(byId('delete'), async () => {
      const deleted = recipe;
      showRecipe(null);
      if (await showToast({ text: `${deleted} deleted`, action: 'Undo' })) showRecipe(deleted);
    });
  });
  byId('add-recipe').addEventListener('click', () => showRecipe('Pasta bake'));

  const showSettings = () => {
    const view = byId('view').querySelector('[aria-pressed="true"]').value;
    byId('settings').textContent = [
      byId('sort').value,
      view,
      byId('cooked').checked,
      byId('search').value,
      byId('notes').value,
      byId('serves').value,
    ].join('|');
  };
  byId('view').addEventListener('click', ({ target }) => {
    if (target.localName !== 'button') return;
    for (const button of byId('view').children) button.setAttribute('aria-pressed', button === target);
    showSettings();
  });
  for (const id of ['sort', 'cooked', 'search', 'notes', 'serves']) byId(id).addEventListener('input', showSettings);
  showSettings();
}
