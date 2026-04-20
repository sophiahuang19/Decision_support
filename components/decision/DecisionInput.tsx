'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';

interface DecisionInputProps {
  onSubmit: (rawInput: string) => void;
  loading?: boolean;
}

export function DecisionInput({ onSubmit, loading }: DecisionInputProps) {
  const [value, setValue] = useState('');
  const [focused, setFocused] = useState(false);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <label style={{ fontSize: '12px', color: 'var(--text-muted)', letterSpacing: '0.06em', lineHeight: 1.6 }}>
        Describe a decision you&apos;re facing. Include what matters to you and any constraints.
      </label>
      <div style={{ position: 'relative' }}>
        <textarea
          style={{
            width: '100%',
            minHeight: '160px',
            padding: '16px',
            background: 'var(--surface)',
            border: `1px solid ${focused ? 'var(--amber-dim)' : 'var(--border)'}`,
            color: 'var(--text)',
            fontSize: '14px',
            lineHeight: 1.7,
            fontFamily: 'inherit',
            resize: 'none',
            outline: 'none',
            transition: 'border-color 0.2s',
          }}
          placeholder="e.g. I'm deciding whether to take a new job offer. The pay is 30% higher but I'd have to relocate and leave a team I love..."
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          disabled={loading}
        />
        {value.length > 20 && (
          <span style={{ position: 'absolute', bottom: '10px', right: '12px', fontSize: '10px', color: 'var(--text-dim)', letterSpacing: '0.04em' }}>
            {value.length}
          </span>
        )}
      </div>
      <Button onClick={() => value.trim() && onSubmit(value.trim())} loading={loading} disabled={!value.trim()}>
        Break it down
      </Button>
    </div>
  );
}
