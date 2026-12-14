import React, { useState, useEffect } from 'react';
import { runTransfer, TransferFrame } from '../engine/transaction';
import { LabShell, LabPhase } from '../shared/LabShell';
import { Zap, Play, RotateCcw, Database, ArrowRight } from 'lucide-react';

export const BankTransfer: React.FC = () => {
  const [phase, setPhase] = useState<LabPhase>('try');
  const [failHalfway, setFailHalfway] = useState(true);
  const [frames, setFrames] = useState<TransferFrame[]>([]);
  const [frameIdx, setFrameIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const currentFrame: TransferFrame = frames[frameIdx] ?? {
    step: 0,
    type: 'begin',
    label: 'READY',
    detail: 'Click "Send ₹500" to start the atomic database transaction.',
    balanceA: 1000,
    balanceB: 500,
    walEntry: 'IDLE',
  };

  useEffect(() => {
    if (!isPlaying || frames.length === 0) return;
    if (frameIdx >= frames.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = setTimeout(() => {
      setFrameIdx((i) => i + 1);
    }, 950);
    return () => clearTimeout(timer);
  }, [isPlaying, frameIdx, frames]);

  const startTransfer = (shouldFail: boolean) => {
    setFailHalfway(shouldFail);
    const nextFrames = runTransfer(1000, 500, 500, shouldFail);
    setFrames(nextFrames);
    setFrameIdx(0);
    setIsPlaying(true);
  };

  const reset = () => {
    setFrames([]);
    setFrameIdx(0);
    setIsPlaying(false);
  };

  return (
    <LabShell
      title="Lab 3: Bank Transfer — Atomic Rollback"
      subtitle="Send ₹500 from Account A to Account B, then pull the plug halfway through."
      phase={phase}
      onPhaseChange={setPhase}
      onReset={reset}
      predictQuestion="Account A has been debited ₹500, but the power cuts out before Account B is credited. What happens?"
      predictOptions={[
        { id: 'lost', label: 'The ₹500 vanishes into thin air.' },
        { id: 'rollback', label: 'The database rolls back the debit so A still has ₹1000.' },
        { id: 'credit', label: 'Account B gets credited anyway when power returns.' },
      ]}
      predictCorrectId="rollback"
      predictExplanation="Databases wrap transfers in an atomic transaction. Using a Write-Ahead Log (WAL), any failure before COMMIT triggers an automatic ROLLBACK to the starting balances."
      left={
        <div className="rounded-xl border-[1.5px] border-outline-variant bg-surface-lowest p-5 flex flex-col gap-5 h-full shadow-sm">
          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => startTransfer(false)}
              className="flex items-center gap-2 rounded-lg bg-secondary-container hover:opacity-90 border border-secondary/30 px-4 py-2.5 text-xs font-bold text-on-secondary-container cursor-pointer transition-opacity"
            >
              <Play className="w-4 h-4" /> Send ₹500 (Normal)
            </button>
            <button
              onClick={() => startTransfer(true)}
              className="flex items-center gap-2 rounded-lg bg-error-container hover:opacity-90 border border-error/30 px-4 py-2.5 text-xs font-bold text-on-error-container cursor-pointer transition-opacity"
            >
              <Zap className="w-4 h-4" /> Send ₹500 & Pull Plug Halfway!
            </button>
            {frames.length > 0 && (
              <button
                onClick={reset}
                className="ml-auto flex items-center gap-1 rounded-lg bg-surface-low hover:bg-surface-container border border-outline-variant px-3 py-2 text-xs font-bold text-on-surface cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Clear
              </button>
            )}
          </div>

          {/* Cartoon Vaults */}
          <div className="grid grid-cols-3 items-center gap-3 rounded-xl border border-outline-variant bg-surface-low p-5">
            <div className="rounded-lg border-[1.5px] border-tertiary/40 bg-surface-lowest p-4 text-center transition-all shadow-sm">
              <div className="text-xs font-bold uppercase text-tertiary mb-1">Account A</div>
              <div className="text-2xl font-black text-on-surface font-mono">
                ₹{currentFrame.balanceA}
              </div>
            </div>

            <div className="flex flex-col items-center justify-center gap-2">
              <div
                className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${
                  currentFrame.type === 'failure'
                    ? 'bg-error-container border-error text-on-error-container animate-shred'
                    : currentFrame.type === 'rollback'
                    ? 'bg-surface-container border-primary text-primary'
                    : currentFrame.type === 'commit'
                    ? 'bg-secondary-container border-secondary text-on-secondary-container'
                    : 'bg-surface-lowest border-outline-variant text-on-surface-variant'
                }`}
              >
                {currentFrame.type === 'failure'
                  ? '⚡ ZAP!'
                  : currentFrame.type === 'rollback'
                  ? '↩ ROLLBACK'
                  : currentFrame.type === 'commit'
                  ? '✓ COMMITTED'
                  : '₹500'}
              </div>
              <ArrowRight
                className={`w-5 h-5 ${
                  currentFrame.type === 'rollback' ? 'rotate-180 text-primary' : 'text-outline'
                } transition-transform duration-300`}
              />
            </div>

            <div className="rounded-lg border-[1.5px] border-secondary/40 bg-surface-lowest p-4 text-center transition-all shadow-sm">
              <div className="text-xs font-bold uppercase text-secondary mb-1">Account B</div>
              <div className="text-2xl font-black text-on-surface font-mono">
                ₹{currentFrame.balanceB}
              </div>
            </div>
          </div>

          {/* Status Banner */}
          <div className="rounded-lg border border-outline-variant bg-surface-low p-3.5 text-sm text-on-surface-variant">
            <span className="font-bold text-primary mr-2">{currentFrame.label}:</span>
            {currentFrame.detail}
          </div>
        </div>
      }
      right={
        <div className="rounded-xl border-[1.5px] border-outline-variant bg-surface-lowest p-4 flex flex-col gap-3 h-full shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-primary flex items-center gap-1.5">
              <Database className="w-4 h-4" /> Write-Ahead Transaction Log (WAL)
            </span>
            <span className="text-[11px] font-mono text-on-surface-variant">
              {failHalfway ? 'Mode: Failure' : 'Mode: Normal'}
            </span>
          </div>

          <div className="flex flex-col gap-2 flex-1 overflow-y-auto">
            {frames.length === 0 ? (
              <div className="text-center text-xs text-outline py-12 border border-dashed border-outline-variant rounded-lg">
                Start a transfer to watch the database log each step.
              </div>
            ) : (
              frames.slice(0, frameIdx + 1).map((f) => (
                <div
                  key={f.step}
                  className={`rounded-lg border-[1.5px] p-3 text-xs animate-pop-in ${
                    f.type === 'failure'
                      ? 'border-error bg-error-container text-on-error-container animate-shred'
                      : f.type === 'rollback'
                      ? 'border-primary bg-surface-container text-primary'
                      : f.type === 'commit'
                      ? 'border-secondary bg-secondary-container text-on-secondary-container'
                      : 'border-outline-variant bg-surface-low text-on-surface'
                  }`}
                >
                  <div className="flex items-center justify-between font-bold mb-1">
                    <span>
                      Step {f.step}: {f.label}
                    </span>
                    <span className="font-mono text-[11px] opacity-80">
                      A:₹{f.balanceA} | B:₹{f.balanceB}
                    </span>
                  </div>
                  <div className="font-mono text-[11px] opacity-80">{f.walEntry}</div>
                </div>
              ))
            )}
          </div>
        </div>
      }
    />
  );
};
