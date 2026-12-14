# Undo the Undo: 4-hour hackathon brief

Prepared with Claude · 14 December 2026

## The project

**Undo the Undo: The Hidden Engineering of Reversibility** is an interactive web game about what really happens when you press Undo. Players use a mini app, predict what Undo will do, then watch the internal machinery play it out.

**Problem:** Undo looks the same everywhere, but it works very differently underneath, so people often guess wrong about what it will reverse.

**Audience:** students and curious users. No programming knowledge is needed.

## Scope

Four labs to build, each teaching one distinct idea, plus Git revert (Lab 4) as a stretch goal. This assumes one or two people using AI coding tools.

| Lab | What it teaches | Priority |
| --- | --- | --- |
| 1. Paint | Undo and redo stacks | Build first |
| 2. Shared canvas (Figma-style) | Undo when others are editing | Build second |
| 3. Bank transfer (database) | Atomic transactions and rollback | Build third |
| 4. Git revert | Reversing by adding new history | Stretch only |
| 5. Word processor | Grouped typing: one Undo removes a chunk | Build fourth |

The shared canvas replaces Git from the original plan's top three. It is the most surprising demo, and two rectangles are quicker to build than a commit graph.

## How each lab plays

Every lab follows the same loop: **try it, predict, reveal**.

### Lab 1: Paint

- **Player does:** adds shapes, changes a colour, presses Undo and Redo.
- **Reveal:** two visible stacks, with entries moving between them.
- **Predict:** you draw a circle, undo it, then draw a square. Can you redo the circle?
- **Answer:** no. In this simulation, as in most editors, a new action clears the redo stack.

### Lab 2: Shared canvas

- **Player does:** user A moves a rectangle, user B recolours it, then A presses Undo. Both users are simulated on one screen.
- **Reveal:** an event log tagged by user and property.
- **Predict:** does B's colour survive?
- **Answer:** yes. A's position is restored and B's colour stays.
- **Our rule:** if B has since changed the same property, A's undo skips it and says why. This is our design choice, and real products may differ.

### Lab 3: Bank transfer

- **Player does:** sends ₹500 from account A to account B, then pulls the plug halfway.
- **Reveal:** a transaction log showing begin, debit, failure and rollback.
- **Predict:** A has been debited but B not credited. What happens?
- **Answer:** the debit is rolled back. After a commit, reversing the transfer needs a new, compensating transaction.

### Lab 5: Word processor

- **Player does:** types a short sentence, bolds a word, presses Undo.
- **Reveal:** keystrokes bundling into groups on the undo stack.
- **Predict:** you type “hello world” without pausing, then press Undo once. What is left?
- **Answer:** “hello ” is left, because only the last group is removed.
- **Our rule:** a new group starts after a space or a one-second pause, and formatting is its own group. Real word processors use their own rules.

## Final screen: is everything reversible?

Three quick cards: a sent email, a completed payment and a shared file deleted after others edited it. The player picks *true undo*, *compensating action* or *depends on the system*, then sees a one-line explanation.

## MVP architecture

React, TypeScript, Vite and Tailwind, with no backend. Use CSS transitions for animation and SVG for shapes. All state stays in the browser.

*Diagram: Three labs share one history engine (MVP architecture · 4 labs, 2 engines)*

The whole app runs in the browser, with no server, database or login. Logic lives in plain TypeScript functions, and React only draws the result. Deploy it as a static site on Vercel or Netlify.

### Folder structure

```
src/
  App.tsx              lab tabs and final screen
  engine/
    history.ts         commit, undo, redo, grouping
    transaction.ts     transfer steps and rollback
    history.test.ts    core behaviour checks
  shared/
    LabShell.tsx       try, predict, reveal flow
    PredictCard.tsx
    RevealPanel.tsx    stacks and event log
  labs/
    Paint.tsx
    SharedCanvas.tsx
    BankTransfer.tsx
    WordProcessor.tsx
    GitRevert.tsx      stretch only
  final/Reversible.tsx
```

### Data model

```typescript
type User = 'A' | 'B';

type Action = {
  user: User;
  target: string;    // shape id or 'doc'
  property: string;  // 'shape', 'fill', 'position', 'content'
  before: unknown;   // null means it did not exist
  after: unknown;
  group?: number;    // word processor only
};

type History = { done: Action[]; undone: Action[] };
type Scene = Record<string, Record<string, unknown>>;
```

### Engine rules

| Function | Rule | Used by |
| --- | --- | --- |
| `commit` | Apply the change, push it to `done`, clear that user's redo entries. Merge it if the group matches the last entry. | Paint, canvas, word |
| `undo` | Take the user's latest action. Restore `before` only if the current value still equals `after`; otherwise drop it and show why. | Paint, canvas, word |
| `redo` | Reapply `after` only if the current value still equals `before`. | Paint |
| `runTransfer` | Return one frame per step: begin, debit, credit, commit. On failure, add a rollback frame with the starting balances. | Bank |

Compare values by content, not by reference, so two identical positions count as equal. The bank lab stays separate because a rollback is triggered by failure, not by a user pressing Undo.

### What each lab holds

| Lab | State | Reveal panel shows |
| --- | --- | --- |
| Paint | Scene and history | Undo and redo stacks |
| Shared canvas | One scene and history, two users | Event log by user |
| Bank transfer | Balances and current frame | Transaction log |
| Word processor | Text, bold words and history | Typing groups |

Each lab keeps its own state with `useReducer` and has a Reset button. Each moves through three phases: `try`, `predict`, `reveal`.

### Checks before the demo

- A new action after Undo empties the redo stack.
- A's undo keeps B's colour.
- A failed transfer restores both balances.
- One Undo after “hello world” leaves “hello ”.

### Left out of the MVP

Backend, accounts, saved progress and two-device sync.

## Four-hour plan

| Time | Task | Done when |
| --- | --- | --- |
| 0:00–0:30 | Setup, shared shell, history model | Tabs switch and actions are logged |
| 0:30–1:15 | Paint lab | Undo, redo and both stacks work |
| 1:15–2:15 | Shared canvas lab | B's colour survives A's undo |
| 2:15–2:50 | Bank transfer lab | Failure rolls both balances back |
| 2:50–3:20 | Word processor lab | One Undo removes one typing group |
| 3:20–3:35 | Prediction cards and final screen | Each lab asks before revealing |
| 3:35–3:50 | Polish, test, deploy | A public link works on another device |
| 3:50–4:00 | Rehearse and record a backup video | Demo fits in three minutes |

**If you fall behind:** drop Git first, then the word processor lab, then the final screen and animations. Start the word processor lab only if the first three work by 2:50. If the bank lab is unfinished at 2:50, make it a single scripted button.

## Three-minute demo

1. **Hook (20 seconds):** “You press Undo every day. What do you think it does?”
2. **Paint (40 seconds):** show the redo path disappearing.
3. **Shared canvas (60 seconds):** ask the judges to predict, then reveal.
4. **Bank transfer (40 seconds):** pull the plug and show the rollback.
5. **Close (20 seconds):** “Not everything can be undone. Sometimes software can only make amends.”

## Likely judge questions

- **Is this how the real apps work?** No. These are simplified models of the underlying ideas, so avoid presenting them as Microsoft's or Figma's actual code.
- **What is new here?** Players commit to a prediction before seeing the mechanism, and compare several kinds of reversal in one place.
- **What comes next?** A Git revert lab and a real two-device multiplayer mode.
