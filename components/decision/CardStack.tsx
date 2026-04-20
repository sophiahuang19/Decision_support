'use client';

import { useState, useRef, useCallback } from 'react';
import type { FactorCard } from '@/lib/types';

interface CardStackProps {
  cards: FactorCard[];
  onSwipe: (label: string, direction: 'right' | 'left', remaining: number) => void;
}

const SWIPE_THRESHOLD = 80;
const MAX_ROTATION = 12;

function SwipeCard({
  card,
  stackIndex,
  onSwipe,
  total,
  remaining,
}: {
  card: FactorCard;
  stackIndex: number;
  onSwipe: (label: string, dir: 'right' | 'left') => void;
  total: number;
  remaining: number;
}) {
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [flungDir, setFlungDir] = useState<'right' | 'left' | null>(null);
  const startX = useRef(0);
  const cardRef = useRef<HTMLDivElement>(null);

  const isTop = stackIndex === 0;
  const scale = 1 - stackIndex * 0.045;
  const yOffset = stackIndex * 10;
  const baseRotation = stackIndex % 2 === 0 ? stackIndex * 0.8 : -stackIndex * 0.8;

  const dragRotation = dragging ? dragX * (MAX_ROTATION / 300) : 0;
  const totalRotation = baseRotation + dragRotation;

  const onStart = useCallback((clientX: number) => {
    if (!isTop || flungDir) return;
    setDragging(true);
    startX.current = clientX;
  }, [isTop, flungDir]);

  const onMove = useCallback((clientX: number) => {
    if (!dragging) return;
    setDragX(clientX - startX.current);
  }, [dragging]);

  const onEnd = useCallback(() => {
    if (!dragging) return;
    setDragging(false);
    if (dragX > SWIPE_THRESHOLD) {
      setFlungDir('right');
      setTimeout(() => onSwipe(card.label, 'right'), 300);
    } else if (dragX < -SWIPE_THRESHOLD) {
      setFlungDir('left');
      setTimeout(() => onSwipe(card.label, 'left'), 300);
    } else {
      setDragX(0);
    }
  }, [dragging, dragX, card.label, onSwipe]);

  const rightOpacity = Math.min(1, Math.max(0, dragX / 120));
  const leftOpacity = Math.min(1, Math.max(0, -dragX / 120));

  const flungTransform = flungDir === 'right'
    ? 'translateX(120%) rotate(20deg)'
    : flungDir === 'left'
    ? 'translateX(-120%) rotate(-20deg)'
    : `translateX(${dragX}px) rotate(${totalRotation}deg)`;

  return (
    <div
      ref={cardRef}
      onMouseDown={(e) => onStart(e.clientX)}
      onMouseMove={(e) => onMove(e.clientX)}
      onMouseUp={onEnd}
      onMouseLeave={onEnd}
      onTouchStart={(e) => onStart(e.touches[0].clientX)}
      onTouchMove={(e) => onMove(e.touches[0].clientX)}
      onTouchEnd={onEnd}
      style={{
        position: 'absolute',
        inset: 0,
        cursor: isTop ? (dragging ? 'grabbing' : 'grab') : 'default',
        userSelect: 'none',
        transform: `translateY(${yOffset}px) scale(${scale}) ${isTop ? `translateX(${dragX}px) rotate(${totalRotation}deg)` : ''}`,
        ...(flungDir ? { transform: flungTransform } : {}),
        transition: dragging ? 'none' : 'transform 0.35s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
        zIndex: 10 - stackIndex,
      }}
    >
      <div style={{
        width: '100%',
        height: '100%',
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: '16px',
        padding: '28px 24px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'relative',
        overflow: 'hidden',
        boxShadow: isTop ? '0 8px 32px rgba(0,0,0,0.4)' : 'none',
      }}>
        {/* Right (agree) overlay */}
        <div style={{
          position: 'absolute', inset: 0, borderRadius: '16px',
          background: 'rgba(201,169,110,0.12)',
          border: '2px solid var(--amber)',
          opacity: rightOpacity,
          pointerEvents: 'none',
          transition: 'opacity 0.1s',
        }} />
        {/* Left (dismiss) overlay */}
        <div style={{
          position: 'absolute', inset: 0, borderRadius: '16px',
          background: 'rgba(196,122,106,0.12)',
          border: '2px solid var(--red-soft)',
          opacity: leftOpacity,
          pointerEvents: 'none',
          transition: 'opacity 0.1s',
        }} />

        {/* Yes / No labels */}
        {isTop && (
          <>
            <div style={{
              position: 'absolute', top: '20px', left: '20px',
              fontSize: '11px', letterSpacing: '0.14em', textTransform: 'uppercase',
              color: 'var(--red-soft)', opacity: leftOpacity,
              transition: 'opacity 0.1s',
            }}>
              ✕ No
            </div>
            <div style={{
              position: 'absolute', top: '20px', right: '20px',
              fontSize: '11px', letterSpacing: '0.14em', textTransform: 'uppercase',
              color: 'var(--amber)', opacity: rightOpacity,
              transition: 'opacity 0.1s',
            }}>
              Yes ✓
            </div>
          </>
        )}

        {/* Card content — just the question */}
        <div style={{ marginTop: '16px', flex: 1, display: 'flex', alignItems: 'center' }}>
          <p className="serif" style={{
            fontSize: '1.7rem', lineHeight: 1.3, color: 'var(--text)', fontWeight: 300,
          }}>
            {card.label}
          </p>
        </div>

        {/* Counter */}
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          marginTop: '24px',
        }}>
          <span style={{ fontSize: '11px', color: 'var(--text-dim)', letterSpacing: '0.06em' }}>
            {remaining} of {total}
          </span>
          {isTop && (
            <span style={{ fontSize: '11px', color: 'var(--text-dim)', letterSpacing: '0.04em' }}>
              ← no · yes →
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export function CardStack({ cards, onSwipe }: CardStackProps) {
  const [dismissed, setDismissed] = useState(0);
  const visible = cards.slice(dismissed, dismissed + 3);
  const remaining = cards.length - dismissed;

  const handleSwipe = useCallback((label: string, dir: 'right' | 'left') => {
    setDismissed((d) => d + 1);
    onSwipe(label, dir, remaining);
  }, [remaining, onSwipe]);

  if (remaining === 0) return null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ position: 'relative', height: '280px' }}>
        {[...visible].reverse().map((card, reversedIndex) => {
          const stackIndex = visible.length - 1 - reversedIndex;
          return (
            <SwipeCard
              key={card.id}
              card={card}
              stackIndex={stackIndex}
              onSwipe={handleSwipe}
              total={cards.length}
              remaining={remaining}
            />
          );
        })}
      </div>

      {/* Button controls for desktop */}
      <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
        <button
          type="button"
          onClick={() => handleSwipe(cards[dismissed].label, 'left')}
          style={{
            padding: '10px 28px',
            background: 'transparent',
            border: '1px solid var(--border)',
            color: 'var(--red-soft)',
            fontSize: '12px',
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            fontFamily: 'inherit',
            cursor: 'pointer',
            borderRadius: '8px',
            transition: 'border-color 0.15s',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--red-soft)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border)'; }}
        >
          ← No
        </button>
        <button
          type="button"
          onClick={() => handleSwipe(cards[dismissed].label, 'right')}
          style={{
            padding: '10px 28px',
            background: 'transparent',
            border: '1px solid var(--border)',
            color: 'var(--amber)',
            fontSize: '12px',
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            fontFamily: 'inherit',
            cursor: 'pointer',
            borderRadius: '8px',
            transition: 'border-color 0.15s',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--amber)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border)'; }}
        >
          Yes →
        </button>
      </div>
    </div>
  );
}
