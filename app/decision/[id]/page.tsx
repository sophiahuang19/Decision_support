import { getDecisionWithQuestions } from '@/db/queries/decisions';

export const dynamic = 'force-dynamic';
import { notFound } from 'next/navigation';
import Link from 'next/link';

export default async function DecisionDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const decision = await getDecisionWithQuestions(id);
  if (!decision) notFound();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '40px' }}>

      <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '20px' }}>
        <p style={{ fontSize: '11px', color: 'var(--text-dim)', letterSpacing: '0.08em', marginBottom: '8px' }}>
          {decision.domain ?? 'general'} · {new Date(decision.created_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
        </p>
        <h1 className="serif" style={{ fontSize: '1.8rem', lineHeight: 1.3, color: 'var(--text)', fontWeight: 300 }}>
          {decision.title}
        </h1>
      </div>

      {decision.sub_questions.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <span style={{ fontSize: '11px', color: 'var(--text-dim)', letterSpacing: '0.14em', textTransform: 'uppercase' }}>
            Sub-questions
          </span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {decision.sub_questions.map((q) => (
              <div key={q.id} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{q.question_text}</p>
                {q.answer_text && (
                  <p style={{
                    fontSize: '14px',
                    color: 'var(--text)',
                    paddingLeft: '16px',
                    borderLeft: '2px solid var(--amber-dim)',
                    lineHeight: 1.6,
                  }}>
                    {q.answer_text}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {decision.synthesis && (() => {
        try {
          const s = JSON.parse(decision.synthesis);
          const forFactors = (s.factors ?? []).filter((f: {direction: string}) => f.direction === 'for');
          const againstFactors = (s.factors ?? []).filter((f: {direction: string}) => f.direction === 'against');
          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <span style={{ fontSize: '11px', color: 'var(--text-dim)', letterSpacing: '0.14em', textTransform: 'uppercase' }}>Recommendation</span>
              <p className="serif" style={{ fontSize: '2rem', color: 'var(--amber)', fontStyle: 'italic', fontWeight: 300 }}>{s.verdict}</p>
              {forFactors.length > 0 && <div>
                <p style={{ fontSize: '11px', color: 'var(--text-dim)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '8px' }}>For</p>
                {forFactors.map((f: {label: string; note: string}, i: number) => (
                  <p key={i} style={{ fontSize: '13px', color: 'var(--amber)', marginBottom: '4px' }}>↑ {f.label} <span style={{ color: 'var(--text-muted)' }}>— {f.note}</span></p>
                ))}
              </div>}
              {againstFactors.length > 0 && <div>
                <p style={{ fontSize: '11px', color: 'var(--text-dim)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '8px' }}>Against</p>
                {againstFactors.map((f: {label: string; note: string}, i: number) => (
                  <p key={i} style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '4px' }}>↓ {f.label} — {f.note}</p>
                ))}
              </div>}
              {s.key_reason && <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: 1.7, borderTop: '1px solid var(--border)', paddingTop: '12px' }}>{s.key_reason}</p>}
            </div>
          );
        } catch {
          return (
            <div style={{ padding: '16px', background: 'var(--surface)', borderLeft: '3px solid var(--amber)' }}>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: 1.8 }}>{decision.synthesis}</p>
            </div>
          );
        }
      })()}

      {decision.final_choice && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <span style={{ fontSize: '11px', color: 'var(--text-dim)', letterSpacing: '0.14em', textTransform: 'uppercase' }}>
            Choice made
          </span>
          <p className="serif" style={{ fontSize: '1.2rem', color: 'var(--text)', fontStyle: 'italic' }}>
            {decision.final_choice}
          </p>
        </div>
      )}

      {decision.status === 'logged' && (
        <Link
          href={`/decision/${id}/outcome`}
          className="hover-amber-glow"
          style={{ fontSize: '12px', color: 'var(--amber)', letterSpacing: '0.08em', textDecoration: 'none' }}
        >
          Record outcome →
        </Link>
      )}

      {decision.status === 'outcome_recorded' && (
        <p style={{ fontSize: '12px', color: 'var(--text-dim)', letterSpacing: '0.06em' }}>Outcome recorded.</p>
      )}
    </div>
  );
}
