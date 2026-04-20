import type { Metadata } from 'next';
import './globals.css';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Decide',
  description: 'Structured thinking for clear decisions',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&family=DM+Mono:wght@300;400;500&display=swap" rel="stylesheet" />
      </head>
      <body>
        <div className="min-h-screen flex flex-col">
          <header style={{ borderBottom: '1px solid var(--border)', background: 'var(--bg)' }}>
            <div className="max-w-2xl mx-auto px-6 h-14 flex items-center justify-between">
              <Link
                href="/"
                className="serif hover-amber"
                style={{ fontSize: '1.35rem', color: 'var(--amber)', letterSpacing: '0.05em', fontStyle: 'italic' }}
              >
                Decide
              </Link>
              <nav className="flex gap-6">
                <Link
                  href="/decision/new"
                  className="hover-amber"
                  style={{ fontSize: '11px', letterSpacing: '0.12em', color: 'var(--text-muted)', textTransform: 'uppercase' }}
                >
                  New
                </Link>
                <Link
                  href="/patterns"
                  className="hover-amber"
                  style={{ fontSize: '11px', letterSpacing: '0.12em', color: 'var(--text-muted)', textTransform: 'uppercase' }}
                >
                  Patterns
                </Link>
              </nav>
            </div>
          </header>

          <main className="flex-1 max-w-2xl mx-auto w-full px-6 py-12">
            {children}
          </main>

          <footer style={{ borderTop: '1px solid var(--border)', padding: '16px 24px' }}>
            <p style={{ fontSize: '11px', color: 'var(--text-dim)', textAlign: 'center', letterSpacing: '0.08em' }}>
              REDUCE · DECOMPOSE · REFLECT
            </p>
          </footer>
        </div>
      </body>
    </html>
  );
}
