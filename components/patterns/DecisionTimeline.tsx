import type { DecisionWithOutcome } from '@/lib/types';
import Link from 'next/link';

const SAT_COLOR = ['', '#c47a6a', '#d4956a', '#c9a96e', '#9ab87a', '#7aaa8c'];

export function DecisionTimeline({ decisions }: { decisions: DecisionWithOutcome[] }) {
  if (decisions.length === 0) {
    return (
      <p className="serif" style={{ fontSize: '1.1rem', color: 'var(--text-dim)', fontStyle: 'italic', padding: '16px 0' }}>
        No decisions recorded yet.
      </p>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      {decisions.map((d, i) => (
        <Link
          key={d.id}
          href={`/decision/${d.id}`}
          className="link-row"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            padding: '14px 0',
            borderBottom: '1px solid var(--border)',
            textDecoration: 'none',
          }}
        >
          {/* Satisfaction dot */}
          <div
            style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background: d.outcome ? SAT_COLOR[d.outcome.satisfaction] : 'var(--border-2)',
              flexShrink: 0,
              transition: 'background 0.2s',
            }}
            title={d.outcome ? `Satisfaction: ${d.outcome.satisfaction}/5` : 'No outcome'}
          />

          <div style={{ minWidth: 0, flex: 1 }}>
            <p style={{ color: 'var(--text)', fontSize: '13px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {d.title}
            </p>
            <p style={{ color: 'var(--text-muted)', fontSize: '11px', marginTop: '2px', letterSpacing: '0.04em' }}>
              {d.domain ?? 'general'} · {new Date(d.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
              {d.outcome?.regret === 1 && (
                <span style={{ marginLeft: '8px', color: 'var(--red-soft)' }}>regret</span>
              )}
            </p>
          </div>
        </Link>
      ))}
    </div>
  );
}
