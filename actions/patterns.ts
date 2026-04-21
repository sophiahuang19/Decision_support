'use server';

import { anthropic, MODEL } from '@/lib/claude';
import { SYSTEM_PROMPT, patternAnalysisPrompt } from '@/lib/prompts';
import { listDecisionsWithOutcomes } from '@/db/queries/decisions';
import { computeRuleBasedPatterns, type RuleBasedInsight } from '@/lib/patterns';
import type { Pattern } from '@/lib/types';

export async function getPatterns(): Promise<{
  ruleBasedInsights: RuleBasedInsight[];
  claudePatterns: Pattern[];
  decisionCount: number;
  outcomeCount: number;
}> {
  const decisions = await listDecisionsWithOutcomes();
  const withOutcome = decisions.filter((d) => d.outcome !== null);

  const ruleBasedInsights = computeRuleBasedPatterns(decisions);

  let claudePatterns: Pattern[] = [];

  if (withOutcome.length >= 3) {
    const historyJson = JSON.stringify(
      withOutcome.slice(0, 50).map((d) => ({
        id: d.id,
        title: d.title,
        domain: d.domain,
        final_choice: d.final_choice,
        satisfaction: d.outcome?.satisfaction,
        regret: d.outcome?.regret === 1,
        outcome_notes: d.outcome?.outcome_notes,
      })),
      null,
      2
    );

    try {
      const response = await anthropic.messages.create({
        model: MODEL,
        max_tokens: 1024,
        system: SYSTEM_PROMPT,
        messages: [{ role: 'user', content: patternAnalysisPrompt(historyJson) }],
      });

      const text = response.content.find((c) => c.type === 'text')?.text ?? '';
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        claudePatterns = Array.isArray(parsed.patterns) ? parsed.patterns : [];
      }
    } catch {
      // Pattern analysis is best-effort; fail silently
    }
  }

  return {
    ruleBasedInsights,
    claudePatterns,
    decisionCount: decisions.length,
    outcomeCount: withOutcome.length,
  };
}
