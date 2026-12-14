import { describe, it, expect } from 'vitest';
import { commit, undo, redo, createInitialEngineState } from './history';
import { runTransfer } from './transaction';

describe('Core Undo/Redo & Transaction Checks', () => {
  it('1. A new action after Undo empties the redo stack', () => {
    let state = createInitialEngineState();
    state = commit(state, {
      user: 'A',
      target: 'circle-1',
      property: 'shape',
      before: null,
      after: 'circle',
      label: 'Draw Circle',
    });
    state = undo(state, 'A');
    expect(state.history.undone).toHaveLength(1);

    state = commit(state, {
      user: 'A',
      target: 'square-1',
      property: 'shape',
      before: null,
      after: 'square',
      label: 'Draw Square',
    });
    expect(state.history.undone).toHaveLength(0);
    expect(state.history.done).toHaveLength(1);
    expect(state.scene['square-1']?.shape).toBe('square');
    expect(state.scene['circle-1']).toBeUndefined();

    // Redo should do nothing
    const afterRedo = redo(state, 'A');
    expect(afterRedo.scene['circle-1']).toBeUndefined();
  });

  it("2. A's undo keeps B's colour on shared canvas", () => {
    let state = createInitialEngineState({
      rect1: { position: { x: 40, y: 40 }, fill: '#38bdf8' },
    });

    // User A moves rect1
    state = commit(state, {
      user: 'A',
      target: 'rect1',
      property: 'position',
      before: { x: 40, y: 40 },
      after: { x: 180, y: 90 },
      label: 'Move Rect',
    });

    // User B recolours rect1
    state = commit(state, {
      user: 'B',
      target: 'rect1',
      property: 'fill',
      before: '#38bdf8',
      after: '#f43f5e',
      label: 'Recolour Rect',
    });

    // User A presses Undo
    state = undo(state, 'A');
    expect(state.scene.rect1.position).toEqual({ x: 40, y: 40 });
    expect(state.scene.rect1.fill).toBe('#f43f5e');
  });

  it('3. A failed transfer restores both balances', () => {
    const frames = runTransfer(1000, 500, 500, true);
    const lastFrame = frames[frames.length - 1];
    expect(lastFrame.type).toBe('rollback');
    expect(lastFrame.balanceA).toBe(1000);
    expect(lastFrame.balanceB).toBe(500);
  });

  it('4. One Undo after "hello world" leaves "hello "', () => {
    let state = createInitialEngineState({ doc: { content: '' } });

    // Group 1: "hello "
    state = commit(state, {
      user: 'A',
      target: 'doc',
      property: 'content',
      before: '',
      after: 'hello ',
      group: 1,
      label: 'Type "hello "',
    });

    // Group 2: "world"
    state = commit(state, {
      user: 'A',
      target: 'doc',
      property: 'content',
      before: 'hello ',
      after: 'hello w',
      group: 2,
      label: 'Type "w"',
    });
    state = commit(state, {
      user: 'A',
      target: 'doc',
      property: 'content',
      before: 'hello w',
      after: 'hello world',
      group: 2,
      label: 'Type "world"',
    });

    expect(state.history.done).toHaveLength(2);
    state = undo(state, 'A');
    expect(state.scene.doc.content).toBe('hello ');
  });
});
