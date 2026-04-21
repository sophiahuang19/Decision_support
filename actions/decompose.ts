'use server';

import { nanoid } from 'nanoid';
import { z } from 'zod';
import { anthropic, MODEL } from '@/lib/claude';
import { SYSTEM_PROMPT, decompositionPrompt } from '@/lib/prompts';
import { createDecision, updateDecisionStatus } from '@/db/queries/decisions';
import type { Domain, FactorCard } from '@/lib/types';

const DecompositionSchema = z.object({
  domain: z.string(),
  cards: z.array(
    z.object({
      label: z.string(),
      description: z.string(),
    })
  ).min(3).max(8),
});

async function callClaude(prompt: string): Promise<z.infer<typeof DecompositionSchema>> {
  const response = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 1024,
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: prompt }],
  });

  const text = response.content.find((c) => c.type === 'text')?.text ?? '';
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error('No JSON in response');
  return DecompositionSchema.parse(JSON.parse(jsonMatch[0]));
}

export async function decomposeDecision(rawInput: string): Promise<{
  decisionId: string;
  cards: FactorCard[];
  error?: string;
}> {
  const prompt = decompositionPrompt(rawInput);

  let parsed: z.infer<typeof DecompositionSchema>;
  try {
    parsed = await callClaude(prompt);
  } catch {
    try {
      parsed = await callClaude(prompt + '\n\nIMPORTANT: Respond with only valid JSON matching the specified structure.');
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      console.error('[decompose] Claude API error:', msg);
      return { decisionId: '', cards: [], error: msg };
    }
  }

  const decisionId = `dec_${nanoid(8)}`;

  await createDecision({
    id: decisionId,
    created_at: Date.now(),
    title: rawInput.slice(0, 80),
    raw_input: rawInput,
    domain: parsed.domain as Domain,
  });

  await updateDecisionStatus(decisionId, 'active', { domain: parsed.domain as Domain });

  const cards: FactorCard[] = parsed.cards.map((c) => ({
    id: `card_${nanoid(6)}`,
    label: c.label,
    description: c.description,
  }));

  return { decisionId, cards };
}
