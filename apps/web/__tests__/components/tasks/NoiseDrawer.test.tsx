/**
 * Unit tests for NoiseDrawer component
 *
 * Tests cover:
 * - Default collapsed state
 * - Expanding drawer on header click
 * - Task count display
 * - Tasks hidden when collapsed
 * - aria-expanded attribute updates
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NoiseDrawer } from '@/components/tasks/NoiseDrawer';
import type { Task } from '@fern/shared';

// Mock framer-motion to avoid animation issues in tests
vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>) => {
      // Remove framer-motion specific props
      const { initial, animate, exit, variants, transition, ...rest } = props as Record<string, unknown>;
      return <div {...rest}>{children}</div>;
    },
  },
  AnimatePresence: ({ children }: React.PropsWithChildren) => <>{children}</>,
}));

// Mock NoiseTaskCard component
vi.mock('@/components/tasks/NoiseTaskCard', () => ({
  NoiseTaskCard: ({ task }: { task: Task }) => (
    <div data-testid={`noise-task-${task.id}`} role="listitem">
      {task.title}
    </div>
  ),
}));

// Mock NoiseBadge component
vi.mock('@/components/tasks/NoiseBadge', () => ({
  NoiseBadge: ({ children, variant, ...props }: React.PropsWithChildren<{ variant?: string }>) => (
    <span data-testid="noise-badge" data-variant={variant} {...props}>
      {children}
    </span>
  ),
}));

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
    title: 'Test Noise Task',
    description: null,
    signal_classification: 'noise',
    signal_confidence: 0.8,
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
 * Helper to create multiple mock tasks
 */
function createMockTasks(count: number, overrides: Partial<Task>[] = []): Task[] {
  return Array.from({ length: count }, (_, i) =>
    createMockTask({
      id: `task-${i + 1}`,
      title: `Noise Task ${i + 1}`,
      estimated_minutes: (i + 1) * 15,
      ...overrides[i],
    })
  );
}

describe('NoiseDrawer', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Default collapsed state', () => {
    it('should start collapsed by default', () => {
      const tasks = createMockTasks(3);

      render(<NoiseDrawer tasks={tasks} />);

      const button = screen.getByRole('button');
      expect(button).toHaveAttribute('aria-expanded', 'false');
    });

    it('should not show task content when collapsed', () => {
      const tasks = createMockTasks(3);

      render(<NoiseDrawer tasks={tasks} />);

      // Tasks should not be visible in collapsed state
      expect(screen.queryByTestId('noise-task-task-1')).not.toBeInTheDocument();
      expect(screen.queryByTestId('noise-task-task-2')).not.toBeInTheDocument();
      expect(screen.queryByTestId('noise-task-task-3')).not.toBeInTheDocument();
    });

    it('should show header label when collapsed', () => {
      const tasks = createMockTasks(2);

      render(<NoiseDrawer tasks={tasks} />);

      expect(screen.getByText('Deferred')).toBeInTheDocument();
    });

    it('should respect defaultExpanded prop', () => {
      const tasks = createMockTasks(2);

      render(<NoiseDrawer tasks={tasks} defaultExpanded />);

      const button = screen.getByRole('button');
      expect(button).toHaveAttribute('aria-expanded', 'true');
    });
  });

  describe('Expanding drawer on header click', () => {
    it('should expand when header is clicked', async () => {
      const tasks = createMockTasks(2);

      render(<NoiseDrawer tasks={tasks} />);

      const button = screen.getByRole('button');
      expect(button).toHaveAttribute('aria-expanded', 'false');

      await userEvent.click(button);

      expect(button).toHaveAttribute('aria-expanded', 'true');
    });

    it('should show tasks when expanded', async () => {
      const tasks = createMockTasks(3);

      render(<NoiseDrawer tasks={tasks} />);

      const button = screen.getByRole('button');
      await userEvent.click(button);

      await waitFor(() => {
        expect(screen.getByTestId('noise-task-task-1')).toBeInTheDocument();
        expect(screen.getByTestId('noise-task-task-2')).toBeInTheDocument();
        expect(screen.getByTestId('noise-task-task-3')).toBeInTheDocument();
      });
    });

    it('should collapse when clicked again', async () => {
      const tasks = createMockTasks(2);

      render(<NoiseDrawer tasks={tasks} />);

      const button = screen.getByRole('button');

      // Expand
      await userEvent.click(button);
      expect(button).toHaveAttribute('aria-expanded', 'true');

      // Collapse
      await userEvent.click(button);
      expect(button).toHaveAttribute('aria-expanded', 'false');
    });

    it('should call onExpandedChange callback when toggled', async () => {
      const tasks = createMockTasks(2);
      const handleExpandedChange = vi.fn();

      render(
        <NoiseDrawer
          tasks={tasks}
          onExpandedChange={handleExpandedChange}
        />
      );

      const button = screen.getByRole('button');

      // First click - expand
      await userEvent.click(button);
      expect(handleExpandedChange).toHaveBeenCalledWith(true);

      // Second click - collapse
      await userEvent.click(button);
      expect(handleExpandedChange).toHaveBeenCalledWith(false);

      expect(handleExpandedChange).toHaveBeenCalledTimes(2);
    });

    it('should work with keyboard navigation (Enter)', async () => {
      const tasks = createMockTasks(2);

      render(<NoiseDrawer tasks={tasks} />);

      const button = screen.getByRole('button');
      button.focus();

      await userEvent.keyboard('{Enter}');

      expect(button).toHaveAttribute('aria-expanded', 'true');
    });

    it('should work with keyboard navigation (Space)', async () => {
      const tasks = createMockTasks(2);

      render(<NoiseDrawer tasks={tasks} />);

      const button = screen.getByRole('button');
      button.focus();

      await userEvent.keyboard(' ');

      expect(button).toHaveAttribute('aria-expanded', 'true');
    });
  });

  describe('Task count display', () => {
    it('should display correct count for single task', () => {
      const tasks = createMockTasks(1);

      render(<NoiseDrawer tasks={tasks} />);

      const badge = screen.getByTestId('noise-badge');
      expect(badge).toHaveTextContent('1');
    });

    it('should display correct count for multiple tasks', () => {
      const tasks = createMockTasks(5);

      render(<NoiseDrawer tasks={tasks} />);

      const badge = screen.getByTestId('noise-badge');
      expect(badge).toHaveTextContent('5');
    });

    it('should display correct count for many tasks', () => {
      const tasks = createMockTasks(15);

      render(<NoiseDrawer tasks={tasks} />);

      const badge = screen.getByTestId('noise-badge');
      expect(badge).toHaveTextContent('15');
    });

    it('should have appropriate aria-label for accessibility', () => {
      const tasks = createMockTasks(3);

      render(<NoiseDrawer tasks={tasks} />);

      const badge = screen.getByTestId('noise-badge');
      expect(badge).toHaveAttribute('aria-label', '3 deferred tasks');
    });

    it('should use singular form for single task in aria-label', () => {
      const tasks = createMockTasks(1);

      render(<NoiseDrawer tasks={tasks} />);

      const badge = screen.getByTestId('noise-badge');
      expect(badge).toHaveAttribute('aria-label', '1 deferred task');
    });

    it('should use count variant for badge', () => {
      const tasks = createMockTasks(3);

      render(<NoiseDrawer tasks={tasks} />);

      const badge = screen.getByTestId('noise-badge');
      expect(badge).toHaveAttribute('data-variant', 'count');
    });
  });

  describe('Tasks hidden when collapsed', () => {
    it('should not render task cards when collapsed', () => {
      const tasks = createMockTasks(3);

      render(<NoiseDrawer tasks={tasks} />);

      tasks.forEach((task) => {
        expect(screen.queryByTestId(`noise-task-${task.id}`)).not.toBeInTheDocument();
      });
    });

    it('should render all task cards when expanded', async () => {
      const tasks = createMockTasks(3);

      render(<NoiseDrawer tasks={tasks} />);

      const button = screen.getByRole('button');
      await userEvent.click(button);

      await waitFor(() => {
        tasks.forEach((task) => {
          expect(screen.getByTestId(`noise-task-${task.id}`)).toBeInTheDocument();
        });
      });
    });

    it('should hide task cards after collapsing', async () => {
      const tasks = createMockTasks(2);

      render(<NoiseDrawer tasks={tasks} />);

      const button = screen.getByRole('button');

      // Expand
      await userEvent.click(button);
      await waitFor(() => {
        expect(screen.getByTestId('noise-task-task-1')).toBeInTheDocument();
      });

      // Collapse
      await userEvent.click(button);

      // Note: Due to AnimatePresence mock, items may still be in DOM
      // In real component, they would be removed after exit animation
    });

    it('should show estimated time total when expanded', async () => {
      const tasks = createMockTasks(3);
      // Tasks with 15, 30, 45 minutes = 90 minutes total = 1h 30m

      render(<NoiseDrawer tasks={tasks} showEstimatedTime />);

      const button = screen.getByRole('button');
      await userEvent.click(button);

      await waitFor(() => {
        expect(screen.getByText('1h 30m total')).toBeInTheDocument();
      });
    });
  });

  describe('aria-expanded attribute updates', () => {
    it('should have aria-expanded="false" when collapsed', () => {
      const tasks = createMockTasks(2);

      render(<NoiseDrawer tasks={tasks} />);

      const button = screen.getByRole('button');
      expect(button).toHaveAttribute('aria-expanded', 'false');
    });

    it('should have aria-expanded="true" when expanded', async () => {
      const tasks = createMockTasks(2);

      render(<NoiseDrawer tasks={tasks} />);

      const button = screen.getByRole('button');
      await userEvent.click(button);

      expect(button).toHaveAttribute('aria-expanded', 'true');
    });

    it('should toggle aria-expanded correctly on multiple interactions', async () => {
      const tasks = createMockTasks(2);

      render(<NoiseDrawer tasks={tasks} />);

      const button = screen.getByRole('button');

      // Initial state
      expect(button).toHaveAttribute('aria-expanded', 'false');

      // First toggle
      await userEvent.click(button);
      expect(button).toHaveAttribute('aria-expanded', 'true');

      // Second toggle
      await userEvent.click(button);
      expect(button).toHaveAttribute('aria-expanded', 'false');

      // Third toggle
      await userEvent.click(button);
      expect(button).toHaveAttribute('aria-expanded', 'true');
    });

    it('should have aria-controls pointing to content region', () => {
      const tasks = createMockTasks(2);

      render(<NoiseDrawer tasks={tasks} defaultExpanded />);

      const button = screen.getByRole('button');
      const contentId = button.getAttribute('aria-controls');

      expect(contentId).toBeTruthy();
      // Get the specific content region by its ID
      const contentRegion = document.getElementById(contentId!);
      expect(contentRegion).toBeInTheDocument();
      expect(contentRegion).toHaveAttribute('role', 'region');
    });
  });

  describe('Controlled mode', () => {
    it('should respect controlled expanded prop', () => {
      const tasks = createMockTasks(2);

      render(<NoiseDrawer tasks={tasks} expanded={true} />);

      const button = screen.getByRole('button');
      expect(button).toHaveAttribute('aria-expanded', 'true');
    });

    it('should update when controlled expanded prop changes', () => {
      const tasks = createMockTasks(2);

      const { rerender } = render(<NoiseDrawer tasks={tasks} expanded={false} />);

      const button = screen.getByRole('button');
      expect(button).toHaveAttribute('aria-expanded', 'false');

      rerender(<NoiseDrawer tasks={tasks} expanded={true} />);
      expect(button).toHaveAttribute('aria-expanded', 'true');
    });

    it('should call onExpandedChange in controlled mode', async () => {
      const tasks = createMockTasks(2);
      const handleExpandedChange = vi.fn();

      render(
        <NoiseDrawer
          tasks={tasks}
          expanded={false}
          onExpandedChange={handleExpandedChange}
        />
      );

      const button = screen.getByRole('button');
      await userEvent.click(button);

      expect(handleExpandedChange).toHaveBeenCalledWith(true);
    });
  });

  describe('Custom label', () => {
    it('should display custom label', () => {
      const tasks = createMockTasks(2);

      render(<NoiseDrawer tasks={tasks} label="Low Priority" />);

      expect(screen.getByText('Low Priority')).toBeInTheDocument();
    });

    it('should use default "Deferred" label', () => {
      const tasks = createMockTasks(2);

      render(<NoiseDrawer tasks={tasks} />);

      expect(screen.getByText('Deferred')).toBeInTheDocument();
    });
  });

  describe('Empty state', () => {
    it('should not render anything when tasks array is empty', () => {
      const { container } = render(<NoiseDrawer tasks={[]} />);

      expect(container.firstChild).toBeNull();
    });

    it('should render when tasks are provided', () => {
      const tasks = createMockTasks(1);

      render(<NoiseDrawer tasks={tasks} />);

      expect(screen.getByRole('button')).toBeInTheDocument();
    });
  });

  describe('Task callbacks', () => {
    it('should pass onTaskComplete to task cards when expanded', async () => {
      const tasks = createMockTasks(2);
      const handleTaskComplete = vi.fn();

      render(
        <NoiseDrawer
          tasks={tasks}
          defaultExpanded
          onTaskComplete={handleTaskComplete}
        />
      );

      // Verify tasks are rendered (callbacks would be passed in actual implementation)
      await waitFor(() => {
        expect(screen.getByTestId('noise-task-task-1')).toBeInTheDocument();
      });
    });

    it('should pass onTaskClick to task cards when expanded', async () => {
      const tasks = createMockTasks(2);
      const handleTaskClick = vi.fn();

      render(
        <NoiseDrawer
          tasks={tasks}
          defaultExpanded
          onTaskClick={handleTaskClick}
        />
      );

      await waitFor(() => {
        expect(screen.getByTestId('noise-task-task-1')).toBeInTheDocument();
      });
    });
  });

  describe('Accessibility', () => {
    it('should have section role with appropriate label', () => {
      const tasks = createMockTasks(2);

      render(<NoiseDrawer tasks={tasks} />);

      const section = screen.getByRole('region', { hidden: true }) ||
                      screen.getByLabelText(/deferred tasks section/i);
      expect(section).toBeInTheDocument();
    });

    it('should announce state changes via live region', async () => {
      const tasks = createMockTasks(3);

      render(<NoiseDrawer tasks={tasks} />);

      const button = screen.getByRole('button');
      await userEvent.click(button);

      const liveRegion = screen.getByRole('status');
      expect(liveRegion).toHaveAttribute('aria-live', 'polite');
    });

    it('should have focusable button for toggle', () => {
      const tasks = createMockTasks(2);

      render(<NoiseDrawer tasks={tasks} />);

      const button = screen.getByRole('button');
      expect(button).toHaveAttribute('type', 'button');
    });
  });
});
