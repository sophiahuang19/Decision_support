import { getSql } from '../client';
import { Pool } from '@neondatabase/serverless';
import type { Decision, SubQuestion, DecisionWithQuestions, DecisionWithOutcome } from '@/lib/types';

export async function createDecision(
  decision: Omit<Decision, 'status' | 'synthesis' | 'final_choice' | 'final_choice_at'>
): Promise<Decision> {
  const sql = getSql();
  await sql`
    INSERT INTO decisions (id, created_at, title, raw_input, domain, status)
    VALUES (${decision.id}, ${decision.created_at}, ${decision.title}, ${decision.raw_input}, ${decision.domain}, 'active')
  `;
  return (await getDecision(decision.id))!;
}

export async function getDecision(id: string): Promise<Decision | null> {
  const sql = getSql();
  const rows = await sql`SELECT * FROM decisions WHERE id = ${id}`;
  return (rows[0] as Decision) ?? null;
}

export async function getDecisionWithQuestions(id: string): Promise<DecisionWithQuestions | null> {
  const sql = getSql();
  const decisions = await sql`SELECT * FROM decisions WHERE id = ${id}`;
  const decision = decisions[0] as Decision | undefined;
  if (!decision) return null;

  const rows = await sql`
    SELECT * FROM sub_questions WHERE decision_id = ${id} ORDER BY position ASC
  `;
  const sub_questions: SubQuestion[] = (rows as (Omit<SubQuestion, 'options'> & { options_json: string | null })[]).map((r) => ({
    ...r,
    options: r.options_json ? JSON.parse(r.options_json) : null,
  }));
  return { ...decision, sub_questions };
}

export async function listDecisions(limit = 20): Promise<Decision[]> {
  const sql = getSql();
  const rows = await sql`SELECT * FROM decisions ORDER BY created_at DESC LIMIT ${limit}`;
  return rows as Decision[];
}

export async function listDecisionsWithOutcomes(): Promise<DecisionWithOutcome[]> {
  const sql = getSql();
  const decisions = await sql`SELECT * FROM decisions ORDER BY created_at DESC`;
  return Promise.all(
    (decisions as Decision[]).map(async (d) => {
      const outcomes = await sql`SELECT * FROM outcomes WHERE decision_id = ${d.id} LIMIT 1`;
      return { ...d, outcome: (outcomes[0] as DecisionWithOutcome['outcome']) ?? null };
    })
  );
}

export async function updateDecisionStatus(
  id: string,
  status: Decision['status'],
  extras?: Partial<Pick<Decision, 'synthesis' | 'final_choice' | 'final_choice_at' | 'domain'>>
): Promise<void> {
  const sql = getSql();
  await sql`
    UPDATE decisions SET
      status = ${status},
      synthesis = COALESCE(${extras?.synthesis ?? null}, synthesis),
      final_choice = COALESCE(${extras?.final_choice ?? null}, final_choice),
      final_choice_at = COALESCE(${extras?.final_choice_at ?? null}::bigint, final_choice_at),
      domain = COALESCE(${extras?.domain ?? null}, domain)
    WHERE id = ${id}
  `;
}

export async function insertSubQuestions(
  questions: Omit<SubQuestion, 'answer_text' | 'answered_at'>[]
): Promise<void> {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    for (const q of questions) {
      await client.query(
        `INSERT INTO sub_questions (id, decision_id, position, question_text, rationale, options_json)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [q.id, q.decision_id, q.position, q.question_text, q.rationale, q.options ? JSON.stringify(q.options) : null]
      );
    }
    await client.query('COMMIT');
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
    await pool.end();
  }
}

export async function answerSubQuestion(id: string, answerText: string): Promise<void> {
  const sql = getSql();
  await sql`
    UPDATE sub_questions SET answer_text = ${answerText}, answered_at = ${Date.now()} WHERE id = ${id}
  `;
}

export async function insertOutcome(outcome: {
  id: string;
  decision_id: string;
  recorded_at: number;
  satisfaction: number;
  outcome_notes: string | null;
  regret: number;
}): Promise<void> {
  const sql = getSql();
  await sql`
    INSERT INTO outcomes (id, decision_id, recorded_at, satisfaction, outcome_notes, regret)
    VALUES (${outcome.id}, ${outcome.decision_id}, ${outcome.recorded_at}, ${outcome.satisfaction}, ${outcome.outcome_notes}, ${outcome.regret})
  `;
  await sql`UPDATE decisions SET status = 'outcome_recorded' WHERE id = ${outcome.decision_id}`;
}

export async function countOutcomes(): Promise<number> {
  const sql = getSql();
  const rows = await sql`SELECT COUNT(*)::int AS count FROM outcomes`;
  return (rows[0] as { count: number }).count;
}
