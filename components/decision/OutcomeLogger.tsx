'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { recordOutcome } from '@/actions/decisions';
import { useRouter } from 'next/navigation';

export function OutcomeLogger({ decisionId }: { decisionId: string }) {
  const [satisfaction, setSatisfaction] = useState(3);
  const [regret, setRegret] = useState<boolean | null>(null);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [focused, setFocused] = useState(false);
  const router = useRouter();

  const handleSubmit = async () => {
    if (regret === null) return;
    setLoading(true);
    await recordOutcome(decisionId, satisfaction, regret, notes);
    setDone(true);
    setLoading(false);
    router.refresh();
  };

  if (done) {
    return (
      <p className="serif" style={{ fontSize: '1.4rem', color: 'var(--text-muted)', fontStyle: 'italic', padding: '24px 0' }}>
        Outcome recorded. It will shape your patterns over time.
      </p>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>

      {/* Satisfaction */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <label style={{ fontSize: '12px', color: 'var(--text-muted)', letterSpacing: '0.06em' }}>
          Satisfaction with the outcome
        </label>
        <div style={{ display: 'flex', gap: '8px' }}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              onClick={() => setSatisfaction(n)}
              style={{
                width: '40px',
                height: '40px',
                background: satisfaction === n ? 'var(--amber)' : 'var(--surface)',
                border: `1px solid ${satisfaction === n ? 'var(--amber)' : 'var(--border)'}`,
                color: satisfaction === n ? 'var(--bg)' : 'var(--text-muted)',
                fontSize: '13px',
                fontFamily: 'inherit',
                cursor: 'pointer',
                transition: 'all 0.15s',
              }}
            >
              {n}
            </button>
          ))}
        </div>
        <p style={{ fontSize: '11px', color: 'var(--text-dim)', letterSpacing: '0.04em' }}>1 = very unsatisfied · 5 = very satisfied</p>
      </div>

      {/* Regret */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <label style={{ fontSize: '12px', color: 'var(--text-muted)', letterSpacing: '0.06em' }}>
          Do you regret the decision?
        </label>
        <div style={{ display: 'flex', gap: '8px' }}>
          {(['Yes', 'No'] as const).map((label) => {
            const active = (label === 'Yes' && regret === true) || (label === 'No' && regret === false);
            return (
              <button
                key={label}
                onClick={() => setRegret(label === 'Yes')}
                style={{
                  padding: '10px 24px',
                  background: active ? 'var(--amber)' : 'var(--surface)',
                  border: `1px solid ${active ? 'var(--amber)' : 'var(--border)'}`,
                  color: active ? 'var(--bg)' : 'var(--text-muted)',
                  fontSize: '11px',
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  fontFamily: 'inherit',
                  cursor: 'pointer',
                  transition: 'all 0.15s',
                }}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Notes */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <label style={{ fontSize: '12px', color: 'var(--text-muted)', letterSpacing: '0.06em' }}>
          What actually happened? <span style={{ color: 'var(--text-dim)' }}>(optional)</span>
        </label>
        <textarea
          style={{
            width: '100%',
            minHeight: '90px',
            padding: '14px 16px',
            background: 'var(--surface)',
            border: `1px solid ${focused ? 'var(--amber-dim)' : 'var(--border)'}`,
            color: 'var(--text)',
            fontSize: '13px',
            lineHeight: 1.7,
            fontFamily: 'inherit',
            resize: 'none',
            outline: 'none',
            transition: 'border-color 0.2s',
          }}
          placeholder="A few sentences about the outcome..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />
      </div>

      <Button onClick={handleSubmit} loading={loading} disabled={regret === null}>
        Record outcome
      </Button>
    </div>
  );
}
