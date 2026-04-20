'use client';

import { useDecisionFlow } from '@/hooks/useDecisionFlow';
import { DecisionInput } from '@/components/decision/DecisionInput';
import { CardStack } from '@/components/decision/CardStack';
import { SynthesisDisplay } from '@/components/decision/SynthesisDisplay';
import { FadeIn } from '@/components/ui/FadeIn';
import Link from 'next/link';

function Thinking({ label }: { label: string }) {
  return (
    <FadeIn style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '32px 0' }}>
      <span style={{
        display: 'inline-block', width: '16px', height: '16px',
        border: '1.5px solid var(--amber)', borderTopColor: 'transparent',
        borderRadius: '50%', animation: 'spin 0.8s linear infinite',
      }} />
      <span style={{ fontSize: '12px', color: 'var(--text-muted)', letterSpacing: '0.1em' }}>{label}</span>
    </FadeIn>
  );
}

export default function NewDecisionPage() {
  const { state, error, startDecision, swipeCard, logChoice } = useDecisionFlow();

  return (
    <div style={{ maxWidth: '480px' }}>
      {error && (
        <div style={{
          marginBottom: '24px', padding: '12px 16px',
          border: '1px solid var(--red-soft)', color: 'var(--red-soft)',
          fontSize: '12px', lineHeight: 1.6,
        }}>
          {error}
        </div>
      )}

      {state.phase === 'idle' && (
        <FadeIn style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          <div>
            <h1 className="serif" style={{ fontSize: '2.4rem', lineHeight: 1.2, color: 'var(--text)', marginBottom: '8px', fontWeight: 300 }}>
              What are you<br /><em style={{ color: 'var(--amber)' }}>deciding?</em>
            </h1>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', letterSpacing: '0.04em' }}>
              Swipe through what matters. We&apos;ll do the rest.
            </p>
          </div>
          <DecisionInput onSubmit={startDecision} />
        </FadeIn>
      )}

      {state.phase === 'submitting_decision' && (
        <Thinking label="Identifying key factors..." />
      )}

      {state.phase === 'swiping' && (
        <FadeIn style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <p style={{ fontSize: '10px', color: 'var(--text-dim)', letterSpacing: '0.14em', textTransform: 'uppercase', marginBottom: '6px' }}>
              Swipe or tap to weigh each factor
            </p>
          </div>
          <CardStack
            cards={state.cards}
            onSwipe={(label, dir, remaining) => swipeCard(label, dir, remaining)}
          />
        </FadeIn>
      )}

      {state.phase === 'synthesizing' && (
        <Thinking label="Building your recommendation..." />
      )}

      {state.phase === 'synthesis_ready' && (
        <SynthesisDisplay synthesis={state.synthesis} onLogChoice={logChoice} />
      )}

      {state.phase === 'logged' && (
        <FadeIn style={{ display: 'flex', flexDirection: 'column', gap: '16px', padding: '48px 0', alignItems: 'flex-start' }}>
          <p className="serif" style={{ fontSize: '2rem', color: 'var(--text)', fontWeight: 300, fontStyle: 'italic' }}>
            Decision logged.
          </p>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: 1.6 }}>
            Come back when you know how it turned out.<br />Outcomes build your patterns over time.
          </p>
          <div style={{ display: 'flex', gap: '20px', marginTop: '16px' }}>
            <Link href="/" className="hover-text" style={{ fontSize: '12px', color: 'var(--text-muted)', letterSpacing: '0.08em', textDecoration: 'none' }}>
              ← Dashboard
            </Link>
            <Link href={`/decision/${state.decisionId}/outcome`} className="hover-amber-glow" style={{ fontSize: '12px', color: 'var(--amber)', letterSpacing: '0.08em', textDecoration: 'none' }}>
              Record outcome now →
            </Link>
          </div>
        </FadeIn>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
