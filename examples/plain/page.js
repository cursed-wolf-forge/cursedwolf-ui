const { applyReorder, renderSortable } = CursedWolf;
const byId = (id) => document.getElementById(id);

let categories = ['Vegetables', 'Dairy', 'Bakery', 'Frozen'].map(toItem);
let days = ['Monday', 'Tuesday', 'Wednesday'].map(toItem);
let moves = 0;
let saves = 0;
let shown = true;

function toItem(label) {
  return { id: label.toLowerCase(), label };
}

function showLists() {
  const lists = [
    ['Categories', () => categories, (next) => (categories = next)],
    ['Days', () => days, (next) => (days = next)],
  ].map(([label, read, write]) => {
    const list = document.createElement('cw-sortable');
    list.addEventListener('cw-reorder', ({ detail }) => {
      moves += 1;
      if (!byId('reject').checked) write(applyReorder(read(), detail));
      render();
    });
    list.dataset.ready = 'true';
    list.update = () => renderSortable(list, { label, items: read() });
    return list;
  });
  byId('lists').replaceChildren(...lists);
}

function render() {
  for (const list of byId('lists').children) list.update();
  byId('order').textContent = categories.map((item) => item.id).join(' ');
  byId('moves').textContent = moves;
  byId('saves').textContent = saves;
}

byId('add').addEventListener('click', () => {
  categories = [toItem('Drinks'), ...categories];
  render();
});
byId('toggle').addEventListener('click', () => {
  shown = !shown;
  if (shown) showLists();
  else byId('lists').replaceChildren();
  render();
});
byId('save').addEventListener('click', ({ currentTarget: button }) => {
  saves += 1;
  button.setAttribute('aria-busy', 'true');
  setTimeout(() => button.removeAttribute('aria-busy'), 2000);
  render();
});
showLists();
render();
