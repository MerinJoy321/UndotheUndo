import React, { useReducer, useRef, useState } from 'react';
import {
  commit,
  undo,
  createInitialEngineState,
  EngineState,
} from '../engine/history';
import { LabShell, LabPhase } from '../shared/LabShell';
import { RevealPanel } from '../shared/RevealPanel';
import { Undo2, Bold, Type } from 'lucide-react';

const INITIAL_DOC = {
  doc: {
    content: '',
    bold: false,
  },
};

type WordAction =
  | { type: 'TYPE'; nextText: string; group: number }
  | { type: 'TOGGLE_BOLD'; group: number }
  | { type: 'UNDO' }
  | { type: 'RESET' };

function wordReducer(state: EngineState, action: WordAction): EngineState {
  switch (action.type) {
    case 'TYPE': {
      const before = (state.scene.doc?.content as string) ?? '';
      if (before === action.nextText) return state;
      return commit(state, {
        user: 'A',
        target: 'doc',
        property: 'content',
        before,
        after: action.nextText,
        group: action.group,
        label: `Type "${action.nextText}"`,
      });
    }
    case 'TOGGLE_BOLD': {
      const before = Boolean(state.scene.doc?.bold);
      return commit(state, {
        user: 'A',
        target: 'doc',
        property: 'bold',
        before,
        after: !before,
        group: action.group,
        label: !before ? 'Bold ON' : 'Bold OFF',
      });
    }
    case 'UNDO':
      return undo(state, 'A');
    case 'RESET':
      return createInitialEngineState(INITIAL_DOC);
  }
}

export const WordProcessor: React.FC = () => {
  const [state, dispatch] = useReducer(wordReducer, undefined, () =>
    createInitialEngineState(INITIAL_DOC)
  );
  const [phase, setPhase] = useState<LabPhase>('try');

  const groupRef = useRef(1);
  const lastKeyTimeRef = useRef(0);

  const content = (state.scene.doc?.content as string) ?? '';
  const isBold = Boolean(state.scene.doc?.bold);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const nextText = e.target.value;
    const now = Date.now();
    const paused = now - lastKeyTimeRef.current > 1000;
    const endedWithSpace = nextText.endsWith(' ') && nextText.length > content.length;

    if (paused && lastKeyTimeRef.current !== 0) {
      groupRef.current += 1;
    }

    dispatch({ type: 'TYPE', nextText, group: groupRef.current });

    if (endedWithSpace) {
      groupRef.current += 1;
    }
    lastKeyTimeRef.current = now;
  };

  const handleBold = () => {
    groupRef.current += 1;
    dispatch({ type: 'TOGGLE_BOLD', group: groupRef.current });
    groupRef.current += 1;
  };

  return (
    <LabShell
      title="Lab 4: Word Processor — Grouped Typing"
      subtitle="Type a sentence, bold it, and press Undo. Notice how keystrokes bundle into chunks."
      phase={phase}
      onPhaseChange={setPhase}
      onReset={() => {
        dispatch({ type: 'RESET' });
        groupRef.current = 1;
        lastKeyTimeRef.current = 0;
      }}
      predictQuestion='You type "hello world" without pausing, then press Undo once. What is left?'
      predictOptions={[
        { id: 'd', label: '"hello worl" — only the last letter is removed.' },
        { id: 'hello', label: '"hello " — the entire last typing group ("world") is removed.' },
        { id: 'empty', label: 'Nothing — the whole sentence is cleared.' },
      ]}
      predictCorrectId="hello"
      predictExplanation="Word processors group keystrokes into chunks (e.g., separated by spaces or a 1-second pause) so pressing Undo removes a meaningful word instead of one letter at a time."
      left={
        <div className="rounded-xl border-[1.5px] border-outline-variant bg-surface-lowest p-5 flex flex-col gap-4 h-full shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                onClick={handleBold}
                className={`flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-bold cursor-pointer transition-colors ${
                  isBold
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-surface-low text-on-surface border-outline-variant hover:bg-surface-container'
                }`}
              >
                <Bold className="w-4 h-4" /> Bold
              </button>
              <span className="text-xs text-on-surface-variant flex items-center gap-1">
                <Type className="w-3.5 h-3.5" /> New group after space or 1s pause
              </span>
            </div>

            <button
              onClick={() => dispatch({ type: 'UNDO' })}
              disabled={state.history.done.length === 0}
              className="flex items-center gap-1.5 rounded-lg bg-secondary-container hover:opacity-90 disabled:opacity-35 border border-secondary/30 px-3.5 py-2 text-xs font-bold text-on-secondary-container cursor-pointer disabled:cursor-not-allowed transition-opacity"
            >
              <Undo2 className="w-4 h-4" /> Undo
            </button>
          </div>

          <textarea
            value={content}
            onChange={handleChange}
            placeholder='Try typing "hello world" here...'
            rows={7}
            className={`w-full flex-1 rounded-lg border border-outline-variant bg-surface-low p-4 text-base text-on-surface placeholder:text-outline focus:outline-none focus:border-primary resize-none ${
              isBold ? 'font-extrabold' : 'font-normal'
            }`}
          />
        </div>
      }
      right={
        <RevealPanel
          mode="groups"
          done={state.history.done}
          undone={state.history.undone}
          lastEvent={state.lastEvent}
        />
      }
    />
  );
};
