import React, { useState } from 'react';
import { HelpCircle, CheckCircle2, XCircle, Sparkles } from 'lucide-react';

export type PredictOption = {
  id: string;
  label: string;
};

type PredictCardProps = {
  question: string;
  options: PredictOption[];
  correctId: string;
  explanation: string;
  onReveal: () => void;
};

export const PredictCard: React.FC<PredictCardProps> = ({
  question,
  options,
  correctId,
  explanation,
  onReveal,
}) => {
  const [selected, setSelected] = useState<string | null>(null);

  const handleSelect = (id: string) => {
    if (selected) return;
    setSelected(id);
  };

  const isCorrect = selected === correctId;

  return (
    <div className="rounded-xl border-[1.5px] border-outline-variant bg-surface-lowest p-5 shadow-sm animate-pop-in">
      <div className="flex items-center gap-2 text-primary text-xs font-bold uppercase tracking-wider mb-2">
        <HelpCircle className="w-4 h-4" />
        Predict Before You Reveal
      </div>
      <h3 className="font-headline text-lg font-bold text-on-surface mb-4">{question}</h3>

      <div className="grid gap-2.5">
        {options.map((opt) => {
          const isChosen = selected === opt.id;
          const isRight = opt.id === correctId;

          let style =
            'border-outline-variant bg-surface-low hover:border-primary hover:bg-surface-container text-on-surface';
          if (selected) {
            if (isRight) {
              style = 'border-secondary bg-secondary-container text-on-secondary-container';
            } else if (isChosen) {
              style = 'border-error bg-error-container text-on-error-container';
            } else {
              style = 'border-outline-variant bg-surface-container/50 text-on-surface-variant opacity-60';
            }
          }

          return (
            <button
              key={opt.id}
              onClick={() => handleSelect(opt.id)}
              disabled={selected !== null}
              className={`flex items-center justify-between rounded-lg border-[1.5px] px-4 py-3 text-left text-sm font-medium transition-all cursor-pointer disabled:cursor-default ${style}`}
            >
              <span>{opt.label}</span>
              {selected && isRight && <CheckCircle2 className="w-5 h-5 text-secondary shrink-0" />}
              {selected && isChosen && !isRight && (
                <XCircle className="w-5 h-5 text-error shrink-0" />
              )}
            </button>
          );
        })}
      </div>

      {selected && (
        <div className="mt-4 rounded-lg bg-surface-low border border-outline-variant p-4 animate-pop-in">
          <div className="flex items-center gap-2 font-bold text-sm mb-1">
            {isCorrect ? (
              <span className="text-secondary">Spot on!</span>
            ) : (
              <span className="text-primary">Not quite — here’s why:</span>
            )}
          </div>
          <p className="text-sm text-on-surface-variant leading-relaxed mb-3">{explanation}</p>
          <button
            onClick={onReveal}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-bold text-on-primary hover:bg-primary-container transition-colors cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            Watch the Engine Reveal
          </button>
        </div>
      )}
    </div>
  );
};
