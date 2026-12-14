import React from 'react';
import { Action, EngineEvent } from '../engine/history';
import { ArrowRight, ArrowLeft, Layers, Flame, Cpu, AlertTriangle } from 'lucide-react';

type RevealPanelProps = {
  mode: 'stacks' | 'log' | 'groups';
  done: Action[];
  undone: Action[];
  lastEvent: EngineEvent | null;
  log?: EngineEvent[];
};

function formatVal(v: unknown): string {
  if (v === null || v === undefined) return '∅';
  if (typeof v === 'object') {
    const obj = v as Record<string, unknown>;
    if ('x' in obj && 'y' in obj) return `(${obj.x},${obj.y})`;
    return JSON.stringify(v);
  }
  return String(v);
}

const MemoryBlock: React.FC<{
  action: Action;
  isTop?: boolean;
  variant: 'done' | 'undone';
}> = ({ action, isTop, variant }) => {
  const userBadge =
    action.user === 'A'
      ? 'bg-tertiary-container text-on-tertiary-container border-tertiary/30'
      : 'bg-error-container text-on-error-container border-error/30';

  const borderStyle =
    variant === 'done'
      ? isTop
        ? 'border-secondary bg-secondary-container/40 shadow-sm'
        : 'border-outline-variant bg-surface-lowest'
      : isTop
      ? 'border-primary bg-surface-container shadow-sm'
      : 'border-outline-variant bg-surface-low opacity-85';

  return (
    <div
      className={`rounded-lg border-[1.5px] p-2.5 text-xs transition-all animate-pop-in ${borderStyle}`}
    >
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <div className="flex items-center gap-1.5">
          <span className={`px-1.5 py-0.5 rounded border font-bold text-[10px] ${userBadge}`}>
            User {action.user}
          </span>
          <span className="font-semibold text-on-surface truncate max-w-[130px]">
            {action.label ?? `${action.target}.${action.property}`}
          </span>
        </div>
        {action.group !== undefined && (
          <span className="px-1.5 py-0.5 rounded bg-surface-high text-on-surface-variant border border-outline-variant font-mono text-[10px]">
            Grp #{action.group}
          </span>
        )}
        {isTop && (
          <span className="text-[10px] font-bold uppercase tracking-wider text-primary">
            TOP
          </span>
        )}
      </div>
      <div className="flex items-center gap-1.5 font-mono text-[11px] text-on-surface-variant bg-surface-low rounded px-2 py-1 border border-outline-variant/60">
        <span className="text-outline">{action.property}:</span>
        <span className="text-error truncate max-w-[70px]">{formatVal(action.before)}</span>
        <span className="text-outline">→</span>
        <span className="text-secondary truncate max-w-[70px]">{formatVal(action.after)}</span>
      </div>
    </div>
  );
};

export const RevealPanel: React.FC<RevealPanelProps> = ({
  mode,
  done,
  undone,
  lastEvent,
  log = [],
}) => {
  const isClearRedo = lastEvent?.type === 'clear-redo';
  const isSkip = lastEvent?.type === 'undo-skip';

  return (
    <div className="rounded-xl border-[1.5px] border-outline-variant bg-surface-lowest p-4 flex flex-col gap-3 h-full shadow-sm">
      {/* Live CPU / Memory Status Banner */}
      <div
        className={`rounded-lg border-[1.5px] px-3 py-2 text-xs font-semibold flex items-center gap-2 transition-all ${
          isSkip
            ? 'border-error bg-error-container text-on-error-container animate-shred'
            : isClearRedo
            ? 'border-primary bg-surface-container text-primary animate-shred'
            : 'border-outline-variant bg-surface-low text-on-surface'
        }`}
      >
        {isSkip ? (
          <AlertTriangle className="w-4 h-4 text-error shrink-0" />
        ) : isClearRedo ? (
          <Flame className="w-4 h-4 text-primary shrink-0" />
        ) : (
          <Cpu className="w-4 h-4 text-secondary shrink-0" />
        )}
        <span className="truncate">
          {lastEvent ? lastEvent.message : 'Memory idle — perform an action to watch the engine'}
        </span>
      </div>

      {mode === 'stacks' && (
        <div className="grid grid-cols-2 gap-3 flex-1 min-h-[240px]">
          {/* Undo Stack */}
          <div className="rounded-lg border border-outline-variant bg-surface-low p-3 flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-secondary flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" /> Undo Stack
              </span>
              <span className="text-[11px] font-mono text-on-surface-variant">{done.length}</span>
            </div>
            <div className="flex flex-col-reverse gap-2 overflow-y-auto flex-1 justify-end">
              {done.length === 0 ? (
                <div className="text-center text-xs text-outline py-8 border border-dashed border-outline-variant rounded-md">
                  Empty Stack
                </div>
              ) : (
                done.map((action, i) => (
                  <MemoryBlock
                    key={action.id}
                    action={action}
                    variant="done"
                    isTop={i === done.length - 1}
                  />
                ))
              )}
            </div>
          </div>

          {/* Redo Stack */}
          <div className="rounded-lg border border-outline-variant bg-surface-low p-3 flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-primary flex items-center gap-1.5">
                {lastEvent?.type === 'undo' ? (
                  <ArrowRight className="w-3.5 h-3.5 animate-pulse" />
                ) : lastEvent?.type === 'redo' ? (
                  <ArrowLeft className="w-3.5 h-3.5 animate-pulse" />
                ) : null}
                Redo Stack
              </span>
              <span className="text-[11px] font-mono text-on-surface-variant">{undone.length}</span>
            </div>
            <div className="flex flex-col-reverse gap-2 overflow-y-auto flex-1 justify-end">
              {undone.length === 0 ? (
                <div
                  className={`text-center text-xs py-8 border border-dashed rounded-md ${
                    isClearRedo
                      ? 'border-primary text-primary bg-surface-container animate-shred'
                      : 'border-outline-variant text-outline'
                  }`}
                >
                  {isClearRedo ? '🔥 Redo Stack Cleared!' : 'Empty Stack'}
                </div>
              ) : (
                undone.map((action, i) => (
                  <MemoryBlock
                    key={action.id}
                    action={action}
                    variant="undone"
                    isTop={i === undone.length - 1}
                  />
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {mode === 'log' && (
        <div className="rounded-lg border border-outline-variant bg-surface-low p-3 flex-1 min-h-[240px] flex flex-col gap-2 overflow-y-auto">
          <div className="text-xs font-bold uppercase tracking-wider text-tertiary mb-1">
            Event Log (Tagged by User & Property)
          </div>
          {log.length === 0 ? (
            <div className="text-center text-xs text-outline py-10">No events recorded yet.</div>
          ) : (
            [...log].reverse().map((ev, idx) => (
              <div
                key={idx}
                className={`rounded-md border px-3 py-2 text-xs animate-slide-right ${
                  ev.type === 'undo-skip'
                    ? 'border-error bg-error-container text-on-error-container'
                    : ev.user === 'A'
                    ? 'border-tertiary/30 bg-tertiary-container/15 text-on-surface'
                    : 'border-error/30 bg-error-container/40 text-on-surface'
                }`}
              >
                <span className="font-bold mr-1.5 font-mono">[{ev.type.toUpperCase()}]</span>
                {ev.message}
              </div>
            ))
          )}
        </div>
      )}

      {mode === 'groups' && (
        <div className="rounded-lg border border-outline-variant bg-surface-low p-3 flex-1 min-h-[240px] flex flex-col gap-2 overflow-y-auto">
          <div className="text-xs font-bold uppercase tracking-wider text-primary mb-1">
            Grouped Undo Stack (1 Block = 1 Undo)
          </div>
          {done.length === 0 ? (
            <div className="text-center text-xs text-outline py-10">
              Start typing to see keystrokes bundle into groups...
            </div>
          ) : (
            <div className="flex flex-col-reverse gap-2">
              {done.map((action, i) => (
                <MemoryBlock
                  key={action.id}
                  action={action}
                  variant="done"
                  isTop={i === done.length - 1}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
