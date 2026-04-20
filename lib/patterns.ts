import type { DecisionWithOutcome } from './types';

export interface RuleBasedInsight {
  label: string;
  description: string;
}

export function computeRuleBasedPatterns(decisions: DecisionWithOutcome[]): RuleBasedInsight[] {
  const insights: RuleBasedInsight[] = [];
  const withOutcome = decisions.filter((d) => d.outcome !== null);
  if (withOutcome.length < 2) return insights;

  // 1. Regret rate by domain
  const byDomain: Record<string, { total: number; regret: number }> = {};
  for (const d of withOutcome) {
    const domain = d.domain ?? 'other';
    if (!byDomain[domain]) byDomain[domain] = { total: 0, regret: 0 };
    byDomain[domain].total++;
    if (d.outcome!.regret === 1) byDomain[domain].regret++;
  }
  for (const [domain, stats] of Object.entries(byDomain)) {
    if (stats.total >= 2 && stats.regret / stats.total > 0.5) {
      insights.push({
        label: `High regret in ${domain} decisions`,
        description: `You've regretted ${stats.regret} out of ${stats.total} ${domain} decisions. Consider slowing down in this area.`,
      });
    }
  }

  // 2. Satisfaction trend (simple: compare first half vs second half)
  const sorted = [...withOutcome].sort((a, b) => a.created_at - b.created_at);
  if (sorted.length >= 4) {
    const mid = Math.floor(sorted.length / 2);
    const avg = (arr: DecisionWithOutcome[]) =>
      arr.reduce((s, d) => s + (d.outcome?.satisfaction ?? 3), 0) / arr.length;
    const early = avg(sorted.slice(0, mid));
    const recent = avg(sorted.slice(mid));
    if (recent - early > 0.5) {
      insights.push({
        label: 'Decision satisfaction improving',
        description: 'Your satisfaction with decisions has trended upward recently. Your schemas are getting sharper.',
      });
    } else if (early - recent > 0.5) {
      insights.push({
        label: 'Decision satisfaction declining',
        description: 'Your recent decisions have been less satisfying than earlier ones. It may be worth slowing down.',
      });
    }
  }

  // 3. Speed vs satisfaction
  const timed = withOutcome.filter(
    (d) => d.final_choice_at !== null && d.outcome !== null
  );
  if (timed.length >= 4) {
    const durations = timed.map((d) => ({
      duration: d.final_choice_at! - d.created_at,
      satisfaction: d.outcome!.satisfaction,
    }));
    const median = [...durations].sort((a, b) => a.duration - b.duration)[
      Math.floor(durations.length / 2)
    ].duration;
    const slow = durations.filter((d) => d.duration >= median);
    const fast = durations.filter((d) => d.duration < median);
    const avgSat = (arr: typeof durations) =>
      arr.reduce((s, d) => s + d.satisfaction, 0) / arr.length;
    if (avgSat(slow) - avgSat(fast) > 0.7) {
      insights.push({
        label: 'Slower decisions are more satisfying',
        description: 'Decisions you took more time on consistently lead to higher satisfaction. Consider building in deliberation time.',
      });
    }
  }

  return insights;
}
