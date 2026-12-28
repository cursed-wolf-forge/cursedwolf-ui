# UX rules

How a Cursed Wolf app should behave. The goal is the least input from the person using it.

Each rule has a check, so a screen passes or fails rather than being a matter of taste. **Auto** checks
run as tests. **Review** checks are answered when a screen is designed or changed. A rule may be broken
when the reason is written beside the screen's input budget.

## 1. Input

### 1.1 Every common task has an input budget

Before building a screen, name its common tasks and set the most inputs each may take. Count from the
app's home screen, with realistic data already there.

| Counts as one input | Does not count |
|---|---|
| A tap, click or key command | Scrolling |
| Filling in one field, however long the text | Reading |
| Choosing one value from a picker (opening it counts separately) | Moving focus with Tab |

A budget is a ceiling, not a target. Never meet it by cramming choices onto one screen, hiding what an
action does, or removing a safeguard. There is no universal limit such as "three clicks", which
[has no evidence behind it](https://www.nngroup.com/articles/3-click-rule/). What matters is
[total effort](https://www.nngroup.com/articles/interaction-cost-definition/): reading, deciding,
typing, remembering and waiting as well as tapping.

**Auto:** a browser test completes each budgeted task and fails if it takes more inputs than allowed.

### 1.2 Justify every question

Ask only what the app cannot work out, look up or default. A default must be the likely answer, visible
before it takes effect, and easy to change.
([GOV.UK question pages](https://design-system.service.gov.uk/patterns/question-pages/))

**Review:** for each field, what breaks if it is removed? If nothing does, remove it.

### 1.3 Never ask twice

Do not ask for something already entered in the same task
([WCAG 3.3.7](https://www.w3.org/WAI/WCAG22/Understanding/redundant-entry.html)). Across visits, remember
choices that are likely to repeat.

**Review:** does any step ask for something the app already holds?

### 1.4 Do the follow-up work

When one action always leads to another, do both. Derived things update themselves; there is no
"rebuild", "refresh" or "sync" button for data the app owns.

**Review:** after the main action, is there a step nearly everyone takes next?

## 2. Safety

### 2.1 Undo before confirming

Reversible actions happen at once and offer Undo. Confirm only what is
[serious or cannot be undone](https://www.nngroup.com/articles/confirmation-dialog/). A confirmation
names the item and the consequence, and its buttons say what they do: "Delete recipe" and "Keep recipe",
never "Yes" and "No".

Undo must stay reachable after its toast has gone, through the item itself or its history.

**Auto:** Undo restores the earlier state. **Review:** is each confirmation for something irreversible?

### 2.2 Never lose work

Typed text survives a failed save, a lost connection and an accidental close. An automatic change never
overwrites something a person set by hand.

**Auto:** a failed save keeps the form's contents.

### 2.3 Errors say what to do next

Say what happened in plain words and offer the fix as a button where there is one. Put the message next
to its cause.

**Review:** could someone act on the message without asking for help?

## 3. Clarity

### 3.1 One main action per screen

At most one button has the primary look in a view, and it does the most likely thing. An open dialog is
its own view.

**Auto:** no view has more than one primary button.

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
without help or going back. If they cannot, the screen failed.

**Review:** one person who did not build it tries each new or reworked main task.

## 4. Feedback

### 4.1 Respond at once

| Time | What to show |
|---|---|
| Within 0.1 s | The control visibly reacts |
| Over 1 s | Something shows that work is under way |
| Over 10 s | Progress, and a way to cancel |

From [response-time limits](https://www.nngroup.com/articles/response-times-3-important-limits/).

**Auto:** a delayed response shows a busy state.

### 4.2 Design every state

Every view that loads data handles loading, empty, error and full. An empty state offers the action that
fills it.

**Auto:** each state has an example that is tested.

## 5. Access

### 5.1 Works on a phone and by keyboard

Everything works at 320 px wide and with a keyboard alone, with visible focus.

**Auto:** tested at 320 px, and by keyboard.

### 5.2 Easy to hit

Targets are at least 44 by 44 px on touch screens and never smaller than 24 by 24 px. This is stricter
than [WCAG 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html). Links inside a
sentence are exempt.

**Auto:** measured in the component examples.

### 5.3 Dragging is never the only way

Anything that can be dragged can also be moved
[without dragging](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html), by tap and by
keyboard.

**Auto:** each sortable example is reordered by tap and by keyboard.

### 5.4 Readable in every palette

Text has at least [4.5:1 contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), or
3:1 when large. Control edges and focus rings have at least 3:1. Colour is never the only signal.

**Auto:** checked for every palette in light and dark.

## Review checklist

1. What are the common tasks, and what is each one's budget?
2. What can be removed, defaulted or done automatically?
3. What happens on a mistake, a failed save and an empty screen?
4. Is there one clear main action, named for its result?
5. Has someone who did not build it finished the task unaided?

As a broader prompt, use the
[ten usability heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/).
