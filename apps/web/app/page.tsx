import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8">
      <div className="max-w-2xl text-center">
        <div className="mb-8">
          <h1 className="text-5xl font-bold tracking-tight text-fern-primary">
            Fern
          </h1>
          <p className="mt-4 text-xl text-[var(--muted-foreground)]">
            Psychology-powered task intelligence
          </p>
        </div>

        <p className="mb-8 text-lg leading-relaxed text-[var(--foreground)]">
          Transform your relationship with productivity. Fern uses behavioral
          psychology to help you focus on what matters, reduce anxiety around
          tasks, and build sustainable habits.
        </p>

        <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link href="/signup" className="fern-button w-full sm:w-auto px-8 py-3">
            Get Started
          </Link>
          <Link href="/login" className="fern-button-outline w-full sm:w-auto px-8 py-3">
            Sign In
          </Link>
        </div>

        <div className="mt-16 grid gap-8 sm:grid-cols-3">
          <div className="fern-card">
            <div className="mb-3 text-3xl">🌱</div>
            <h3 className="mb-2 font-semibold">Signal vs Noise</h3>
            <p className="text-sm text-[var(--muted-foreground)]">
              AI-powered prioritization that surfaces what truly matters
            </p>
          </div>
          <div className="fern-card">
            <div className="mb-3 text-3xl">🧠</div>
            <h3 className="mb-2 font-semibold">Psychology-First</h3>
            <p className="text-sm text-[var(--muted-foreground)]">
              Built on proven behavioral science principles
            </p>
          </div>
          <div className="fern-card">
            <div className="mb-3 text-3xl">✨</div>
            <h3 className="mb-2 font-semibold">Gentle Guidance</h3>
            <p className="text-sm text-[var(--muted-foreground)]">
              Supportive nudges, not stressful notifications
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
