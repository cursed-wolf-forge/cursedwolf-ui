var toShopping = (() => {
  const {
    Button, Chip, Dialog, EmptyState, h, LoadState, NumberStepper, Picker, Switch, TickRow, ToggleChip,
  } = CursedWolf;
  const SHOPS = [{ value: 'market', label: 'Market' }, { value: 'bakery', label: 'Bakery' }];

  let foods = [
    { value: 'spring-onion', label: 'Spring onion', detail: 'bunch' },
    { value: 'onion', label: 'Onion' },
    { value: 'milk', label: 'Milk', detail: 'litre' },
    { value: 'creme', label: 'Crème fraîche', detail: 'tub' },
  ];
  const list = { food: 'milk', shop: null, servings: 4, notify: false, quick: false, tag: true, bought: false };
  let load = 'empty';
  let choosing = false;

  const keep = (name) => (value) => {
    list[name] = value;
    update();
  };
  const create = (name) => {
    foods = [...foods, { value: name.toLowerCase(), label: name }];
    keep('food')(name.toLowerCase());
  };
  const start = async (next) => {
    load = 'loading';
    update();
    await wait(600);
    load = next;
    update();
  };
  const choose = (shown) => () => {
    choosing = shown;
    update();
  };

  return () =>
    h(
      'section',
      null,
      h('h2', null, 'Shopping'),
      h(Picker, { label: 'Food', options: foods, value: list.food, onChange: keep('food'), onCreate: create }),
      h(NumberStepper, { label: 'Servings', value: list.servings, min: 1, max: 12, onChange: keep('servings') }),
      h(Switch, { label: 'Remind me', checked: list.notify, onChange: keep('notify') }),
      h(
        'div',
        { class: 'cw-chips' },
        h(ToggleChip, { label: 'Quick', checked: list.quick, onChange: keep('quick') }),
        list.tag && h(Chip, { label: 'Vegetarian', onRemove: () => keep('tag')(false) }),
        h('span', { class: 'cw-badge', 'data-tone': 'success' }, 'New'),
      ),
      h(
        'ul',
        { class: 'cw-list' },
        h('li', null, h(TickRow, { label: 'Bread', detail: '2 loaves', checked: list.bought, onChange: keep('bought') })),
      ),
      h('p', null, 'Shopping ', h('output', { id: 'shopping' }, Object.values(list).join('|'))),
      h(Button, { onClick: choose(true) }, 'Choose shop'),
      choosing &&
        h(
          Dialog,
          { title: 'Shop', onClose: choose(false) },
          h(Picker, { label: 'Shop', optional: true, options: SHOPS, value: list.shop, onChange: keep('shop') }),
        ),
      h(
        LoadState,
        {
          state: load,
          loadingLabel: 'Loading offers',
          error: 'Could not load offers.',
          onRetry: () => start('ready'),
          empty: h(EmptyState, {
            title: 'No offers yet',
            action: h(Button, { onClick: () => start('failed') }, 'Find offers'),
          }),
        },
        h('p', null, 'Half price basil'),
      ),
    );
})();
