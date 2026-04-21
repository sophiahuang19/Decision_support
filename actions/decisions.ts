'use server';

import { nanoid } from 'nanoid';
import { answerSubQuestion, updateDecisionStatus, insertOutcome } from '@/db/queries/decisions';

export async function submitAnswer(subQuestionId: string, answerText: string): Promise<void> {
  await answerSubQuestion(subQuestionId, answerText);
}

export async function logFinalChoice(decisionId: string, choice: string): Promise<void> {
  await updateDecisionStatus(decisionId, 'logged', {
    final_choice: choice,
    final_choice_at: Date.now(),
  });
}

export async function recordOutcome(
  decisionId: string,
  satisfaction: number,
  regret: boolean,
  notes: string
): Promise<void> {
  await insertOutcome({
    id: `out_${nanoid(8)}`,
    decision_id: decisionId,
    recorded_at: Date.now(),
    satisfaction,
    regret: regret ? 1 : 0,
    outcome_notes: notes || null,
  });
}
