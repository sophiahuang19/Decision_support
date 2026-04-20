export type DecisionStatus = 'active' | 'synthesized' | 'logged' | 'outcome_recorded';

export type Domain =
  | 'career'
  | 'finance'
  | 'purchase'
  | 'relationship'
  | 'health'
  | 'logistics'
  | 'creative'
  | 'other';

export type SchemaType =
  | 'anchor_bias'
  | 'loss_aversion'
  | 'status_quo'
  | 'recency'
  | 'values_gap'
  | 'threshold'
  | 'other';

export interface Decision {
  id: string;
  created_at: number;
  title: string;
  raw_input: string;
  domain: Domain | null;
  status: DecisionStatus;
  synthesis: string | null;
  final_choice: string | null;
  final_choice_at: number | null;
}

export interface SubQuestion {
  id: string;
  decision_id: string;
  position: number;
  question_text: string;
  rationale: string | null;
  options: string[] | null;
  answer_text: string | null;
  answered_at: number | null;
}

export interface FactorCard {
  id: string;
  label: string;
  description: string;
}

export interface Outcome {
  id: string;
  decision_id: string;
  recorded_at: number;
  satisfaction: number;
  outcome_notes: string | null;
  regret: number;
}

export interface Schema {
  id: string;
  label: string;
  created_at: number;
  last_seen_at: number;
}

export interface DecisionWithQuestions extends Decision {
  sub_questions: SubQuestion[];
}

export interface DecisionWithOutcome extends Decision {
  outcome: Outcome | null;
}

export interface SynthesisFactor {
  label: string;
  direction: 'for' | 'against';
  note: string;
}

export interface SynthesisResult {
  verdict: string;
  factors: SynthesisFactor[];
  key_reason: string;
  flip_condition: string;
}

export interface Pattern {
  label: string;
  description: string;
  evidence_decision_ids: string[];
  schema_type: SchemaType;
}

// Flow state machine
export type FlowState =
  | { phase: 'idle' }
  | { phase: 'submitting_decision' }
  | {
      phase: 'swiping';
      decisionId: string;
      cards: FactorCard[];
      swipedRight: string[];  // factor labels
      swipedLeft: string[];
    }
  | { phase: 'synthesizing'; decisionId: string }
  | { phase: 'synthesis_ready'; decisionId: string; synthesis: SynthesisResult }
  | { phase: 'logged'; decisionId: string };
