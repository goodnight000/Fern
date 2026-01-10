'use client';

import { Suspense, useEffect, useState } from 'react';

function AuthLoadingFallback() {
  return (
    <div className="flex items-center justify-center py-12">
      <div className="flex flex-col items-center gap-3">
        <div
          className="h-6 w-6 animate-spin rounded-full border-2 border-t-transparent"
          style={{ borderColor: 'var(--accent-primary)', borderTopColor: 'transparent' }}
        />
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Loading...</p>
      </div>
    </div>
  );
}

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="flex min-h-screen" data-theme="dark">
      {/* Left Column - Ambient Visual (Desktop only) */}
      <div className="relative hidden w-[55%] lg:flex lg:flex-col lg:items-center lg:justify-center hero-gradient overflow-hidden">
        {/* Mesh gradient overlay */}
        <div className="absolute inset-0 mesh-gradient" />

        {/* Subtle animated glow */}
        <div className="absolute inset-0 overflow-hidden">
          <div
            className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full opacity-20"
            style={{
              background: 'radial-gradient(circle, rgba(139, 124, 246, 0.3) 0%, transparent 70%)',
              animation: 'pulse-glow 4s ease-in-out infinite',
            }}
          />
          <div
            className="absolute bottom-1/4 right-1/4 w-64 h-64 rounded-full opacity-15"
            style={{
              background: 'radial-gradient(circle, rgba(212, 165, 116, 0.25) 0%, transparent 70%)',
              animation: 'pulse-glow 5s ease-in-out infinite reverse',
            }}
          />
        </div>

        {/* Fern wordmark */}
        <div className="relative z-10 text-center">
          <h1
            className="text-4xl font-semibold tracking-tight"
            style={{ color: 'var(--text-primary)' }}
          >
            Fern
          </h1>
        </div>

        {/* Decorative elements */}
        <div className="absolute bottom-12 left-12 text-xs tracking-wider uppercase opacity-30" style={{ color: 'var(--text-muted)' }}>
          Signal over noise
        </div>
      </div>

      {/* Right Column - Form Area */}
      <div
        className="relative flex w-full flex-col items-center justify-center px-6 py-12 lg:w-[45%] lg:px-16"
        style={{ backgroundColor: 'var(--bg-elevated)' }}
      >
        {/* Mobile header */}
        <div className="mb-12 text-center lg:hidden">
          <h1
            className="text-3xl font-semibold tracking-tight"
            style={{ color: 'var(--text-primary)' }}
          >
            Fern
          </h1>
        </div>

        {/* Form container with animation */}
        <div
          className={`w-full max-w-sm transition-all duration-500 ${
            mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
          }`}
        >
          <Suspense fallback={<AuthLoadingFallback />}>
            {children}
          </Suspense>
        </div>

        {/* Footer */}
        <div
          className="absolute bottom-8 left-0 right-0 text-center text-xs"
          style={{ color: 'var(--text-subtle)' }}
        >
          <a href="#" className="hover:underline transition-colors" style={{ color: 'var(--text-muted)' }}>
            Privacy
          </a>
          <span className="mx-3">·</span>
          <a href="#" className="hover:underline transition-colors" style={{ color: 'var(--text-muted)' }}>
            Terms
          </a>
        </div>
      </div>

      {/* Custom animations */}
      <style jsx>{`
        @keyframes pulse-glow {
          0%, 100% {
            transform: scale(1);
            opacity: 0.15;
          }
          50% {
            transform: scale(1.1);
            opacity: 0.25;
          }
        }
      `}</style>
    </div>
  );
}
