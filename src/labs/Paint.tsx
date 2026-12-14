import React, { useReducer, useState } from 'react';
import {
  commit,
  undo,
  redo,
  createInitialEngineState,
  EngineState,
} from '../engine/history';
import { LabShell, LabPhase } from '../shared/LabShell';
import { RevealPanel } from '../shared/RevealPanel';
import { Circle, Square, Triangle, Undo2, Redo2, Palette } from 'lucide-react';

type ShapeKind = 'circle' | 'square' | 'triangle';

type PaintAction =
  | { type: 'ADD_SHAPE'; kind: ShapeKind; color: string }
  | { type: 'RECOLOR'; target: string; color: string }
  | { type: 'UNDO' }
  | { type: 'REDO' }
  | { type: 'RESET' };

const COLORS = ['#005998', '#BA1A1A', '#006C4E', '#B45309', '#7C3AED'];

function paintReducer(state: EngineState, action: PaintAction): EngineState {
  switch (action.type) {
    case 'ADD_SHAPE': {
      const count = Object.keys(state.scene).length + 1;
      const id = `${action.kind}-${count}`;
      return commit(state, {
        user: 'A',
        target: id,
        property: 'shape',
        before: null,
        after: {
          kind: action.kind,
          color: action.color,
          x: 55 + ((count * 65) % 260),
          y: 75 + ((count * 35) % 110),
        },
        label: `Draw ${action.kind}`,
      });
    }
    case 'RECOLOR': {
      const current = state.scene[action.target]?.shape as
        | { kind: ShapeKind; color: string; x: number; y: number }
        | undefined;
      if (!current || current.color === action.color) return state;
      return commit(state, {
        user: 'A',
        target: action.target,
        property: 'shape',
        before: current,
        after: { ...current, color: action.color },
        label: `Recolour ${action.target}`,
      });
    }
    case 'UNDO':
      return undo(state, 'A');
    case 'REDO':
      return redo(state, 'A');
    case 'RESET':
      return createInitialEngineState();
  }
}

export const Paint: React.FC = () => {
  const [state, dispatch] = useReducer(paintReducer, undefined, () => createInitialEngineState());
  const [phase, setPhase] = useState<LabPhase>('try');
  const [activeColor, setActiveColor] = useState<string>(COLORS[0]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const shapes = Object.entries(state.scene).filter(([, props]) => props.shape);

  return (
    <LabShell
      title="Lab 1: Paint — Undo & Redo Stacks"
      subtitle="Add shapes, recolour them, then Undo & Redo to see how the two stacks trade entries."
      phase={phase}
      onPhaseChange={setPhase}
      onReset={() => {
        dispatch({ type: 'RESET' });
        setSelectedId(null);
      }}
      predictQuestion="You draw a circle, press Undo, and then draw a square. Can you Redo the circle?"
      predictOptions={[
        { id: 'yes', label: 'Yes — the circle is still saved in Redo history.' },
        { id: 'no', label: 'No — drawing the square clears the Redo stack.' },
        { id: 'maybe', label: 'Only if you undo the square first.' },
      ]}
      predictCorrectId="no"
      predictExplanation="In most editors, performing a new action after an Undo branches the timeline and clears the Redo stack so history stays linear."
      left={
        <div className="rounded-xl border-[1.5px] border-outline-variant bg-surface-lowest p-4 flex flex-col gap-4 h-full shadow-sm">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                onClick={() => dispatch({ type: 'ADD_SHAPE', kind: 'circle', color: activeColor })}
                className="flex items-center gap-1.5 rounded-lg bg-surface-low hover:bg-surface-container border border-outline-variant px-3 py-2 text-xs font-bold text-on-surface cursor-pointer transition-colors"
              >
                <Circle className="w-4 h-4 text-tertiary" /> Circle
              </button>
              <button
                onClick={() => dispatch({ type: 'ADD_SHAPE', kind: 'square', color: activeColor })}
                className="flex items-center gap-1.5 rounded-lg bg-surface-low hover:bg-surface-container border border-outline-variant px-3 py-2 text-xs font-bold text-on-surface cursor-pointer transition-colors"
              >
                <Square className="w-4 h-4 text-secondary" /> Square
              </button>
              <button
                onClick={() => dispatch({ type: 'ADD_SHAPE', kind: 'triangle', color: activeColor })}
                className="flex items-center gap-1.5 rounded-lg bg-surface-low hover:bg-surface-container border border-outline-variant px-3 py-2 text-xs font-bold text-on-surface cursor-pointer transition-colors"
              >
                <Triangle className="w-4 h-4 text-primary" /> Triangle
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => dispatch({ type: 'UNDO' })}
                disabled={state.history.done.length === 0}
                className="flex items-center gap-1 rounded-lg bg-secondary-container hover:opacity-90 disabled:opacity-35 border border-secondary/30 px-3 py-2 text-xs font-bold text-on-secondary-container cursor-pointer disabled:cursor-not-allowed transition-opacity"
              >
                <Undo2 className="w-4 h-4" /> Undo
              </button>
              <button
                onClick={() => dispatch({ type: 'REDO' })}
                disabled={state.history.undone.length === 0}
                className="flex items-center gap-1 rounded-lg bg-surface-container hover:bg-surface-high disabled:opacity-35 border border-primary/30 px-3 py-2 text-xs font-bold text-primary cursor-pointer disabled:cursor-not-allowed transition-colors"
              >
                <Redo2 className="w-4 h-4" /> Redo
              </button>
            </div>
          </div>

          {/* Colour Picker */}
          <div className="flex items-center gap-2 text-xs text-on-surface-variant">
            <Palette className="w-4 h-4" />
            <span className="font-semibold">Colour:</span>
            {COLORS.map((c) => (
              <button
                key={c}
                onClick={() => {
                  setActiveColor(c);
                  if (selectedId && state.scene[selectedId]) {
                    dispatch({ type: 'RECOLOR', target: selectedId, color: c });
                  }
                }}
                className={`w-6 h-6 rounded-full border-2 transition-transform cursor-pointer ${
                  activeColor === c ? 'border-on-surface scale-110' : 'border-outline-variant'
                }`}
                style={{ backgroundColor: c }}
                aria-label={`Select color ${c}`}
              />
            ))}
            {selectedId && state.scene[selectedId] && (
              <span className="ml-2 text-[11px] font-semibold text-primary">
                Click a colour to recolour {selectedId}
              </span>
            )}
          </div>

          {/* SVG Canvas */}
          <div className="relative flex-1 min-h-[240px] rounded-lg border border-outline-variant bg-surface-low overflow-hidden">
            <svg viewBox="0 0 400 240" className="w-full h-full">
              {shapes.length === 0 && (
                <text
                  x="200"
                  y="125"
                  textAnchor="middle"
                  className="fill-outline text-xs font-medium"
                >
                  Click Circle, Square, or Triangle to draw
                </text>
              )}
              {shapes.map(([id, props]) => {
                const s = props.shape as { kind: ShapeKind; color: string; x: number; y: number };
                const isSel = selectedId === id;
                const stroke = isSel ? 'var(--color-on-surface)' : 'transparent';

                if (s.kind === 'circle') {
                  return (
                    <circle
                      key={id}
                      cx={s.x}
                      cy={s.y}
                      r={26}
                      fill={s.color}
                      stroke={stroke}
                      strokeWidth={3}
                      onClick={() => setSelectedId(id)}
                      className="cursor-pointer transition-all duration-300"
                    />
                  );
                }
                if (s.kind === 'square') {
                  return (
                    <rect
                      key={id}
                      x={s.x - 24}
                      y={s.y - 24}
                      width={48}
                      height={48}
                      rx={8}
                      fill={s.color}
                      stroke={stroke}
                      strokeWidth={3}
                      onClick={() => setSelectedId(id)}
                      className="cursor-pointer transition-all duration-300"
                    />
                  );
                }
                return (
                  <polygon
                    key={id}
                    points={`${s.x},${s.y - 28} ${s.x - 26},${s.y + 22} ${s.x + 26},${s.y + 22}`}
                    fill={s.color}
                    stroke={stroke}
                    strokeWidth={3}
                    onClick={() => setSelectedId(id)}
                    className="cursor-pointer transition-all duration-300"
                  />
                );
              })}
            </svg>
          </div>
        </div>
      }
      right={
        <RevealPanel
          mode="stacks"
          done={state.history.done}
          undone={state.history.undone}
          lastEvent={state.lastEvent}
        />
      }
    />
  );
};
