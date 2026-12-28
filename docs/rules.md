# UX rules

How a Cursed Wolf app should behave. The goal is the least input from the person using it.

Each rule has a check, so a screen passes or fails rather than being a matter of taste. **Auto** checks
run as tests. **Review** checks are answered when a screen is designed or changed.

A rule may be broken only with a note beside the screen's input budget saying which check fails, for which
task, why, and what would make us revisit it. Section 2 and section 5 failures are bugs, not exceptions.

## 1. Input

### 1.1 Every common task has an input budget

Before building a screen, name its common tasks and write each one down like this:

| Part | Example |
|---|---|
| Task | Mark tonight's dinner cooked |
| Starts from | Home, with a dinner scheduled today |
| Done when | The dinner shows as cooked after a reload |
| Budget | 1 action, 0 typed fields |

An **action** is one deliberate gesture: a tap, click, drag or key command. Opening a picker and choosing
from it are two actions. A **typed field** is counted separately, and the tap to reach it is not counted
again. Count the normal touch route. The keyboard route must also work, but has no budget.

Scrolling and reading are free in the count, so look at them in review: a budget is never met by cramming
choices together, swapping choices for typing, hiding what an action does, or removing a safeguard.

There is no universal limit such as "three clicks", which
[has no evidence behind it](https://www.nngroup.com/articles/3-click-rule/). What matters is
[total effort](https://www.nngroup.com/articles/interaction-cost-definition/). When a screen is reworked,
its new budget is no higher than what the old one took.

**Auto:** a browser test does each task from its starting point and fails if it goes over either number.

### 1.2 Justify every question

Ask only what the app cannot work out, look up or default. For each field, write down what its answer
changes for the person. No answer means no field. An optional field sits behind the main path.
([GOV.UK question pages](https://design-system.service.gov.uk/patterns/question-pages/))

A default is visible before it takes effect, can be changed in one step, and is safe if wrong.

**Review:** what does each field change? Where does each default come from, and what does a wrong one cost?

### 1.3 Never ask twice

Do not ask for something already entered in the same task
([WCAG 3.3.7](https://www.w3.org/WAI/WCAG22/Understanding/redundant-entry.html)). Across visits, remember
choices that are likely to repeat.

**Review:** does any step ask for something the app already holds?

### 1.4 Do the follow-up work

When the next step is always the same, the app does it. Data that is purely calculated updates itself,
with no "rebuild", "refresh" or "sync" button.

Data that is part calculated and part edited by hand, such as a shopping list, also updates itself but
keeps every manual change: ticks, added items, removed items and changed amounts. Ask only when a
calculated change and a manual one truly clash, and show just that clash.

**Auto:** the source changes under a list with ticked, added and removed items, and all three survive.

## 2. Safety

### 2.1 Undo before confirming

| The action | What to do |
|---|---|
| Can be reversed by the same control, such as a tick | Just do it |
| Can be restored | Do it, and offer Undo |
| Cannot be restored, or affects something outside the app | [Confirm first](https://www.nngroup.com/articles/confirmation-dialog/) |

Undo restores the earlier state unless someone else has changed the item since; then it says so and
changes nothing. After its toast has gone, the action can still be reversed from the item or its history.

A confirmation names the item and the consequence, and its buttons say what they do: "Delete recipe" and
"Keep recipe", never "Yes" and "No".

**Auto:** Undo restores the state, and reversing still works after the toast has gone.

### 2.2 Never lose work

| Work | Must survive |
|---|---|
| Any form | A failed save, with every field kept. Clear it only once the save succeeds |
| More than a minute of typing | A closed tab, a reload and a lost connection too, and it shows whether it is saved |

Text typed while a save is running is kept. If two people edit the same thing, the second save never
silently replaces the first.

**Auto:** a save that fails, a save that is slow while typing goes on, and, for long work, a reload.

### 2.3 Errors say what to do next

Say what happened in plain words and offer the fix as a button where there is one. Put the message next
to its cause.

**Review:** could someone act on the message without asking for help?

## 3. Clarity

### 3.1 At most one main action per view

At most one control has the primary look, counting links styled as buttons, and it does the most likely
thing. An open dialog is its own view. A split button counts as one. A view may have none.

**Auto:** no view shows more than one primary control.

### 3.2 Hide the rare, one level down

Show common options and put rare ones behind one clearly labelled control. Do not nest a second level
([progressive disclosure](https://www.nngroup.com/articles/progressive-disclosure/)).

**Review:** does the label say what is behind it?

### 3.3 Name the result

Buttons say what will happen: "Keep week", not "Submit". Use the household's words, not the database's.
The same thing has the same name everywhere.

**Review:** read the button alone. Is the result clear?

### 3.4 A first-time user finishes without help

This replaces "intuitive". Someone who has not seen the screen completes its main task the first time,
without help or going back. If they cannot, the screen failed, not the person.

**Review:** the person who did not build it tries each new or reworked main task once, before being shown
it. Note where they hesitated or went wrong. Only the first try counts.

## 4. Feedback

### 4.1 Respond at once

| Time | What to show |
|---|---|
| Within 0.1 s | The control visibly reacts |
| Over 1 s | Something shows that work is under way |
| Over 10 s | Progress, and a way to cancel |

From [response-time limits](https://www.nngroup.com/articles/response-times-3-important-limits/).

A control that is busy ignores a second press. Cancelling stops the work, or says plainly that it cannot.

**Auto:** with a 2 s delay, a busy state shows and a double press acts once.

### 4.2 Design every state

Every view that loads data handles loading, failed, empty and full. "Nothing here yet" offers the action
that fills it; "nothing matches" offers to clear the filter. They are different messages.

**Auto:** each state has an example that is tested.

## 5. Access

### 5.1 Works on a phone, by keyboard and by ear

- Everything works at 320 px wide. Only content such as tables may scroll sideways, inside its own box.
- Everything works with a keyboard alone. Focus is always visible and returns to where it was when a
  dialog or menu closes.
- Every control has a name, errors are tied to their field, and status changes are announced.
- Motion is reduced when the system asks for it.

**Auto:** component tests for each point, repeated on each app's main tasks, because app styles can break
a component that passed on its own.

### 5.2 Easy to hit

Targets are at least 44 by 44 px on touch screens and never smaller than 24 by 24 px. This is stricter
than [WCAG 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html). Links inside a
sentence are exempt.

**Auto:** measured in the component examples and on each app's main screens.

### 5.3 Dragging is never the only way

Anything that can be dragged can also be moved
[without dragging](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html), by tap and by
keyboard.

This includes resize handles.

**Auto:** every draggable thing in each app is also operated by tap and by keyboard.

### 5.4 Readable in every palette

Text has at least [4.5:1 contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), or
3:1 when large. Placeholders count as text. The edge that identifies a control, and its focus ring, have at
least 3:1. Colour is never the only signal.

**Auto:** the final mixed colours are checked against what they sit on, for every palette in light and dark,
including hover, selected, focus and error.

## Review checklist

1. What are the common tasks, and what is each one's budget?
2. What can be removed, defaulted or done automatically?
3. What happens on a mistake, a failed save and an empty screen?
4. Is the most likely action the clearest, and named for its result?
5. Has someone who did not build it finished the task unaided?

As a broader prompt, use the
[ten usability heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/).
