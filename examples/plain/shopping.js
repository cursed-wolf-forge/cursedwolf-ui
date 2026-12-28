{
  let food = 'milk';
  let shop = null;
  let hasTag = true;

  const show = () => {
    byId('shopping').textContent = [
      food,
      shop,
      byId('servings').value,
      byId('notify').checked,
      byId('quick').ariaPressed,
      hasTag,
      byId('bought').checked,
    ].join('|');
  };
  const select = (picker, value) => {
    for (const option of picker.querySelectorAll('[data-value]'))
      option.setAttribute('aria-selected', option.dataset.value === value);
  };

  byId('food-picker').addEventListener('cw-pick', ({ detail }) => {
    food = detail.value;
    select(byId('food-picker'), food);
    show();
  });
  byId('food-picker').addEventListener('cw-create', ({ detail }) => {
    food = detail.name.toLowerCase();
    const option = byId('food-milk').cloneNode();
    option.id = `food-${food}`;
    option.dataset.value = food;
    option.dataset.label = detail.name;
    option.textContent = detail.name;
    byId('food-create').before(option);
    select(byId('food-picker'), food);
    show();
  });
  byId('open-shop').addEventListener('click', () => CursedWolf.openDialog(byId('shop-dialog')));
  byId('shop-picker').addEventListener('cw-pick', ({ detail }) => {
    shop = detail.value;
    select(byId('shop-picker'), shop);
    show();
  });
  for (const id of ['servings', 'notify', 'bought']) byId(id).addEventListener('input', show);
  byId('quick').addEventListener('click', ({ currentTarget: chip }) => {
    chip.setAttribute('aria-pressed', chip.ariaPressed !== 'true');
    show();
  });
  byId('tag').addEventListener('click', ({ target }) => {
    if (target.closest('button') === null) return;
    byId('tag').remove();
    hasTag = false;
    show();
  });

  const showOffers = (state, next) => {
    byId('offers').replaceChildren(byId(`offers-${state}`).content.cloneNode(true));
    byId('offers').querySelector('button')?.addEventListener('click', () => {
      showOffers('loading');
      setTimeout(() => showOffers(next, 'ready'), 600);
    });
  };
  showOffers('empty', 'failed');
  show();
}
