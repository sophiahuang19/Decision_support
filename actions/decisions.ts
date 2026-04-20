'use server';

import { nanoid } from 'nanoid';
import { answerSubQuestion, updateDecisionStatus, insertOutcome } from '@/db/queries/decisions';

export async function submitAnswer(subQuestionId: string, answerText: string): Promise<void> {
  answerSubQuestion(subQuestionId, answerText);
}

export async function logFinalChoice(decisionId: string, choice: string): Promise<void> {
  updateDecisionStatus(decisionId, 'logged', {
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
  insertOutcome({
    id: `out_${nanoid(8)}`,
    decision_id: decisionId,
    recorded_at: Date.now(),
    satisfaction,
    regret: regret ? 1 : 0,
    outcome_notes: notes || null,
  });
}
