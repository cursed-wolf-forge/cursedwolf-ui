import './page.css';
import 'cursedwolf-ui/cw.css';
import { applyReorder, Button, type Reorder, SortableList } from 'cursedwolf-ui/react';
import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Recipe } from './recipe.tsx';
import { Shopping } from './shopping.tsx';

const toItem = (label: string) => ({ id: label.toLowerCase(), label });

function App() {
  const [categories, setCategories] = useState(['Vegetables', 'Dairy', 'Bakery', 'Frozen'].map(toItem));
  const [days, setDays] = useState(['Monday', 'Tuesday', 'Wednesday'].map(toItem));
  const [reject, setReject] = useState(false);
  const [shown, setShown] = useState(true);
  const [moves, setMoves] = useState(0);
  const [saves, setSaves] = useState(0);
  const [saving, setSaving] = useState(false);

  const reorder = (set: typeof setDays) => (move: Reorder) => {
    setMoves((count) => count + 1);
    if (!reject) set((items) => applyReorder(items, move));
  };

  return (
    <main>
      <h1>React app</h1>
      <div id="lists">
        {shown && (
          <>
            <SortableList label="Categories" items={categories} onReorder={reorder(setCategories)} />
            <SortableList label="Days" items={days} onReorder={reorder(setDays)} />
          </>
        )}
      </div>
      <p>
        <Button onClick={() => setCategories((items) => [toItem('Drinks'), ...items])}>Add first</Button>{' '}
        <Button onClick={() => setShown(!shown)}>Hide or show lists</Button>{' '}
        <Button
          variant="primary"
          busy={saving}
          onClick={() => {
            setSaves((count) => count + 1);
            setSaving(true);
            setTimeout(() => setSaving(false), 2000);
          }}
        >
          Save
        </Button>
      </p>
      <label>
        <input type="checkbox" checked={reject} onChange={(event) => setReject(event.target.checked)} />{' '}
        Refuse moves
      </label>
      <p>
        Order <output id="order">{categories.map((item) => item.id).join(' ')}</output>
      </p>
      <p>
        Moves <output id="moves">{moves}</output>
      </p>
      <p>
        Saves <output id="saves">{saves}</output>
      </p>
      <Recipe />
      <Shopping />
    </main>
  );
}

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
