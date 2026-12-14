import React, { useState } from 'react';
import { Mail, CreditCard, FileX, CheckCircle2, XCircle } from 'lucide-react';

type AnswerType = 'true-undo' | 'compensating' | 'depends';

type Scenario = {
  id: string;
  title: string;
  icon: React.ReactNode;
  correct: AnswerType;
  explanation: string;
};

const SCENARIOS: Scenario[] = [
  {
    id: 'email',
    title: 'A sent email',
    icon: <Mail className="w-6 h-6 text-tertiary" />,
    correct: 'compensating',
    explanation:
      'Once an email leaves the server, it cannot be pulled back. "Undo Send" just delays sending for a few seconds; after that, you can only send a follow-up.',
  },
  {
    id: 'payment',
    title: 'A completed bank payment',
    icon: <CreditCard className="w-6 h-6 text-secondary" />,
    correct: 'compensating',
    explanation:
      'After COMMIT, the ledger is permanent. Reversing it requires a brand-new compensating transaction (a refund).',
  },
  {
    id: 'shared-file',
    title: 'A shared file deleted after others edited it',
    icon: <FileX className="w-6 h-6 text-error" />,
    correct: 'depends',
    explanation:
      'Depends on the system: cloud drives with version history can restore it, while a raw filesystem delete without trash/backups is permanent.',
  },
];

const CHOICES: { id: AnswerType; label: string }[] = [
  { id: 'true-undo', label: 'True Undo' },
  { id: 'compensating', label: 'Compensating Action' },
  { id: 'depends', label: 'Depends on the System' },
];

export const Reversible: React.FC = () => {
  const [answers, setAnswers] = useState<Record<string, AnswerType>>({});

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-xl border-[1.5px] border-outline-variant bg-surface-lowest p-6 text-center shadow-sm">
        <h2 className="font-headline text-2xl font-bold text-on-surface mb-2">
          Is Everything Reversible?
        </h2>
        <p className="text-sm text-on-surface-variant max-w-xl mx-auto">
          Not everything can be undone. Sometimes software can only make amends. Classify these
          three real-world moments:
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {SCENARIOS.map((s) => {
          const picked = answers[s.id];
          const isRight = picked === s.correct;

          return (
            <div
              key={s.id}
              className="rounded-xl border-[1.5px] border-outline-variant bg-surface-lowest p-5 flex flex-col gap-4 shadow-sm"
            >
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-lg bg-surface-low border border-outline-variant flex items-center justify-center shrink-0">
                  {s.icon}
                </div>
                <h3 className="font-headline text-base font-bold text-on-surface">{s.title}</h3>
              </div>

              <div className="flex flex-col gap-2">
                {CHOICES.map((c) => {
                  const isChosen = picked === c.id;
                  const isCorrectChoice = c.id === s.correct;

                  let style =
                    'border-outline-variant bg-surface-low hover:border-primary hover:bg-surface-container text-on-surface';
                  if (picked) {
                    if (isCorrectChoice) {
                      style = 'border-secondary bg-secondary-container text-on-secondary-container';
                    } else if (isChosen) {
                      style = 'border-error bg-error-container text-on-error-container';
                    } else {
                      style = 'border-outline-variant bg-surface-container/40 text-outline opacity-60';
                    }
                  }

                  return (
                    <button
                      key={c.id}
                      onClick={() => setAnswers((prev) => ({ ...prev, [s.id]: c.id }))}
                      disabled={Boolean(picked)}
                      className={`flex items-center justify-between rounded-lg border-[1.5px] px-3.5 py-2.5 text-left text-xs font-bold transition-all cursor-pointer disabled:cursor-default ${style}`}
                    >
                      <span>{c.label}</span>
                      {picked && isCorrectChoice && (
                        <CheckCircle2 className="w-4 h-4 text-secondary shrink-0" />
                      )}
                      {picked && isChosen && !isCorrectChoice && (
                        <XCircle className="w-4 h-4 text-error shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {picked && (
                <div className="mt-auto rounded-lg bg-surface-low border border-outline-variant p-3 text-xs text-on-surface-variant leading-relaxed animate-pop-in">
                  <span
                    className={`font-bold mr-1.5 ${
                      isRight ? 'text-secondary' : 'text-primary'
                    }`}
                  >
                    {isRight ? 'Correct!' : 'Not quite:'}
                  </span>
                  {s.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
