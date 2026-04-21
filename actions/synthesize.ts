'use server';

import { anthropic, MODEL } from '@/lib/claude';
import { SYSTEM_PROMPT, synthesisPrompt } from '@/lib/prompts';
import { getDecision, updateDecisionStatus } from '@/db/queries/decisions';
import type { SynthesisResult } from '@/lib/types';

export async function synthesizeDecision(
  decisionId: string,
  swipedRight: string[],
  swipedLeft: string[]
): Promise<{ synthesis: SynthesisResult; error?: string }> {
  const decision = await getDecision(decisionId);
  if (!decision) return { synthesis: {} as SynthesisResult, error: 'Decision not found.' };

  const prompt = synthesisPrompt(decision.raw_input, swipedRight, swipedLeft);

  const response = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 512,
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: prompt }],
  });

  const text = response.content.find((c) => c.type === 'text')?.text ?? '';
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error('No JSON in synthesis response');

  const synthesis: SynthesisResult = JSON.parse(jsonMatch[0]);
  await updateDecisionStatus(decisionId, 'synthesized', { synthesis: JSON.stringify(synthesis) });

  return { synthesis };
}
