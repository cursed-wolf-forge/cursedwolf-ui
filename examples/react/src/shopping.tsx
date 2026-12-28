import {
  Chip,
  Dialog,
  Button,
  EmptyState,
  LoadState,
  NumberStepper,
  Picker,
  type PickerOption,
  Switch,
  TickRow,
  ToggleChip,
} from 'cursedwolf-ui/react';
import { useState } from 'react';

const FOODS: PickerOption[] = [
  { value: 'spring-onion', label: 'Spring onion', detail: 'bunch' },
  { value: 'onion', label: 'Onion' },
  { value: 'milk', label: 'Milk', detail: 'litre' },
  { value: 'creme', label: 'Crème fraîche', detail: 'tub' },
];

export function Shopping() {
  const [foods, setFoods] = useState(FOODS);
  const [food, setFood] = useState<string | null>('milk');
  const [store, setStore] = useState<string | null>(null);
  const [servings, setServings] = useState(4);
  const [notify, setNotify] = useState(false);
  const [quick, setQuick] = useState(false);
  const [tag, setTag] = useState(true);
  const [bought, setBought] = useState(false);
  const [load, setLoad] = useState<'loading' | 'failed' | 'empty' | 'ready'>('empty');
  const [open, setOpen] = useState(false);

  const start = (next: typeof load) => {
    setLoad('loading');
    setTimeout(() => setLoad(next), 600);
  };
  const create = (name: string) => {
    setFoods((all) => [...all, { value: name.toLowerCase(), label: name }]);
    setFood(name.toLowerCase());
  };

  return (
    <section>
      <h2>Shopping</h2>
      <Picker label="Food" options={foods} value={food} onChange={setFood} onCreate={create} />
      <NumberStepper label="Servings" value={servings} min={1} max={12} onChange={setServings} />
      <Switch label="Remind me" checked={notify} onChange={setNotify} />
      <div className="cw-chips">
        <ToggleChip label="Quick" checked={quick} onChange={setQuick} />
        {tag && <Chip label="Vegetarian" onRemove={() => setTag(false)} />}
        <span className="cw-badge" data-tone="success">
          New
        </span>
      </div>
      <ul className="cw-list">
        <li>
          <TickRow label="Bread" detail="2 loaves" checked={bought} onChange={setBought} />
        </li>
      </ul>
      <p>
        Shopping <output id="shopping">{[food, store, servings, notify, quick, tag, bought].join('|')}</output>
      </p>
      <Button onClick={() => setOpen(true)}>Choose shop</Button>
      {open && (
        <Dialog title="Shop" onClose={() => setOpen(false)}>
          <Picker
            label="Shop"
            optional
            options={[
              { value: 'market', label: 'Market' },
              { value: 'bakery', label: 'Bakery' },
            ]}
            value={store}
            onChange={setStore}
          />
        </Dialog>
      )}
      <LoadState
        state={load}
        loadingLabel="Loading offers"
        error="Could not load offers."
        onRetry={() => start('ready')}
        empty={<EmptyState title="No offers yet" action={<Button onClick={() => start('failed')}>Find offers</Button>} />}
      >
        <p>Half price basil</p>
      </LoadState>
    </section>
  );
}
