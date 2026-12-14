import React, { useReducer, useState } from 'react';
import {
  commit,
  undo,
  createInitialEngineState,
  EngineState,
  User,
} from '../engine/history';
import { LabShell, LabPhase } from '../shared/LabShell';
import { RevealPanel } from '../shared/RevealPanel';
import { Move, Palette, Undo2 } from 'lucide-react';

const INITIAL_SCENE = {
  rect1: {
    position: { x: 60, y: 80 },
    fill: '#005998',
  },
};

type CanvasAction =
  | { type: 'MOVE'; user: User; x: number; y: number }
  | { type: 'RECOLOR'; user: User; fill: string }
  | { type: 'UNDO'; user: User }
  | { type: 'RESET' };

function canvasReducer(state: EngineState, action: CanvasAction): EngineState {
  switch (action.type) {
    case 'MOVE': {
      const before = state.scene.rect1?.position ?? { x: 60, y: 80 };
      return commit(state, {
        user: action.user,
        target: 'rect1',
        property: 'position',
        before,
        after: { x: action.x, y: action.y },
        label: `Move to (${action.x}, ${action.y})`,
      });
    }
    case 'RECOLOR': {
      const before = state.scene.rect1?.fill ?? '#005998';
      if (before === action.fill) return state;
      return commit(state, {
        user: action.user,
        target: 'rect1',
        property: 'fill',
        before,
        after: action.fill,
        label: `Recolour`,
      });
    }
    case 'UNDO':
      return undo(state, action.user);
    case 'RESET':
      return createInitialEngineState(INITIAL_SCENE);
  }
}

export const SharedCanvas: React.FC = () => {
  const [state, dispatch] = useReducer(canvasReducer, undefined, () =>
    createInitialEngineState(INITIAL_SCENE)
  );
  const [phase, setPhase] = useState<LabPhase>('try');

  const pos = (state.scene.rect1?.position as { x: number; y: number }) ?? { x: 60, y: 80 };
  const fill = (state.scene.rect1?.fill as string) ?? '#005998';

  return (
    <LabShell
      title="Lab 2: Shared Canvas — Multiplayer Undo"
      subtitle="User A moves the rectangle, User B recolours it, then User A presses Undo."
      phase={phase}
      onPhaseChange={setPhase}
      onReset={() => dispatch({ type: 'RESET' })}
      predictQuestion="User A moves the rectangle. User B changes its colour to crimson. Then User A presses Undo. Does User B's colour survive?"
      predictOptions={[
        { id: 'yes', label: "Yes — A's position is restored, and B's crimson colour stays." },
        { id: 'no', label: "No — A's Undo resets the whole rectangle back to blue." },
        { id: 'error', label: 'Nothing happens — Undo is blocked completely.' },
      ]}
      predictCorrectId="yes"
      predictExplanation="Because our history engine tracks changes per property (position vs fill), A's Undo only reverts position and leaves B's colour intact!"
      left={
        <div className="rounded-xl border-[1.5px] border-outline-variant bg-surface-lowest p-4 flex flex-col gap-4 h-full shadow-sm">
          {/* Two-user Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* User A */}
            <div className="rounded-lg border border-tertiary/30 bg-tertiary-container/10 p-3 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wider text-tertiary">
                  User A (You)
                </span>
                <button
                  onClick={() => dispatch({ type: 'UNDO', user: 'A' })}
                  className="flex items-center gap-1 rounded-md bg-tertiary-container text-on-tertiary-container px-2.5 py-1 text-xs font-bold cursor-pointer hover:opacity-90"
                >
                  <Undo2 className="w-3.5 h-3.5" /> Undo A
                </button>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => dispatch({ type: 'MOVE', user: 'A', x: 240, y: 90 })}
                  className="flex-1 flex items-center justify-center gap-1 rounded-md bg-surface-lowest hover:bg-surface-container border border-outline-variant px-2.5 py-1.5 text-xs font-semibold text-on-surface cursor-pointer"
                >
                  <Move className="w-3.5 h-3.5 text-tertiary" /> Move Right
                </button>
                <button
                  onClick={() => dispatch({ type: 'MOVE', user: 'A', x: 60, y: 80 })}
                  className="flex-1 flex items-center justify-center gap-1 rounded-md bg-surface-lowest hover:bg-surface-container border border-outline-variant px-2.5 py-1.5 text-xs font-semibold text-on-surface cursor-pointer"
                >
                  <Move className="w-3.5 h-3.5 text-tertiary" /> Move Left
                </button>
              </div>
            </div>

            {/* User B */}
            <div className="rounded-lg border border-error/30 bg-error-container/30 p-3 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wider text-error">
                  User B (Teammate)
                </span>
                <button
                  onClick={() => dispatch({ type: 'UNDO', user: 'B' })}
                  className="flex items-center gap-1 rounded-md bg-error-container text-on-error-container border border-error/30 px-2.5 py-1 text-xs font-bold cursor-pointer hover:opacity-90"
                >
                  <Undo2 className="w-3.5 h-3.5" /> Undo B
                </button>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => dispatch({ type: 'RECOLOR', user: 'B', fill: '#BA1A1A' })}
                  className="flex-1 flex items-center justify-center gap-1 rounded-md bg-surface-lowest hover:bg-surface-container border border-outline-variant px-2.5 py-1.5 text-xs font-semibold text-on-surface cursor-pointer"
                >
                  <Palette className="w-3.5 h-3.5 text-error" /> Paint Crimson
                </button>
                <button
                  onClick={() => dispatch({ type: 'RECOLOR', user: 'B', fill: '#006C4E' })}
                  className="flex-1 flex items-center justify-center gap-1 rounded-md bg-surface-lowest hover:bg-surface-container border border-outline-variant px-2.5 py-1.5 text-xs font-semibold text-on-surface cursor-pointer"
                >
                  <Palette className="w-3.5 h-3.5 text-secondary" /> Paint Emerald
                </button>
              </div>
            </div>
          </div>

          {/* Shared SVG Canvas */}
          <div className="relative flex-1 min-h-[220px] rounded-lg border border-outline-variant bg-surface-low overflow-hidden">
            <svg viewBox="0 0 400 220" className="w-full h-full">
              <rect
                x={pos.x}
                y={pos.y}
                width={90}
                height={64}
                rx={10}
                fill={fill}
                className="transition-all duration-500 ease-out"
              />
              <text
                x={pos.x + 45}
                y={pos.y + 36}
                textAnchor="middle"
                className="fill-white font-bold text-xs pointer-events-none transition-all duration-500 ease-out"
              >
                rect1
              </text>
            </svg>
          </div>
        </div>
      }
      right={
        <RevealPanel
          mode="log"
          done={state.history.done}
          undone={state.history.undone}
          lastEvent={state.lastEvent}
          log={state.log}
        />
      }
    />
  );
};
