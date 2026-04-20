import { getDb } from '../client';
import type { Decision, SubQuestion, DecisionWithQuestions, DecisionWithOutcome } from '@/lib/types';

export function createDecision(decision: Omit<Decision, 'status' | 'synthesis' | 'final_choice' | 'final_choice_at'>): Decision {
  const db = getDb();
  db.prepare(`
    INSERT INTO decisions (id, created_at, title, raw_input, domain, status)
    VALUES (@id, @created_at, @title, @raw_input, @domain, 'active')
  `).run(decision);
  return getDecision(decision.id)!;
}

export function getDecision(id: string): Decision | null {
  const db = getDb();
  return db.prepare('SELECT * FROM decisions WHERE id = ?').get(id) as Decision | null;
}

export function getDecisionWithQuestions(id: string): DecisionWithQuestions | null {
  const db = getDb();
  const decision = db.prepare('SELECT * FROM decisions WHERE id = ?').get(id) as Decision | null;
  if (!decision) return null;
  const rows = db
    .prepare('SELECT * FROM sub_questions WHERE decision_id = ? ORDER BY position ASC')
    .all(id) as (Omit<SubQuestion, 'options'> & { options_json: string | null })[];
  const sub_questions: SubQuestion[] = rows.map((r) => ({
    ...r,
    options: r.options_json ? JSON.parse(r.options_json) : null,
  }));
  return { ...decision, sub_questions };
}

export function listDecisions(limit = 20): Decision[] {
  const db = getDb();
  return db
    .prepare('SELECT * FROM decisions ORDER BY created_at DESC LIMIT ?')
    .all(limit) as Decision[];
}

export function listDecisionsWithOutcomes(): DecisionWithOutcome[] {
  const db = getDb();
  const decisions = db
    .prepare('SELECT * FROM decisions ORDER BY created_at DESC')
    .all() as Decision[];
  return decisions.map((d) => {
    const outcome = db
      .prepare('SELECT * FROM outcomes WHERE decision_id = ?')
      .get(d.id) as DecisionWithOutcome['outcome'];
    return { ...d, outcome: outcome ?? null };
  });
}

export function updateDecisionStatus(
  id: string,
  status: Decision['status'],
  extras?: Partial<Pick<Decision, 'synthesis' | 'final_choice' | 'final_choice_at' | 'domain'>>
): void {
  const db = getDb();
  const fields = ['status = @status'];
  const params: Record<string, unknown> = { id, status };
  if (extras?.synthesis !== undefined) { fields.push('synthesis = @synthesis'); params.synthesis = extras.synthesis; }
  if (extras?.final_choice !== undefined) { fields.push('final_choice = @final_choice'); params.final_choice = extras.final_choice; }
  if (extras?.final_choice_at !== undefined) { fields.push('final_choice_at = @final_choice_at'); params.final_choice_at = extras.final_choice_at; }
  if (extras?.domain !== undefined) { fields.push('domain = @domain'); params.domain = extras.domain; }
  db.prepare(`UPDATE decisions SET ${fields.join(', ')} WHERE id = @id`).run(params);
}

export function insertSubQuestions(questions: Omit<SubQuestion, 'answer_text' | 'answered_at'>[]): void {
  const db = getDb();
  const stmt = db.prepare(`
    INSERT INTO sub_questions (id, decision_id, position, question_text, rationale, options_json)
    VALUES (@id, @decision_id, @position, @question_text, @rationale, @options_json)
  `);
  const insertMany = db.transaction((qs: typeof questions) => {
    for (const q of qs) {
      stmt.run({ ...q, options_json: q.options ? JSON.stringify(q.options) : null });
    }
  });
  insertMany(questions);
}

export function answerSubQuestion(id: string, answerText: string): void {
  const db = getDb();
  db.prepare(`
    UPDATE sub_questions SET answer_text = ?, answered_at = ? WHERE id = ?
  `).run(answerText, Date.now(), id);
}

export function insertOutcome(outcome: {
  id: string;
  decision_id: string;
  recorded_at: number;
  satisfaction: number;
  outcome_notes: string | null;
  regret: number;
}): void {
  const db = getDb();
  db.prepare(`
    INSERT INTO outcomes (id, decision_id, recorded_at, satisfaction, outcome_notes, regret)
    VALUES (@id, @decision_id, @recorded_at, @satisfaction, @outcome_notes, @regret)
  `).run(outcome);
  db.prepare(`UPDATE decisions SET status = 'outcome_recorded' WHERE id = ?`).run(outcome.decision_id);
}

export function countOutcomes(): number {
  const db = getDb();
  const row = db.prepare('SELECT COUNT(*) as count FROM outcomes').get() as { count: number };
  return row.count;
}
