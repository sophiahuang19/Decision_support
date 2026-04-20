'use client';

import { ButtonHTMLAttributes } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'ghost';
  loading?: boolean;
}

export function Button({ variant = 'primary', loading, children, style, disabled, ...props }: ButtonProps) {
  const base: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '10px 24px',
    fontSize: '11px',
    letterSpacing: '0.12em',
    textTransform: 'uppercase' as const,
    fontFamily: 'inherit',
    cursor: disabled || loading ? 'not-allowed' : 'pointer',
    opacity: disabled || loading ? 0.4 : 1,
    transition: 'all 0.2s',
    border: 'none',
    outline: 'none',
  };

  const primary: React.CSSProperties = {
    background: 'var(--amber)',
    color: 'var(--bg)',
    fontWeight: 500,
  };

  const ghost: React.CSSProperties = {
    background: 'transparent',
    color: 'var(--text-muted)',
    border: '1px solid var(--border)',
  };

  return (
    <button
      style={{ ...base, ...(variant === 'primary' ? primary : ghost), ...style }}
      disabled={disabled || loading}
      onMouseEnter={(e) => {
        if (disabled || loading) return;
        if (variant === 'primary') {
          e.currentTarget.style.background = 'var(--amber-glow)';
        } else {
          e.currentTarget.style.borderColor = 'var(--amber-dim)';
          e.currentTarget.style.color = 'var(--amber)';
        }
      }}
      onMouseLeave={(e) => {
        if (variant === 'primary') {
          e.currentTarget.style.background = 'var(--amber)';
        } else {
          e.currentTarget.style.borderColor = 'var(--border)';
          e.currentTarget.style.color = 'var(--text-muted)';
        }
      }}
      type="button"
      {...props}
    >
      {loading
        ? <span style={{ display: 'inline-block', width: '12px', height: '12px', border: '1.5px solid currentColor', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
        : children}
    </button>
  );
}
