'use client';

import { useState } from 'react';

// Sample data - in production, this would come from your API/Supabase
const sampleTasks = {
  signal: [
    {
      id: '1',
      title: 'Review Q1 strategy deck',
      dueTime: '10:00 AM',
      dopamineTag: 'deep_work',
      isHighPriority: true,
    },
    {
      id: '2',
      title: 'Call with investor',
      dueTime: '2:00 PM',
      dopamineTag: 'grind',
      isHighPriority: false,
    },
    {
      id: '3',
      title: 'Ship homepage redesign',
      dueTime: '5:00 PM',
      dopamineTag: 'rewarding',
      isHighPriority: false,
    },
  ],
  noise: [
    {
      id: '4',
      title: 'Update LinkedIn profile',
      dopamineTag: 'quick_win',
    },
    {
      id: '5',
      title: 'Organize downloads folder',
      dopamineTag: 'quick_win',
    },
  ],
};

const dopamineTagLabels: Record<string, string> = {
  rewarding: 'Rewarding',
  grind: 'Grind',
  quick_win: 'Quick Win',
  deep_work: 'Deep Work',
};

// Plus icon
const PlusIcon = () => (
  <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 5v14" />
    <path d="M5 12h14" />
  </svg>
);

// Check icon
const CheckIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

// Chevron icon
const ChevronIcon = ({ expanded }: { expanded: boolean }) => (
  <svg
    className={`w-4 h-4 transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="6 9 12 15 18 9" />
  </svg>
);

export default function DashboardPage() {
  const [completedTasks, setCompletedTasks] = useState<Set<string>>(new Set());
  const [noiseExpanded, setNoiseExpanded] = useState(false);

  const today = new Date();
  const dateString = today.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const signalCount = sampleTasks.signal.filter((t) => !completedTasks.has(t.id)).length;
  const noiseCount = sampleTasks.noise.filter((t) => !completedTasks.has(t.id)).length;

  const toggleTask = (id: string) => {
    setCompletedTasks((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  return (
    <div className="min-h-screen p-8 lg:p-12">
      <div className="mx-auto max-w-[800px]">
        {/* Header */}
        <header className="mb-10">
          <p
            className="text-sm font-medium tracking-wide uppercase mb-2"
            style={{ color: 'var(--text-muted)' }}
          >
            {dateString}
          </p>
          <div className="flex items-baseline gap-3">
            <h1
              className="text-3xl font-semibold tracking-tight"
              style={{ color: 'var(--text-primary)' }}
            >
              Today
            </h1>
            {signalCount > 0 && (
              <span
                className="text-sm"
                style={{ color: 'var(--text-secondary)' }}
              >
                {signalCount} signal task{signalCount !== 1 ? 's' : ''}
              </span>
            )}
          </div>
        </header>

        {/* Signal Section */}
        <section className="mb-10">
          <div className="flex items-center gap-3 mb-4">
            <div
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: 'var(--signal-accent)' }}
            />
            <h2
              className="text-base font-medium"
              style={{ color: 'var(--text-primary)' }}
            >
              Signal
            </h2>
            <span
              className="badge-signal"
              style={{ marginLeft: 'auto' }}
            >
              {signalCount}
            </span>
          </div>

          <div className="space-y-3">
            {sampleTasks.signal.length === 0 ? (
              <EmptyState message="Nothing pressing today" />
            ) : (
              sampleTasks.signal.map((task, index) => (
                <SignalTaskCard
                  key={task.id}
                  task={task}
                  isCompleted={completedTasks.has(task.id)}
                  onToggle={() => toggleTask(task.id)}
                  isHighestPriority={index === 0 && task.isHighPriority}
                />
              ))
            )}
          </div>
        </section>

        {/* Noise Section */}
        <section className="mb-10">
          <button
            onClick={() => setNoiseExpanded(!noiseExpanded)}
            className="flex items-center gap-3 w-full mb-4 group"
          >
            <div
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: 'var(--noise-accent)' }}
            />
            <h2
              className="text-base font-medium"
              style={{ color: 'var(--text-secondary)' }}
            >
              Deferred
            </h2>
            <span
              className="badge-noise"
            >
              {noiseCount}
            </span>
            <span
              className="ml-auto transition-colors"
              style={{ color: 'var(--text-muted)' }}
            >
              <ChevronIcon expanded={noiseExpanded} />
            </span>
          </button>

          {noiseExpanded && (
            <div className="space-y-2 animate-in">
              {sampleTasks.noise.length === 0 ? (
                <p
                  className="py-4 text-center text-sm"
                  style={{ color: 'var(--text-muted)' }}
                >
                  No deferred tasks
                </p>
              ) : (
                sampleTasks.noise.map((task) => (
                  <NoiseTaskCard
                    key={task.id}
                    task={task}
                    isCompleted={completedTasks.has(task.id)}
                    onToggle={() => toggleTask(task.id)}
                  />
                ))
              )}
            </div>
          )}
        </section>

        {/* Floating Add Button */}
        <button
          className="fixed bottom-8 right-8 w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-all duration-150"
          style={{
            background: 'var(--gradient-accent)',
            color: 'white',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'scale(1.05)';
            e.currentTarget.style.boxShadow = 'var(--shadow-xl)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'scale(1)';
            e.currentTarget.style.boxShadow = 'var(--shadow-lg)';
          }}
        >
          <PlusIcon />
        </button>

        {/* Keyboard shortcut hint */}
        <div
          className="fixed bottom-8 right-28 text-xs hidden lg:block"
          style={{ color: 'var(--text-subtle)' }}
        >
          Press <kbd
            className="px-1.5 py-0.5 rounded text-xs"
            style={{
              backgroundColor: 'var(--surface-secondary)',
              border: '1px solid var(--border-default)',
            }}
          >N</kbd> to add
        </div>
      </div>
    </div>
  );
}

function SignalTaskCard({
  task,
  isCompleted,
  onToggle,
  isHighestPriority,
}: {
  task: {
    id: string;
    title: string;
    dueTime?: string;
    dopamineTag: string;
    isHighPriority?: boolean;
  };
  isCompleted: boolean;
  onToggle: () => void;
  isHighestPriority?: boolean;
}) {
  return (
    <div
      className={`signal-card ${isHighestPriority ? 'animate-shimmer' : ''} ${isCompleted ? 'opacity-50' : ''}`}
      style={{
        transition: 'all 150ms ease-out',
      }}
    >
      <div className="flex items-start gap-4">
        {/* Checkbox */}
        <button
          onClick={onToggle}
          className="mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all duration-150 flex-shrink-0"
          style={{
            borderColor: isCompleted ? 'var(--signal-accent)' : 'var(--signal-border)',
            backgroundColor: isCompleted ? 'var(--signal-accent)' : 'transparent',
            color: isCompleted ? 'var(--signal-bg)' : 'transparent',
          }}
        >
          {isCompleted && <CheckIcon />}
        </button>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-1">
            <h3
              className={`text-base font-medium ${isCompleted ? 'line-through' : ''}`}
              style={{ color: isCompleted ? 'var(--text-muted)' : 'var(--text-primary)' }}
            >
              {task.title}
            </h3>
          </div>

          <div className="flex items-center gap-3">
            {task.dueTime && (
              <span
                className="text-sm"
                style={{ color: 'var(--text-muted)' }}
              >
                {task.dueTime}
              </span>
            )}
            <DopamineTag tag={task.dopamineTag} />
          </div>
        </div>
      </div>
    </div>
  );
}

function NoiseTaskCard({
  task,
  isCompleted,
  onToggle,
}: {
  task: {
    id: string;
    title: string;
    dopamineTag: string;
  };
  isCompleted: boolean;
  onToggle: () => void;
}) {
  return (
    <div className={`noise-card ${isCompleted ? 'opacity-40' : ''}`}>
      <div className="flex items-center gap-4">
        {/* Checkbox */}
        <button
          onClick={onToggle}
          className="w-4 h-4 rounded-full border flex items-center justify-center transition-all duration-150 flex-shrink-0"
          style={{
            borderColor: isCompleted ? 'var(--noise-accent)' : 'var(--noise-border)',
            backgroundColor: isCompleted ? 'var(--noise-accent)' : 'transparent',
            color: isCompleted ? 'var(--noise-bg)' : 'transparent',
          }}
        >
          {isCompleted && <CheckIcon />}
        </button>

        {/* Content */}
        <h3
          className={`text-sm flex-1 ${isCompleted ? 'line-through' : ''}`}
          style={{ color: isCompleted ? 'var(--text-subtle)' : 'var(--noise-text)' }}
        >
          {task.title}
        </h3>

        <DopamineTag tag={task.dopamineTag} small />
      </div>
    </div>
  );
}

function DopamineTag({ tag, small = false }: { tag: string; small?: boolean }) {
  const tagClasses: Record<string, string> = {
    rewarding: 'tag-rewarding',
    grind: 'tag-grind',
    quick_win: 'tag-quickwin',
    deep_work: 'tag-deepwork',
  };

  return (
    <span className={`tag-badge ${tagClasses[tag] || ''} ${small ? 'text-[10px] px-1.5 py-0.5' : ''}`}>
      {dopamineTagLabels[tag] || tag}
    </span>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div
      className="py-12 text-center rounded-lg"
      style={{ backgroundColor: 'var(--bg-surface)' }}
    >
      <div
        className="w-12 h-12 mx-auto mb-4 rounded-full flex items-center justify-center"
        style={{ backgroundColor: 'var(--surface-secondary)' }}
      >
        <svg
          className="w-6 h-6"
          style={{ color: 'var(--text-muted)' }}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 5v14" />
          <path d="M5 12h14" />
        </svg>
      </div>
      <p
        className="text-base mb-2"
        style={{ color: 'var(--text-secondary)' }}
      >
        {message}
      </p>
      <button
        className="text-sm font-medium transition-colors"
        style={{ color: 'var(--text-muted)' }}
        onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--accent-primary)')}
        onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-muted)')}
      >
        Add something
      </button>
    </div>
  );
}
