export type User = 'A' | 'B';

export type Action = {
  id: string;
  user: User;
  target: string; // shape id or 'doc'
  property: string; // 'shape', 'fill', 'position', 'content', 'bold'
  before: unknown; // null means it did not exist
  after: unknown;
  group?: number; // word processor only
  label?: string; // human-readable summary for the memory block
  timestamp: number;
};

export type History = {
  done: Action[];
  undone: Action[];
};

export type Scene = Record<string, Record<string, unknown>>;

export type EngineEvent = {
  type: 'commit' | 'merge' | 'undo' | 'undo-skip' | 'redo' | 'clear-redo';
  user: User;
  message: string;
  actionId?: string;
};

export type EngineState = {
  scene: Scene;
  history: History;
  lastEvent: EngineEvent | null;
  log: EngineEvent[];
};

/**
 * Deep equality by content, not by reference, so identical positions/objects count as equal.
 */
export function isEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== typeof b || a === null || b === null) return false;
  if (typeof a !== 'object') return false;

  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false;
    return a.every((item, i) => isEqual(item, b[i]));
  }
  if (Array.isArray(a) || Array.isArray(b)) return false;

  const keysA = Object.keys(a as Record<string, unknown>);
  const keysB = Object.keys(b as Record<string, unknown>);
  if (keysA.length !== keysB.length) return false;

  return keysA.every((key) =>
    Object.prototype.hasOwnProperty.call(b, key) &&
    isEqual((a as Record<string, unknown>)[key], (b as Record<string, unknown>)[key])
  );
}

function cloneScene(scene: Scene): Scene {
  const next: Scene = {};
  for (const [k, v] of Object.entries(scene)) {
    next[k] = { ...v };
  }
  return next;
}

function applyValue(scene: Scene, target: string, property: string, value: unknown): Scene {
  const next = cloneScene(scene);
  if (value === null || value === undefined) {
    if (next[target]) {
      delete next[target][property];
      if (Object.keys(next[target]).length === 0) {
        delete next[target];
      }
    }
  } else {
    if (!next[target]) next[target] = {};
    next[target][property] = value;
  }
  return next;
}

function getValue(scene: Scene, target: string, property: string): unknown {
  return scene[target]?.[property] ?? null;
}

export function createInitialEngineState(initialScene: Scene = {}): EngineState {
  return {
    scene: cloneScene(initialScene),
    history: { done: [], undone: [] },
    lastEvent: null,
    log: [],
  };
}

/**
 * Apply the change, push it to `done`, clear that user's redo entries.
 * Merge it if `group` matches the last entry for that user.
 */
export function commit(state: EngineState, action: Omit<Action, 'id' | 'timestamp'>): EngineState {
  const nextScene = applyValue(state.scene, action.target, action.property, action.after);
  const hadUserRedo = state.history.undone.some((a) => a.user === action.user);
  const remainingUndone = state.history.undone.filter((a) => a.user !== action.user);

  const lastDone = state.history.done[state.history.done.length - 1];
  const canMerge =
    action.group !== undefined &&
    lastDone !== undefined &&
    lastDone.group === action.group &&
    lastDone.user === action.user &&
    lastDone.target === action.target &&
    lastDone.property === action.property;

  let nextDone: Action[];
  let event: EngineEvent;

  if (canMerge) {
    const merged: Action = {
      ...lastDone,
      after: action.after,
      label: action.label ?? lastDone.label,
      timestamp: Date.now(),
    };
    nextDone = [...state.history.done.slice(0, -1), merged];
    event = {
      type: 'merge',
      user: action.user,
      actionId: merged.id,
      message: `Merged into Group #${action.group}: "${String(action.after)}"`,
    };
  } else {
    const fullAction: Action = {
      ...action,
      id: `${action.user}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: Date.now(),
    };
    nextDone = [...state.history.done, fullAction];
    event = {
      type: hadUserRedo ? 'clear-redo' : 'commit',
      user: action.user,
      actionId: fullAction.id,
      message: hadUserRedo
        ? `Committed ${action.label ?? action.property} & cleared ${action.user}'s Redo stack`
        : `Committed ${action.label ?? action.property} to Undo stack`,
    };
  }

  return {
    scene: nextScene,
    history: {
      done: nextDone,
      undone: remainingUndone,
    },
    lastEvent: event,
    log: [...state.log, event],
  };
}

/**
 * Take the user's latest action. Restore `before` only if the current value
 * still equals `after`; otherwise drop it and show why.
 */
export function undo(state: EngineState, user: User = 'A'): EngineState {
  const idx = [...state.history.done].reverse().findIndex((a) => a.user === user);
  if (idx === -1) return state;

  const actualIdx = state.history.done.length - 1 - idx;
  const targetAction = state.history.done[actualIdx];
  const nextDone = [
    ...state.history.done.slice(0, actualIdx),
    ...state.history.done.slice(actualIdx + 1),
  ];

  const currentValue = getValue(state.scene, targetAction.target, targetAction.property);

  if (!isEqual(currentValue, targetAction.after)) {
    const event: EngineEvent = {
      type: 'undo-skip',
      user,
      actionId: targetAction.id,
      message: `Skipped User ${user}'s undo of "${targetAction.property}" — another user already changed it!`,
    };
    return {
      scene: state.scene,
      history: {
        done: nextDone,
        undone: state.history.undone,
      },
      lastEvent: event,
      log: [...state.log, event],
    };
  }

  const nextScene = applyValue(state.scene, targetAction.target, targetAction.property, targetAction.before);
  const event: EngineEvent = {
    type: 'undo',
    user,
    actionId: targetAction.id,
    message: `User ${user} undid ${targetAction.label ?? targetAction.property} (moved to Redo stack)`,
  };

  return {
    scene: nextScene,
    history: {
      done: nextDone,
      undone: [...state.history.undone, targetAction],
    },
    lastEvent: event,
    log: [...state.log, event],
  };
}

/**
 * Reapply `after` only if the current value still equals `before`.
 */
export function redo(state: EngineState, user: User = 'A'): EngineState {
  const idx = [...state.history.undone].reverse().findIndex((a) => a.user === user);
  if (idx === -1) return state;

  const actualIdx = state.history.undone.length - 1 - idx;
  const targetAction = state.history.undone[actualIdx];
  const nextUndone = [
    ...state.history.undone.slice(0, actualIdx),
    ...state.history.undone.slice(actualIdx + 1),
  ];

  const currentValue = getValue(state.scene, targetAction.target, targetAction.property);
  if (!isEqual(currentValue, targetAction.before)) {
    return state;
  }

  const nextScene = applyValue(state.scene, targetAction.target, targetAction.property, targetAction.after);
  const event: EngineEvent = {
    type: 'redo',
    user,
    actionId: targetAction.id,
    message: `User ${user} redid ${targetAction.label ?? targetAction.property} (moved back to Undo stack)`,
  };

  return {
    scene: nextScene,
    history: {
      done: [...state.history.done, targetAction],
      undone: nextUndone,
    },
    lastEvent: event,
    log: [...state.log, event],
  };
}
