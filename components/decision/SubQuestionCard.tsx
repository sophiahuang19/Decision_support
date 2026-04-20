'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { ProgressRail } from './ProgressRail';
import type { SubQuestion } from '@/lib/types';

interface SubQuestionCardProps {
  question: SubQuestion;
  currentIndex: number;
  total: number;
  onAnswer: (answer: string) => void;
  loading?: boolean;
}

export function SubQuestionCard({ question, currentIndex, total, onAnswer, loading }: SubQuestionCardProps) {
  const [bubbleVisible, setBubbleVisible] = useState(false);
  const [optionsVisible, setOptionsVisible] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [customMode, setCustomMode] = useState(false);
  const [customText, setCustomText] = useState('');
  const [showRationale, setShowRationale] = useState(false);
  const [focused, setFocused] = useState(false);
  const isLast = currentIndex === total - 1;
  const hasOptions = question.options && question.options.length > 0;

  useEffect(() => {
    setBubbleVisible(false);
    setOptionsVisible(false);
    setSelected(null);
    setCustomMode(false);
    setCustomText('');
    const t1 = setTimeout(() => setBubbleVisible(true), 80);
    const t2 = setTimeout(() => setOptionsVisible(true), 320);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [question.id]);

  const handleOptionClick = (option: string) => {
    if (loading || selected !== null) return;
    setSelected(option);
    setTimeout(() => onAnswer(option), 420);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <ProgressRail total={total} current={currentIndex} />

      {/* Claude bubble */}
      <div style={{
        opacity: bubbleVisible ? 1 : 0,
        transform: bubbleVisible ? 'translateY(0)' : 'translateY(6px)',
        transition: 'opacity 0.3s ease, transform 0.3s ease',
        display: 'flex',
        flexDirection: 'column',
        gap: '6px',
        alignItems: 'flex-start',
        maxWidth: '85%',
      }}>
        <span style={{ fontSize: '10px', color: 'var(--amber-dim)', letterSpacing: '0.1em', paddingLeft: '2px' }}>
          Decide
        </span>
        <div style={{
          padding: '14px 18px',
          background: 'var(--surface-2)',
          border: '1px solid var(--border)',
          borderRadius: '2px 12px 12px 12px',
        }}>
          <p className="serif" style={{ fontSize: '1.3rem', lineHeight: 1.35, color: 'var(--text)', fontWeight: 300 }}>
            {question.question_text}
          </p>
          {question.rationale && (
            <div style={{ marginTop: '8px' }}>
              <button
                type="button"
                style={{
                  background: 'none', border: 'none', padding: 0, cursor: 'pointer',
                  fontSize: '11px', color: showRationale ? 'var(--amber-dim)' : 'var(--text-dim)',
                  letterSpacing: '0.06em', fontFamily: 'inherit',
                }}
                onClick={() => setShowRationale(!showRationale)}
              >
                {showRationale ? '↑ hide context' : '↓ why this question'}
              </button>
              {showRationale && (
                <p style={{ marginTop: '6px', fontSize: '11px', color: 'var(--text-muted)', lineHeight: 1.6, fontStyle: 'italic' }}>
                  {question.rationale}
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Options or custom input */}
      <div style={{
        opacity: optionsVisible ? 1 : 0,
        transform: optionsVisible ? 'translateY(0)' : 'translateY(8px)',
        transition: 'opacity 0.3s ease, transform 0.3s ease',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
      }}>
        {hasOptions && !customMode && (
          <>
            {question.options!.map((option, i) => {
              const isSelected = selected === option;
              const isDimmed = selected !== null && !isSelected;
              return (
                <button
                  key={option}
                  type="button"
                  disabled={loading || selected !== null}
                  onClick={() => handleOptionClick(option)}
                  style={{
                    padding: '12px 16px',
                    textAlign: 'left',
                    background: isSelected ? 'var(--amber)' : 'var(--surface)',
                    border: `1px solid ${isSelected ? 'var(--amber)' : 'var(--border)'}`,
                    color: isSelected ? 'var(--bg)' : 'var(--text)',
                    fontSize: '13px',
                    fontFamily: 'inherit',
                    cursor: loading || selected !== null ? 'default' : 'pointer',
                    opacity: isDimmed ? 0.3 : 1,
                    borderRadius: '12px 2px 12px 12px',
                    alignSelf: 'flex-end',
                    transition: 'all 0.15s',
                    animationDelay: `${i * 40}ms`,
                  }}
                  onMouseEnter={(e) => {
                    if (loading || selected !== null) return;
                    e.currentTarget.style.borderColor = 'var(--amber-dim)';
                    e.currentTarget.style.color = 'var(--amber)';
                  }}
                  onMouseLeave={(e) => {
                    if (loading || selected !== null) return;
                    e.currentTarget.style.borderColor = 'var(--border)';
                    e.currentTarget.style.color = 'var(--text)';
                  }}
                >
                  {option}
                </button>
              );
            })}
            <button
              type="button"
              style={{
                background: 'none', border: 'none', padding: '4px 2px',
                cursor: 'pointer', fontSize: '11px', color: 'var(--text-dim)',
                letterSpacing: '0.06em', fontFamily: 'inherit', textAlign: 'right',
              }}
              onClick={() => setCustomMode(true)}
              onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--text-muted)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-dim)'; }}
            >
              Type a custom answer →
            </button>
          </>
        )}

        {(!hasOptions || customMode) && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {customMode && (
              <button
                type="button"
                style={{
                  background: 'none', border: 'none', padding: 0,
                  cursor: 'pointer', fontSize: '11px', color: 'var(--text-dim)',
                  letterSpacing: '0.06em', fontFamily: 'inherit', textAlign: 'left',
                }}
                onClick={() => setCustomMode(false)}
              >
                ← Back to options
              </button>
            )}
            <textarea
              style={{
                width: '100%', minHeight: '90px', padding: '14px 16px',
                background: 'var(--surface)',
                border: `1px solid ${focused ? 'var(--amber-dim)' : 'var(--border)'}`,
                color: 'var(--text)', fontSize: '13px', lineHeight: 1.7,
                fontFamily: 'inherit', resize: 'none', outline: 'none',
                transition: 'border-color 0.2s',
                borderRadius: '12px 2px 12px 12px',
              }}
              placeholder="Your answer..."
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              disabled={loading}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                onClick={() => customText.trim() && onAnswer(customText.trim())}
                loading={loading}
                disabled={!customText.trim()}
              >
                {isLast ? 'Get recommendation' : 'Next'}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
