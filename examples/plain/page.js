// An app with no framework and no build step. Its data is in plain variables, and `update` shows them again.
var { applyReorder, Button, h, render, SortableList } = CursedWolf;
var wait = (ms) => new Promise((done) => setTimeout(done, ms));

const toItem = (label) => ({ id: label.toLowerCase(), label });
let categories = ['Vegetables', 'Dairy', 'Bakery', 'Frozen'].map(toItem);
let days = ['Monday', 'Tuesday', 'Wednesday'].map(toItem);
let reject = false;
let shown = true;
let moves = 0;
let saves = 0;
let saving = false;

const reorder = (write) => (move) => {
  moves += 1;
  if (!reject) write(move);
  update();
};
const save = async () => {
  saves += 1;
  saving = true;
  update();
  await wait(2000);
  saving = false;
  update();
};

function update() {
  const page = [
    h('h1', null, 'Plain page'),
    h(
      'div',
      { id: 'lists' },
      shown && [
        h(SortableList, {
          label: 'Categories',
          items: categories,
          onReorder: reorder((move) => (categories = applyReorder(categories, move))),
        }),
        h(SortableList, {
          label: 'Days',
          items: days,
          onReorder: reorder((move) => (days = applyReorder(days, move))),
        }),
      ],
    ),
    h(
      'p',
      null,
      h(Button, { onClick: () => { categories = [toItem('Drinks'), ...categories]; update(); } }, 'Add first'),
      ' ',
      h(Button, { onClick: () => { shown = !shown; update(); } }, 'Hide or show lists'),
      ' ',
      h(Button, { variant: 'primary', busy: saving, onClick: save }, 'Save'),
    ),
    h(
      'label',
      null,
      h('input', { type: 'checkbox', checked: reject, onChange: ({ target }) => { reject = target.checked; update(); } }),
      ' Refuse moves',
    ),
    h('p', null, 'Order ', h('output', { id: 'order' }, categories.map((item) => item.id).join(' '))),
    h('p', null, 'Moves ', h('output', { id: 'moves' }, moves)),
    h('p', null, 'Saves ', h('output', { id: 'saves' }, saves)),
    toRecipe(),
    toShopping(),
  ];
  render(h('div', null, page), document.getElementById('app'));
}
update();
