# Undo the Undo — The Hidden Engineering of Reversibility

An interactive web game that reveals what actually happens under the hood when you press **Undo**. Players experiment with a mini-app, **predict** what Undo will do, and **watch** the internal memory structures and transaction logs play out in real time.

## Interactive Labs

Every lab follows a **Try It → Predict → Reveal** loop:

1. **Lab 1: Paint (Undo & Redo Stacks)**
   - Draw shapes, recolour them, and press Undo/Redo.
   - **What it reveals:** Two live memory stacks (`done` and `undone`) with `TOP` pointers—and how performing a new action after Undo clears the Redo stack.
2. **Lab 2: Shared Canvas (Multiplayer Undo)**
   - Simulated User A and User B edit the same rectangle on one screen.
   - **What it reveals:** A user- and property-tagged event log showing how User A's Undo restores position while preserving User B's colour (and skips conflicting edits).
3. **Lab 3: Bank Transfer (Atomic Transactions & Rollback)**
   - Send ₹500 from Account A to Account B, or pull the plug halfway through.
   - **What it reveals:** A Write-Ahead Log (WAL) stepping through `BEGIN`, `DEBIT`, `FAILURE`, and automatic `ROLLBACK` to restore starting balances.
4. **Lab 4: Word Processor (Grouped Typing)**
   - Type sentences and toggle Bold formatting.
   - **What it reveals:** Keystrokes bundling into groups (separated by spaces, 1-second pauses, or formatting) so one Undo removes an entire chunk.
5. **Final Screen: Is Everything Reversible?**
   - Classify real-world scenarios (*True Undo*, *Compensating Action*, or *Depends on the System*).

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4
- **Icons & Fonts:** Lucide React, Outfit, Geist, Geist Mono
- **Testing:** Vitest

## Project Structure

```text
src/
  App.tsx                 # Lab navigation tabs & Light/Dark theme toggle
  engine/
    history.ts            # Pure TS commit, undo, redo, and group-merging engine
    transaction.ts        # Step-by-step atomic transfer & WAL rollback frames
    history.test.ts       # Core behaviour unit tests
  shared/
    LabShell.tsx          # Try It -> Predict -> Reveal layout shell
    PredictCard.tsx       # Prediction prompt before revealing internals
    RevealPanel.tsx       # Animated memory stack, event log & group visualizers
  labs/
    Paint.tsx
    SharedCanvas.tsx
    BankTransfer.tsx
    WordProcessor.tsx
  final/
    Reversible.tsx        # Final reversibility classification cards
```

## Getting Started

```bash
# Install dependencies
npm install

# Start the development server
npm run dev

# Run unit tests
npm test

# Build for production
npm run build
```
