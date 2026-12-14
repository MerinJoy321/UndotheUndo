import React from 'react';
import { RotateCcw, Play, HelpCircle, Eye } from 'lucide-react';
import { PredictCard, PredictOption } from './PredictCard';

export type LabPhase = 'try' | 'predict' | 'reveal';

type LabShellProps = {
  title: string;
  subtitle: string;
  phase: LabPhase;
  onPhaseChange: (phase: LabPhase) => void;
  onReset: () => void;
  predictQuestion: string;
  predictOptions: PredictOption[];
  predictCorrectId: string;
  predictExplanation: string;
  left: React.ReactNode;
  right: React.ReactNode;
};

export const LabShell: React.FC<LabShellProps> = ({
  title,
  subtitle,
  phase,
  onPhaseChange,
  onReset,
  predictQuestion,
  predictOptions,
  predictCorrectId,
  predictExplanation,
  left,
  right,
}) => {
  const steps: { id: LabPhase; label: string; icon: React.ReactNode }[] = [
    { id: 'try', label: '1. Try It', icon: <Play className="w-3.5 h-3.5" /> },
    { id: 'predict', label: '2. Predict', icon: <HelpCircle className="w-3.5 h-3.5" /> },
    { id: 'reveal', label: '3. Reveal', icon: <Eye className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="flex flex-col gap-5">
      {/* Header + Phase Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border-[1.5px] border-outline-variant bg-surface-lowest px-5 py-4 shadow-sm">
        <div>
          <h2 className="font-headline text-xl font-bold text-on-surface tracking-tight">{title}</h2>
          <p className="text-sm text-on-surface-variant">{subtitle}</p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-lg bg-surface-container p-1 border border-outline-variant">
            {steps.map((s) => (
              <button
                key={s.id}
                onClick={() => onPhaseChange(s.id)}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                  phase === s.id
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {s.icon}
                {s.label}
              </button>
            ))}
          </div>

          <button
            onClick={onReset}
            title="Reset Lab"
            className="flex items-center gap-1.5 rounded-lg border-[1.5px] border-outline-variant bg-surface-low px-3 py-2 text-xs font-bold text-on-surface hover:bg-surface-container transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Main Split View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 flex flex-col">{left}</div>

        <div className="lg:col-span-5 flex flex-col">
          {phase === 'try' && (
            <div className="rounded-xl border-2 border-dashed border-outline-variant bg-surface-low p-6 flex flex-col items-center justify-center text-center h-full min-h-[280px] gap-4">
              <div className="w-12 h-12 rounded-xl bg-surface-container border border-outline-variant flex items-center justify-center text-primary">
                <HelpCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-headline text-base font-bold text-on-surface mb-1">
                  Experiment first, then predict!
                </h3>
                <p className="text-sm text-on-surface-variant max-w-xs">
                  Play with the mini-app on the left. When you’re ready, test your intuition before
                  peeking inside memory.
                </p>
              </div>
              <button
                onClick={() => onPhaseChange('predict')}
                className="rounded-lg bg-primary px-5 py-2.5 text-sm font-bold text-on-primary hover:bg-primary-container transition-colors cursor-pointer animate-pulse-glow"
              >
                Ready to Predict →
              </button>
            </div>
          )}

          {phase === 'predict' && (
            <PredictCard
              question={predictQuestion}
              options={predictOptions}
              correctId={predictCorrectId}
              explanation={predictExplanation}
              onReveal={() => onPhaseChange('reveal')}
            />
          )}

          {phase === 'reveal' && right}
        </div>
      </div>
    </div>
  );
};
