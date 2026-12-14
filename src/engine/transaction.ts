export type TransferStepType = 'begin' | 'debit' | 'credit' | 'commit' | 'failure' | 'rollback';

export type TransferFrame = {
  step: number;
  type: TransferStepType;
  label: string;
  detail: string;
  balanceA: number;
  balanceB: number;
  walEntry: string;
};

/**
 * Return one frame per step: begin, debit, credit, commit.
 * On failure, add a rollback frame with the starting balances.
 */
export function runTransfer(
  startA: number,
  startB: number,
  amount: number,
  failHalfway: boolean
): TransferFrame[] {
  const frames: TransferFrame[] = [
    {
      step: 1,
      type: 'begin',
      label: 'BEGIN TRANSACTION',
      detail: `Snapshot saved: A = ₹${startA}, B = ₹${startB}`,
      balanceA: startA,
      balanceB: startB,
      walEntry: `TX_START (A:${startA}, B:${startB})`,
    },
    {
      step: 2,
      type: 'debit',
      label: `DEBIT Account A (-₹${amount})`,
      detail: `A's balance drops to ₹${startA - amount}. B has not received it yet.`,
      balanceA: startA - amount,
      balanceB: startB,
      walEntry: `DEBIT A: ${startA} -> ${startA - amount}`,
    },
  ];

  if (failHalfway) {
    frames.push({
      step: 3,
      type: 'failure',
      label: 'POWER / NETWORK FAILURE!',
      detail: 'Plug pulled before Account B could be credited. Money is in limbo!',
      balanceA: startA - amount,
      balanceB: startB,
      walEntry: `ERROR: CONNECTION_LOST_BEFORE_CREDIT`,
    });
    frames.push({
      step: 4,
      type: 'rollback',
      label: 'AUTOMATIC ROLLBACK',
      detail: `Database replays WAL snapshot in reverse: A restored to ₹${startA}, B stays ₹${startB}.`,
      balanceA: startA,
      balanceB: startB,
      walEntry: `ROLLBACK -> A:${startA}, B:${startB}`,
    });
    return frames;
  }

  frames.push({
    step: 3,
    type: 'credit',
    label: `CREDIT Account B (+₹${amount})`,
    detail: `B's balance increases to ₹${startB + amount}.`,
    balanceA: startA - amount,
    balanceB: startB + amount,
    walEntry: `CREDIT B: ${startB} -> ${startB + amount}`,
  });

  frames.push({
    step: 4,
    type: 'commit',
    label: 'COMMIT TRANSACTION',
    detail: 'Both changes are now permanent. Reversing this requires a new compensating transfer.',
    balanceA: startA - amount,
    balanceB: startB + amount,
    walEntry: `TX_COMMIT (FINAL A:${startA - amount}, B:${startB + amount})`,
  });

  return frames;
}
