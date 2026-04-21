import { listDecisions } from '@/db/queries/decisions';

export const dynamic = 'force-dynamic';
import Link from 'next/link';
import type { Decision } from '@/lib/types';

const STATUS_LABEL: Record<Decision['status'], string> = {
  active:           'in progress',
  synthesized:      'awaiting choice',
  logged:           'logged',
  outcome_recorded: 'outcome recorded',
};

const STATUS_COLOR: Record<Decision['status'], string> = {
  active:           'var(--amber)',
  synthesized:      'var(--amber-dim)',
  logged:           'var(--text-muted)',
  outcome_recorded: 'var(--green-soft)',
};

export default async function DashboardPage() {
  const decisions = await listDecisions(20);

  return (
    <div className="stagger" style={{ display: 'flex', flexDirection: 'column', gap: '48px' }}>

      <div className="animate-fade-up" style={{ borderBottom: '1px solid var(--border)', paddingBottom: '24px' }}>
        <h1 className="serif" style={{ fontSize: '3rem', lineHeight: 1.1, color: 'var(--text)', marginBottom: '8px' }}>
          Your<br /><em style={{ color: 'var(--amber)' }}>decisions</em>
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '12px', letterSpacing: '0.06em' }}>
          Each broken into sequential questions · cognitive load reduced
        </p>
      </div>

      <div className="animate-fade-up">
        <Link
          href="/decision/new"
          className="cta-border"
          style={{
            display: 'block',
            padding: '20px 24px',
            border: '1px solid var(--border)',
            color: 'var(--text-muted)',
            fontSize: '12px',
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            textAlign: 'center',
          }}
        >
          + Begin a new decision
        </Link>
      </div>

      {decisions.length === 0 ? (
        <div className="animate-fade-up" style={{ textAlign: 'center', padding: '48px 0' }}>
          <p className="serif" style={{ fontSize: '1.5rem', color: 'var(--text-dim)', fontStyle: 'italic' }}>
            No decisions yet.
          </p>
          <p style={{ color: 'var(--text-dim)', fontSize: '12px', marginTop: '8px' }}>
            Start with the one weighing on you most.
          </p>
        </div>
      ) : (
        <div className="animate-fade-up" style={{ display: 'flex', flexDirection: 'column' }}>
          {decisions.map((d) => (
            <Link
              key={d.id}
              href={`/decision/${d.id}`}
              className="link-row"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '16px 0',
                borderBottom: '1px solid var(--border)',
                textDecoration: 'none',
              }}
            >
              <div style={{ minWidth: 0, flex: 1 }}>
                <p style={{ color: 'var(--text)', fontSize: '14px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {d.title}
                </p>
                <p style={{ color: 'var(--text-muted)', fontSize: '11px', marginTop: '2px', letterSpacing: '0.04em' }}>
                  {d.domain ?? 'general'} · {new Date(d.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </p>
              </div>
              <span style={{ color: STATUS_COLOR[d.status], fontSize: '11px', letterSpacing: '0.08em', flexShrink: 0, marginLeft: '16px' }}>
                {STATUS_LABEL[d.status]}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
