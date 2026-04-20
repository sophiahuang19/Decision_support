'use client';

import { useState, useEffect } from 'react';
import { FadeIn } from '@/components/ui/FadeIn';
import { Button } from '@/components/ui/Button';
import type { SynthesisResult } from '@/lib/types';

interface SynthesisDisplayProps {
  synthesis: SynthesisResult;
  onLogChoice: (choice: string) => void;
  loading?: boolean;
}

function ReasoningTree({ factors }: { factors: SynthesisResult['factors'] }) {
  const [drawn, setDrawn] = useState(false);
  useEffect(() => { const t = setTimeout(() => setDrawn(true), 50); return () => clearTimeout(t); }, []);

  const forFactors = factors.filter((f) => f.direction === 'for');
  const againstFactors = factors.filter((f) => f.direction === 'against');
  const maxRows = Math.max(forFactors.length, againstFactors.length);

  const W = 480;
  const cx = W / 2;
  const trunkTop = 24;
  const trunkBottom = 72;
  const rowH = 52;
  const treeH = trunkBottom + maxRows * rowH + 16;

  // Branch endpoints
  const leftX = 80;
  const rightX = W - 80;
  const splitY = trunkBottom;

  const lineStyle = (delay: number, color: string): React.CSSProperties => ({
    stroke: color,
    strokeWidth: 1.5,
    fill: 'none',
    strokeDasharray: 200,
    strokeDashoffset: drawn ? 0 : 200,
    transition: `stroke-dashoffset 0.5s ease ${delay}ms`,
  });

  return (
    <svg
      width="100%"
      viewBox={`0 0 ${W} ${treeH}`}
      style={{ overflow: 'visible', display: 'block' }}
    >
      {/* Trunk */}
      <line
        x1={cx} y1={trunkTop} x2={cx} y2={splitY}
        style={lineStyle(200, 'var(--border-2)')}
      />

      {/* Left arm */}
      {forFactors.length > 0 && (
        <line x1={cx} y1={splitY} x2={leftX} y2={splitY}
          style={lineStyle(380, 'var(--amber-dim)')} />
      )}
      {/* Right arm */}
      {againstFactors.length > 0 && (
        <line x1={cx} y1={splitY} x2={rightX} y2={splitY}
          style={lineStyle(380, 'var(--border-2)')} />
      )}

      {/* FOR factors — left side */}
      {forFactors.map((f, i) => {
        const y = splitY + i * rowH + rowH / 2;
        const delay = 520 + i * 80;
        return (
          <g key={`for-${i}`}>
            {/* Vertical connector */}
            <line x1={leftX} y1={splitY} x2={leftX} y2={y}
              style={lineStyle(delay - 40, 'var(--amber-dim)')} />
            {/* Horizontal to label */}
            <line x1={leftX} y1={y} x2={leftX - 8} y2={y}
              style={lineStyle(delay, 'var(--amber-dim)')} />
            {/* Label */}
            <g style={{
              opacity: drawn ? 1 : 0,
              transition: `opacity 0.35s ease ${delay + 80}ms`,
            }}>
              <text
                x={leftX - 14}
                y={y - 7}
                textAnchor="end"
                style={{ fontSize: '11px', fill: 'var(--amber)', fontFamily: 'DM Mono, monospace', letterSpacing: '0.04em' }}
              >
                ↑ {f.label}
              </text>
              <text
                x={leftX - 14}
                y={y + 8}
                textAnchor="end"
                style={{ fontSize: '10px', fill: 'var(--text-muted)', fontFamily: 'DM Mono, monospace' }}
              >
                {f.note.length > 32 ? f.note.slice(0, 32) + '…' : f.note}
              </text>
            </g>
          </g>
        );
      })}

      {/* AGAINST factors — right side */}
      {againstFactors.map((f, i) => {
        const y = splitY + i * rowH + rowH / 2;
        const delay = 520 + i * 80;
        return (
          <g key={`against-${i}`}>
            <line x1={rightX} y1={splitY} x2={rightX} y2={y}
              style={lineStyle(delay - 40, 'var(--border-2)')} />
            <line x1={rightX} y1={y} x2={rightX + 8} y2={y}
              style={lineStyle(delay, 'var(--border-2)')} />
            <g style={{
              opacity: drawn ? 1 : 0,
              transition: `opacity 0.35s ease ${delay + 80}ms`,
            }}>
              <text
                x={rightX + 14}
                y={y - 7}
                textAnchor="start"
                style={{ fontSize: '11px', fill: 'var(--text-muted)', fontFamily: 'DM Mono, monospace', letterSpacing: '0.04em' }}
              >
                ↓ {f.label}
              </text>
              <text
                x={rightX + 14}
                y={y + 8}
                textAnchor="start"
                style={{ fontSize: '10px', fill: 'var(--text-dim)', fontFamily: 'DM Mono, monospace' }}
              >
                {f.note.length > 32 ? f.note.slice(0, 32) + '…' : f.note}
              </text>
            </g>
          </g>
        );
      })}
    </svg>
  );
}

export function SynthesisDisplay({ synthesis, onLogChoice, loading }: SynthesisDisplayProps) {
  const [choice, setChoice] = useState('');
  const [focused, setFocused] = useState(false);
  const totalFactors = synthesis.factors?.length ?? 0;
  const detailDelay = 600 + totalFactors * 80 + 200;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>

      {/* Verdict */}
      <FadeIn delay={0}>
        <div style={{ textAlign: 'center', padding: '20px 0 8px' }}>
          <p style={{ fontSize: '10px', color: 'var(--text-dim)', letterSpacing: '0.16em', textTransform: 'uppercase', marginBottom: '12px' }}>
            Recommendation
          </p>
          <p className="serif" style={{ fontSize: '2.8rem', lineHeight: 1.1, color: 'var(--amber)', fontWeight: 300, fontStyle: 'italic' }}>
            {synthesis.verdict}
          </p>
        </div>
      </FadeIn>

      {/* Animated tree */}
      {synthesis.factors?.length > 0 && (
        <FadeIn delay={100}>
          <div style={{ margin: '0 -8px' }}>
            <ReasoningTree factors={synthesis.factors} />
          </div>
        </FadeIn>
      )}

      {/* Key reason + flip condition */}
      <FadeIn delay={detailDelay}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', paddingTop: '8px', borderTop: '1px solid var(--border)' }}>
          {synthesis.key_reason && (
            <div>
              <span style={{ fontSize: '10px', color: 'var(--text-dim)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
                Key reason
              </span>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: 1.7, marginTop: '4px' }}>
                {synthesis.key_reason}
              </p>
            </div>
          )}
          {synthesis.flip_condition && (
            <div>
              <span style={{ fontSize: '10px', color: 'var(--text-dim)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
                What would change this
              </span>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: 1.7, marginTop: '4px', fontStyle: 'italic' }}>
                {synthesis.flip_condition}
              </p>
            </div>
          )}
        </div>
      </FadeIn>

      {/* Log choice */}
      <FadeIn delay={detailDelay + 200}>
        <div style={{ paddingTop: '8px', borderTop: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <label style={{ fontSize: '12px', color: 'var(--text-muted)', letterSpacing: '0.06em' }}>
            What did you decide?
          </label>
          <textarea
            style={{
              width: '100%', minHeight: '80px', padding: '14px 16px',
              background: 'var(--surface)',
              border: `1px solid ${focused ? 'var(--amber-dim)' : 'var(--border)'}`,
              color: 'var(--text)', fontSize: '14px', lineHeight: 1.7,
              fontFamily: 'inherit', resize: 'none', outline: 'none',
              transition: 'border-color 0.2s',
            }}
            placeholder="Write what you chose..."
            value={choice}
            onChange={(e) => setChoice(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            disabled={loading}
          />
          <Button onClick={() => choice.trim() && onLogChoice(choice.trim())} loading={loading} disabled={!choice.trim()}>
            Log decision
          </Button>
        </div>
      </FadeIn>
    </div>
  );
}
