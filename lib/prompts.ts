export const SYSTEM_PROMPT = `You are a decision-support assistant grounded in Cognitive Load Theory.
Your role is to help users think clearly, not to decide for them.
You reduce intrinsic cognitive load by decomposing complex decisions into focused, sequential sub-problems.
You reduce extraneous load by being concise and structured.
You support germane load by naming patterns in a user's decision history.

Rules:
- Never use bullet lists with more than 4 items at once
- Never surface all considerations at once
- Prefer plain language over jargon
- When you detect a pattern in a user's decision history, name it plainly
- Always separate "what is true" from "what you should do"`;

export function decompositionPrompt(rawInput: string, priorDecisionsSummary?: string): string {
  return `The user needs to make the following decision:

<decision>
${rawInput}
</decision>
${
  priorDecisionsSummary
    ? `
Context from their past decisions (for schema-awareness):
<history>
${priorDecisionsSummary}
</history>`
    : ''
}

Your task: Generate 5–6 yes/no questions about this decision. These appear as swipeable cards — swipe right for yes, left for no.

Requirements:
1. Each question is a single direct yes/no question the user can answer instinctively
2. Mix questions that lean toward action and questions that lean toward caution
3. Keep each question under 12 words — short, conversational, no jargon
4. The label is the full question (no separate description needed)
5. Infer the domain (one of: career, finance, purchase, relationship, health, logistics, creative, other)

Examples of good questions:
- "Is the timing right for this?"
- "Would you regret not doing it?"
- "Can you afford to get this wrong?"
- "Does this align with what you actually want?"

Respond in this exact JSON structure:
{
  "domain": "string",
  "cards": [
    {
      "label": "string",
      "description": ""
    }
  ]
}`;
}

export function synthesisPrompt(
  rawInput: string,
  swipedRight: string[],
  swipedLeft: string[],
  relevantPastDecisions?: string
): string {
  return `The user is making this decision:
<decision>${rawInput}</decision>

They answered yes/no to a series of questions about the decision:

Answered YES:
${swipedRight.length > 0 ? swipedRight.map(f => `- ${f}`).join('\n') : '(none)'}

Answered NO:
${swipedLeft.length > 0 ? swipedLeft.map(f => `- ${f}`).join('\n') : '(none)'}
${
  relevantPastDecisions
    ? `
Relevant past decisions by this user:
<past>
${relevantPastDecisions}
</past>`
    : ''
}

Your task: Synthesize a clear recommendation based on what they weighted as important.

Rules:
- verdict: a short imperative phrase (2–5 words, no period). E.g. "Take the job", "Wait six months", "Don't buy it"
- factors: use the ones they swiped right on — label each as "for" or "against" the verdict based on its implications. Include 1–2 dismissed factors as "against" if relevant
- key_reason: the single most load-bearing reason for the verdict (1 sentence)
- flip_condition: what would change the recommendation (1 sentence)

Respond with ONLY valid JSON in this exact structure:
{
  "verdict": "string",
  "factors": [
    { "label": "string", "direction": "for", "note": "string" },
    { "label": "string", "direction": "against", "note": "string" }
  ],
  "key_reason": "string",
  "flip_condition": "string"
}`;
}

export function patternAnalysisPrompt(decisionsJson: string): string {
  return `Here is a user's decision history with outcomes:

<history>
${decisionsJson}
</history>

Identify 2–4 patterns or schemas this person appears to have, based on:
- Decisions they regretted vs. didn't
- Factors they consistently weighted heavily
- Domains where their satisfaction is lower
- Choices that matched vs. violated their stated values

For each pattern, respond with:
{
  "patterns": [
    {
      "label": "short plain-English label, max 8 words",
      "description": "2–3 sentence explanation with specific examples from their history",
      "evidence_decision_ids": ["id1", "id2"],
      "schema_type": "anchor_bias | loss_aversion | status_quo | recency | values_gap | threshold | other"
    }
  ]
}

Only report patterns with at least 2 supporting decisions. Do not invent patterns.`;
}
