import { getPatterns } from '@/actions/patterns';

export const dynamic = 'force-dynamic';
import { listDecisionsWithOutcomes } from '@/db/queries/decisions';
import { PatternCard } from '@/components/patterns/PatternCard';
import { DecisionTimeline } from '@/components/patterns/DecisionTimeline';

export default async function PatternsPage() {
  const decisions = await listDecisionsWithOutcomes();
  const { ruleBasedInsights, claudePatterns, decisionCount, outcomeCount } = await getPatterns();
  const hasEnoughData = outcomeCount >= 3;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '56px' }}>

      {/* Header */}
      <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '24px' }}>
        <h1 className="serif animate-fade-up" style={{ fontSize: '3rem', lineHeight: 1.1, color: 'var(--text)', marginBottom: '8px', fontWeight: 300 }}>
          Your<br /><em style={{ color: 'var(--amber)' }}>patterns</em>
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '12px', letterSpacing: '0.06em' }}>
          {decisionCount} decision{decisionCount !== 1 ? 's' : ''} · {outcomeCount} with outcome{outcomeCount !== 1 ? 's' : ''}
        </p>
      </div>

      {/* Not enough data */}
      {!hasEnoughData && (
        <div style={{
          padding: '20px 24px',
          border: '1px solid var(--border)',
          background: 'var(--surface)',
        }}>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: 1.7 }}>
            Patterns emerge after a few decisions with recorded outcomes.
            You have <span style={{ color: 'var(--amber)' }}>{outcomeCount}</span> so far.
            A few more and your schemas will start to surface.
          </p>
        </div>
      )}

      {/* Tendencies */}
      {(ruleBasedInsights.length > 0 || claudePatterns.length > 0) && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <span style={{ fontSize: '11px', color: 'var(--text-dim)', letterSpacing: '0.14em', textTransform: 'uppercase' }}>
            Decision tendencies
          </span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {ruleBasedInsights.map((insight, i) => (
              <div key={i} style={{
                padding: '20px 24px',
                border: '1px solid var(--border)',
                background: 'var(--surface)',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
              }}>
                <p style={{ fontSize: '13px', color: 'var(--text)', fontWeight: 500 }}>{insight.label}</p>
                <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: 1.6 }}>{insight.description}</p>
              </div>
            ))}
            {claudePatterns.map((pattern, i) => (
              <PatternCard key={i} pattern={pattern} />
            ))}
          </div>
        </div>
      )}

      {/* Timeline */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <span style={{ fontSize: '11px', color: 'var(--text-dim)', letterSpacing: '0.14em', textTransform: 'uppercase' }}>
          Decisions over time
        </span>
        <DecisionTimeline decisions={decisions} />
      </div>
    </div>
  );
}
