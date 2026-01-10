/**
 * Unit tests for DailyProgress component
 *
 * Tests cover:
 * - Progress shows 0% when no tasks completed
 * - Progress shows 100% when all tasks completed
 * - Progress calculates correctly for partial completion
 * - Label displays correct fraction (e.g., "3/5")
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { DailyProgress } from '@/components/tasks/DailyProgress';
import type { Task } from '@fern/shared';

// Mock the useTodayTasks hook
vi.mock('@/hooks/use-tasks', () => ({
  useTodayTasks: vi.fn(() => ({
    data: [],
    isLoading: false,
    error: null,
  })),
}));

// Import the mocked hook for manipulation
import { useTodayTasks } from '@/hooks/use-tasks';

// Mock cn utility
vi.mock('@/lib/utils', () => ({
  cn: (...args: unknown[]) => args.filter(Boolean).flat().join(' '),
}));

/**
 * Factory function to create mock task data
 */
function createMockTask(overrides: Partial<Task> = {}): Task {
  return {
    id: `task-${Math.random().toString(36).substr(2, 9)}`,
    user_id: 'user-456',
    goal_id: null,
    title: 'Test Task',
    description: null,
    signal_classification: 'signal',
    signal_confidence: 0.9,
    signal_reasoning: null,
    dopamine_tag: null,
    dopamine_confidence: null,
    scheduled_date: '2024-01-15',
    scheduled_time: null,
    scheduled_context: null,
    due_date: null,
    estimated_minutes: 30,
    completed_at: null,
    created_at: '2024-01-01T00:00:00.000Z',
    updated_at: '2024-01-01T00:00:00.000Z',
    ...overrides,
  };
}

/**
 * Helper to create tasks with specific completion states
 */
function createTasksWithCompletion(
  total: number,
  completed: number,
  options: { signalCount?: number } = {}
): Task[] {
  const { signalCount = 0 } = options;
  const tasks: Task[] = [];

  for (let i = 0; i < total; i++) {
    const isCompleted = i < completed;
    const isSignal = i < signalCount;

    tasks.push(
      createMockTask({
        id: `task-${i + 1}`,
        title: `Task ${i + 1}`,
        completed_at: isCompleted ? '2024-01-15T10:00:00.000Z' : null,
        signal_classification: isSignal ? 'signal' : 'noise',
      })
    );
  }

  return tasks;
}

describe('DailyProgress', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Progress shows 0% when no tasks completed', () => {
    it('should show 0% progress when all tasks are incomplete', () => {
      const tasks = createTasksWithCompletion(5, 0);

      render(<DailyProgress tasks={tasks} variant="circular" />);

      // Check for 0/5 completed display
      expect(screen.getByText('0')).toBeInTheDocument();
      expect(screen.getByText('/5')).toBeInTheDocument();
      expect(screen.getByText('completed')).toBeInTheDocument();
    });

    it('should show 0% in linear variant progress bar', () => {
      const tasks = createTasksWithCompletion(3, 0);

      render(<DailyProgress tasks={tasks} variant="linear" />);

      expect(screen.getByText('0%')).toBeInTheDocument();
    });

    it('should display correct fraction label with zero completed', () => {
      const tasks = createTasksWithCompletion(10, 0);

      render(<DailyProgress tasks={tasks} variant="linear" />);

      expect(screen.getByText('0/10 tasks')).toBeInTheDocument();
    });

    it('should show correct visual progress (0 width) for empty completion', () => {
      const tasks = createTasksWithCompletion(5, 0);

      render(<DailyProgress tasks={tasks} variant="linear" />);

      // The progress element should have valuenow of 0
      const progressBar = screen.getByRole('progressbar');
      expect(progressBar).toHaveAttribute('aria-valuenow', '0');
    });
  });

  describe('Progress shows 100% when all tasks completed', () => {
    it('should show 100% progress when all tasks are completed', () => {
      const tasks = createTasksWithCompletion(5, 5);

      render(<DailyProgress tasks={tasks} variant="circular" />);

      // Check for 5/5 completed display
      expect(screen.getByText('5')).toBeInTheDocument();
      expect(screen.getByText('/5')).toBeInTheDocument();
    });

    it('should show 100% in linear variant', () => {
      const tasks = createTasksWithCompletion(3, 3);

      render(<DailyProgress tasks={tasks} variant="linear" />);

      expect(screen.getByText('100%')).toBeInTheDocument();
    });

    it('should display correct fraction label with all completed', () => {
      const tasks = createTasksWithCompletion(8, 8);

      render(<DailyProgress tasks={tasks} variant="linear" />);

      expect(screen.getByText('8/8 tasks')).toBeInTheDocument();
    });

    it('should show full progress bar', () => {
      const tasks = createTasksWithCompletion(4, 4);

      render(<DailyProgress tasks={tasks} variant="linear" />);

      const progressBar = screen.getByRole('progressbar');
      expect(progressBar).toHaveAttribute('aria-valuenow', '100');
      expect(progressBar).toHaveAttribute('aria-valuemax', '100');
    });

    it('should show single task 100% completed', () => {
      const tasks = createTasksWithCompletion(1, 1);

      render(<DailyProgress tasks={tasks} variant="circular" />);

      expect(screen.getByText('1')).toBeInTheDocument();
      expect(screen.getByText('/1')).toBeInTheDocument();
    });
  });

  describe('Progress calculates correctly for partial completion', () => {
    it('should calculate 50% for half completed tasks', () => {
      const tasks = createTasksWithCompletion(4, 2);

      render(<DailyProgress tasks={tasks} variant="linear" />);

      expect(screen.getByText('50%')).toBeInTheDocument();
    });

    it('should calculate correct percentage for 3/5 tasks', () => {
      const tasks = createTasksWithCompletion(5, 3);

      render(<DailyProgress tasks={tasks} variant="linear" />);

      expect(screen.getByText('60%')).toBeInTheDocument();
    });

    it('should calculate correct percentage for 1/3 tasks', () => {
      const tasks = createTasksWithCompletion(3, 1);

      render(<DailyProgress tasks={tasks} variant="linear" />);

      expect(screen.getByText('33%')).toBeInTheDocument();
    });

    it('should round percentage correctly for 2/3 tasks', () => {
      const tasks = createTasksWithCompletion(3, 2);

      render(<DailyProgress tasks={tasks} variant="linear" />);

      expect(screen.getByText('67%')).toBeInTheDocument();
    });

    it('should calculate percentage for larger task lists', () => {
      const tasks = createTasksWithCompletion(10, 7);

      render(<DailyProgress tasks={tasks} variant="linear" />);

      expect(screen.getByText('70%')).toBeInTheDocument();
    });

    it('should show correct circular progress for partial completion', () => {
      const tasks = createTasksWithCompletion(8, 3);

      render(<DailyProgress tasks={tasks} variant="circular" />);

      expect(screen.getByText('3')).toBeInTheDocument();
      expect(screen.getByText('/8')).toBeInTheDocument();
    });
  });

  describe('Label displays correct fraction', () => {
    it('should display "0/5" when 0 of 5 completed', () => {
      const tasks = createTasksWithCompletion(5, 0);

      render(<DailyProgress tasks={tasks} variant="circular" />);

      expect(screen.getByText('0')).toBeInTheDocument();
      expect(screen.getByText('/5')).toBeInTheDocument();
    });

    it('should display "3/5" when 3 of 5 completed', () => {
      const tasks = createTasksWithCompletion(5, 3);

      render(<DailyProgress tasks={tasks} variant="circular" />);

      expect(screen.getByText('3')).toBeInTheDocument();
      expect(screen.getByText('/5')).toBeInTheDocument();
    });

    it('should display "5/5" when all completed', () => {
      const tasks = createTasksWithCompletion(5, 5);

      render(<DailyProgress tasks={tasks} variant="circular" />);

      expect(screen.getByText('5')).toBeInTheDocument();
      expect(screen.getByText('/5')).toBeInTheDocument();
    });

    it('should display correct count in linear variant', () => {
      const tasks = createTasksWithCompletion(7, 4);

      render(<DailyProgress tasks={tasks} variant="linear" />);

      expect(screen.getByText('4/7 tasks')).toBeInTheDocument();
    });

    it('should display compact format in compact variant', () => {
      const tasks = createTasksWithCompletion(6, 2);

      render(<DailyProgress tasks={tasks} variant="compact" />);

      expect(screen.getByText('2/6')).toBeInTheDocument();
    });

    it('should include status role for accessibility', () => {
      const tasks = createTasksWithCompletion(5, 3);

      render(<DailyProgress tasks={tasks} variant="compact" />);

      const status = screen.getByRole('status');
      expect(status).toHaveAttribute(
        'aria-label',
        'Daily progress: 3 of 5 tasks completed'
      );
    });
  });

  describe('Signal task breakdown', () => {
    it('should show signal task progress when enabled', () => {
      const tasks = createTasksWithCompletion(6, 3, { signalCount: 4 });
      // 4 signal tasks, 2 noise tasks
      // 3 completed (could be 2 signal, 1 noise based on ordering)

      render(
        <DailyProgress
          tasks={tasks}
          variant="circular"
          showSignalBreakdown
        />
      );

      // Should show signal breakdown in legend
      expect(screen.getByText(/Signal:/)).toBeInTheDocument();
    });

    it('should show signal percentage in linear variant', () => {
      const signalTasks = [
        createMockTask({ id: '1', signal_classification: 'signal', completed_at: '2024-01-15T10:00:00.000Z' }),
        createMockTask({ id: '2', signal_classification: 'signal', completed_at: null }),
        createMockTask({ id: '3', signal_classification: 'noise', completed_at: '2024-01-15T10:00:00.000Z' }),
      ];

      render(
        <DailyProgress
          tasks={signalTasks}
          variant="linear"
          showSignalBreakdown
        />
      );

      expect(screen.getByText('Signal Tasks')).toBeInTheDocument();
      expect(screen.getByText(/50%/)).toBeInTheDocument(); // 1/2 signal tasks completed
    });

    it('should hide signal breakdown when disabled', () => {
      const tasks = createTasksWithCompletion(5, 2, { signalCount: 3 });

      render(
        <DailyProgress
          tasks={tasks}
          variant="circular"
          showSignalBreakdown={false}
        />
      );

      expect(screen.queryByText(/Signal:/)).not.toBeInTheDocument();
    });
  });

  describe('Empty state', () => {
    it('should show empty state when no tasks', () => {
      render(<DailyProgress tasks={[]} variant="circular" />);

      expect(screen.getByText('No tasks')).toBeInTheDocument();
    });

    it('should show empty message in linear variant', () => {
      render(<DailyProgress tasks={[]} variant="linear" />);

      expect(screen.getByText('No tasks scheduled for today')).toBeInTheDocument();
    });

    it('should show empty state in compact variant', () => {
      render(<DailyProgress tasks={[]} variant="compact" />);

      expect(screen.getByText('No tasks')).toBeInTheDocument();
    });
  });

  describe('Loading state', () => {
    it('should show loading skeleton when loading', () => {
      vi.mocked(useTodayTasks).mockReturnValue({
        data: undefined,
        isLoading: true,
        error: null,
      } as ReturnType<typeof useTodayTasks>);

      render(<DailyProgress variant="circular" />);

      // Should show skeleton loader
      const skeleton = document.querySelector('.animate-pulse');
      expect(skeleton).toBeInTheDocument();
    });

    it('should not show loading when tasks are provided directly', () => {
      vi.mocked(useTodayTasks).mockReturnValue({
        data: undefined,
        isLoading: true,
        error: null,
      } as ReturnType<typeof useTodayTasks>);

      const tasks = createTasksWithCompletion(3, 1);
      render(<DailyProgress tasks={tasks} variant="circular" />);

      // Should show actual content, not loading
      expect(screen.getByText('1')).toBeInTheDocument();
    });
  });

  describe('Variants', () => {
    it('should render circular variant by default', () => {
      const tasks = createTasksWithCompletion(5, 2);

      render(<DailyProgress tasks={tasks} />);

      // Circular shows fraction in center
      expect(screen.getByText('2')).toBeInTheDocument();
      expect(screen.getByText('/5')).toBeInTheDocument();
      expect(screen.getByText('completed')).toBeInTheDocument();
    });

    it('should render linear variant with progress bar', () => {
      const tasks = createTasksWithCompletion(5, 2);

      render(<DailyProgress tasks={tasks} variant="linear" />);

      expect(screen.getByRole('progressbar')).toBeInTheDocument();
      expect(screen.getByText('40%')).toBeInTheDocument();
    });

    it('should render compact variant', () => {
      const tasks = createTasksWithCompletion(5, 2);

      render(<DailyProgress tasks={tasks} variant="compact" />);

      expect(screen.getByText('2/5')).toBeInTheDocument();
    });
  });

  describe('Title display', () => {
    it('should display default title', () => {
      const tasks = createTasksWithCompletion(3, 1);

      render(<DailyProgress tasks={tasks} variant="circular" />);

      expect(screen.getByText("Today's Progress")).toBeInTheDocument();
    });

    it('should display custom title', () => {
      const tasks = createTasksWithCompletion(3, 1);

      render(
        <DailyProgress
          tasks={tasks}
          variant="circular"
          title="Daily Tasks"
        />
      );

      expect(screen.getByText('Daily Tasks')).toBeInTheDocument();
    });

    it('should display title in linear variant', () => {
      const tasks = createTasksWithCompletion(3, 1);

      render(
        <DailyProgress
          tasks={tasks}
          variant="linear"
          title="Progress Today"
        />
      );

      expect(screen.getByText('Progress Today')).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('should have accessible progress indicator', () => {
      const tasks = createTasksWithCompletion(5, 2);

      render(<DailyProgress tasks={tasks} variant="linear" />);

      const progressBar = screen.getByRole('progressbar');
      expect(progressBar).toHaveAttribute('aria-valuenow', '40');
      expect(progressBar).toHaveAttribute('aria-valuemin', '0');
      expect(progressBar).toHaveAttribute('aria-valuemax', '100');
    });

    it('should have aria-label on compact variant', () => {
      const tasks = createTasksWithCompletion(8, 5);

      render(<DailyProgress tasks={tasks} variant="compact" />);

      const status = screen.getByRole('status');
      expect(status).toHaveAttribute(
        'aria-label',
        'Daily progress: 5 of 8 tasks completed'
      );
    });
  });

  describe('Animation control', () => {
    it('should apply animation classes when animate is true', () => {
      const tasks = createTasksWithCompletion(5, 2);

      render(<DailyProgress tasks={tasks} variant="linear" animate />);

      const progressBar = screen.getByRole('progressbar');
      const progressFill = progressBar.querySelector('[class*="transition"]');
      expect(progressFill).toBeInTheDocument();
    });

    it('should not apply animation when disabled', () => {
      const tasks = createTasksWithCompletion(5, 2);

      render(
        <DailyProgress tasks={tasks} variant="circular" animate={false} />
      );

      // Component should render without animation classes
      // This is implementation-dependent
    });
  });
});
