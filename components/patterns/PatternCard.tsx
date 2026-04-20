import type { Pattern } from '@/lib/types';

const SCHEMA_LABELS: Record<string, string> = {
  anchor_bias:   'Anchoring',
  loss_aversion: 'Loss aversion',
  status_quo:    'Status quo bias',
  recency:       'Recency bias',
  values_gap:    'Values gap',
  threshold:     'Threshold pattern',
  other:         'Pattern',
};

export function PatternCard({ pattern }: { pattern: Pattern }) {
  return (
    <div style={{
      padding: '20px 24px',
      border: '1px solid var(--border)',
      background: 'var(--surface)',
      display: 'flex',
      flexDirection: 'column',
      gap: '10px',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <span style={{
          fontSize: '10px',
          color: 'var(--amber-dim)',
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          padding: '2px 8px',
          border: '1px solid var(--amber-dim)',
          flexShrink: 0,
        }}>
          {SCHEMA_LABELS[pattern.schema_type] ?? 'Pattern'}
        </span>
        <p style={{ fontSize: '13px', color: 'var(--text)', fontWeight: 500 }}>{pattern.label}</p>
      </div>
      <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: 1.7 }}>{pattern.description}</p>
      <p style={{ fontSize: '11px', color: 'var(--text-dim)', letterSpacing: '0.04em' }}>
        Based on {pattern.evidence_decision_ids.length} decision{pattern.evidence_decision_ids.length !== 1 ? 's' : ''}
      </p>
    </div>
  );
}
