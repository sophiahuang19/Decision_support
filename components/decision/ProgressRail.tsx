interface ProgressRailProps {
  total: number;
  current: number;
}

export function ProgressRail({ total, current }: ProgressRailProps) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
      <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
        {Array.from({ length: total }).map((_, i) => (
          <div
            key={i}
            style={{
              width: i === current ? '20px' : '6px',
              height: '2px',
              background: i < current
                ? 'var(--amber-dim)'
                : i === current
                ? 'var(--amber)'
                : 'var(--border-2)',
              transition: 'all 0.4s ease',
              borderRadius: '1px',
            }}
          />
        ))}
      </div>
      <span style={{ fontSize: '11px', color: 'var(--text-muted)', letterSpacing: '0.08em' }}>
        {current + 1} / {total}
      </span>
    </div>
  );
}
