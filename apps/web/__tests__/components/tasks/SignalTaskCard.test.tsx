/**
 * Unit tests for SignalTaskCard component
 *
 * Tests cover:
 * - Rendering task title correctly
 * - Dopamine tag display when present
 * - Completion state visual feedback
 * - Highest priority styling (shimmer animation)
 * - Click handler invocation
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SignalTaskCard } from '@/components/tasks/SignalTaskCard';
import type { Task } from '@fern/shared';

// Mock the DopamineTag component
vi.mock('@/components/tasks/DopamineTag', () => ({
  DopamineTag: ({ tag, size, className }: { tag: string; size?: string; className?: string }) => (
    <span data-testid="dopamine-tag" data-tag={tag} data-size={size} className={className}>
      {tag}
    </span>
  ),
}));

// Mock the SignalBadge component
vi.mock('@/components/tasks/SignalBadge', () => ({
  SignalBadge: ({ className, animated }: { className?: string; animated?: boolean }) => (
    <span data-testid="signal-badge" data-animated={animated} className={className}>
      Signal
    </span>
  ),
}));

// Mock cn utility to simplify class name testing
vi.mock('@/lib/utils', () => ({
  cn: (...args: unknown[]) => args.filter(Boolean).flat().join(' '),
}));

/**
 * Factory function to create mock task data
 */
function createMockTask(overrides: Partial<Task> = {}): Task {
  return {
    id: 'task-123',
    user_id: 'user-456',
    goal_id: null,
    title: 'Test Task Title',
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
    estimated_minutes: null,
    completed_at: null,
    created_at: '2024-01-01T00:00:00.000Z',
    updated_at: '2024-01-01T00:00:00.000Z',
    ...overrides,
  };
}

describe('SignalTaskCard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Task title rendering', () => {
    it('should display task title correctly', () => {
      const task = createMockTask({ title: 'Complete quarterly report' });

      render(<SignalTaskCard task={task} />);

      expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent('Complete quarterly report');
    });

    it('should display title in an h3 element', () => {
      const task = createMockTask({ title: 'Important meeting preparation' });

      render(<SignalTaskCard task={task} />);

      const heading = screen.getByRole('heading', { level: 3 });
      expect(heading.tagName).toBe('H3');
      expect(heading).toHaveTextContent('Important meeting preparation');
    });

    it('should include task title in aria-label', () => {
      const task = createMockTask({ title: 'Review pull requests' });

      render(<SignalTaskCard task={task} />);

      const card = screen.getByRole('listitem');
      expect(card).toHaveAttribute('aria-label', expect.stringContaining('Task: Review pull requests'));
    });
  });

  describe('Dopamine tag rendering', () => {
    it('should render dopamine tag when present', () => {
      const task = createMockTask({ dopamine_tag: 'deep_work' });

      render(<SignalTaskCard task={task} />);

      const tag = screen.getByTestId('dopamine-tag');
      expect(tag).toBeInTheDocument();
      expect(tag).toHaveAttribute('data-tag', 'deep_work');
    });

    it('should not render dopamine tag when absent', () => {
      const task = createMockTask({ dopamine_tag: null });

      render(<SignalTaskCard task={task} />);

      expect(screen.queryByTestId('dopamine-tag')).not.toBeInTheDocument();
    });

    it('should render dopamine tag with correct size', () => {
      const task = createMockTask({ dopamine_tag: 'quick_win' });

      render(<SignalTaskCard task={task} />);

      const tag = screen.getByTestId('dopamine-tag');
      expect(tag).toHaveAttribute('data-size', 'sm');
    });

    it.each([
      ['rewarding', 'rewarding'],
      ['grind', 'grind'],
      ['quick_win', 'quick_win'],
      ['deep_work', 'deep_work'],
    ])('should render %s dopamine tag correctly', (tagValue, expectedText) => {
      const task = createMockTask({ dopamine_tag: tagValue as Task['dopamine_tag'] });

      render(<SignalTaskCard task={task} />);

      const tag = screen.getByTestId('dopamine-tag');
      expect(tag).toHaveTextContent(expectedText);
    });
  });

  describe('Completion state display', () => {
    it('should show uncompleted task without strikethrough', () => {
      const task = createMockTask({ completed_at: null });

      render(<SignalTaskCard task={task} />);

      const heading = screen.getByRole('heading', { level: 3 });
      expect(heading.className).not.toContain('line-through');
    });

    it('should show completed task with strikethrough styling', () => {
      const task = createMockTask({ completed_at: '2024-01-15T10:30:00.000Z' });

      render(<SignalTaskCard task={task} />);

      const heading = screen.getByRole('heading', { level: 3 });
      expect(heading.className).toContain('line-through');
    });

    it('should apply opacity to completed task card', () => {
      const task = createMockTask({ completed_at: '2024-01-15T10:30:00.000Z' });

      render(<SignalTaskCard task={task} />);

      const card = screen.getByRole('listitem');
      expect(card.className).toContain('opacity-60');
    });

    it('should have checked checkbox for completed task', () => {
      const task = createMockTask({ completed_at: '2024-01-15T10:30:00.000Z' });

      render(<SignalTaskCard task={task} />);

      const checkbox = screen.getByRole('checkbox');
      expect(checkbox).toBeChecked();
    });

    it('should have unchecked checkbox for incomplete task', () => {
      const task = createMockTask({ completed_at: null });

      render(<SignalTaskCard task={task} />);

      const checkbox = screen.getByRole('checkbox');
      expect(checkbox).not.toBeChecked();
    });

    it('should include completed status in aria-label', () => {
      const task = createMockTask({ completed_at: '2024-01-15T10:30:00.000Z' });

      render(<SignalTaskCard task={task} />);

      const card = screen.getByRole('listitem');
      expect(card).toHaveAttribute('aria-label', expect.stringContaining('completed'));
    });
  });

  describe('Highest priority styling', () => {
    it('should apply shimmer animation class for highest priority task', () => {
      const task = createMockTask({ completed_at: null });

      render(<SignalTaskCard task={task} isHighestPriority />);

      const card = screen.getByRole('listitem');
      // Check for shimmer-related classes
      expect(card.className).toContain('before:animate-signal-shimmer');
    });

    it('should render signal badge for highest priority task', () => {
      const task = createMockTask({ completed_at: null });

      render(<SignalTaskCard task={task} isHighestPriority />);

      const badge = screen.getByTestId('signal-badge');
      expect(badge).toBeInTheDocument();
      expect(badge).toHaveAttribute('data-animated', 'true');
    });

    it('should not render signal badge when not highest priority', () => {
      const task = createMockTask({ completed_at: null });

      render(<SignalTaskCard task={task} isHighestPriority={false} />);

      expect(screen.queryByTestId('signal-badge')).not.toBeInTheDocument();
    });

    it('should not apply shimmer animation for completed highest priority task', () => {
      const task = createMockTask({ completed_at: '2024-01-15T10:30:00.000Z' });

      render(<SignalTaskCard task={task} isHighestPriority />);

      const card = screen.getByRole('listitem');
      // Shimmer should not be applied to completed tasks even if highest priority
      expect(card.className).not.toContain('before:animate-signal-shimmer');
    });

    it('should not show signal badge for completed highest priority task', () => {
      const task = createMockTask({ completed_at: '2024-01-15T10:30:00.000Z' });

      render(<SignalTaskCard task={task} isHighestPriority />);

      expect(screen.queryByTestId('signal-badge')).not.toBeInTheDocument();
    });

    it('should include screen reader text for highest priority', () => {
      const task = createMockTask({ completed_at: null });

      render(<SignalTaskCard task={task} isHighestPriority />);

      expect(screen.getByText('Highest priority task')).toBeInTheDocument();
      expect(screen.getByText('Highest priority task')).toHaveClass('sr-only');
    });
  });

  describe('Click handler behavior', () => {
    it('should call onClick handler when card is clicked', async () => {
      const task = createMockTask();
      const handleClick = vi.fn();

      render(<SignalTaskCard task={task} onClick={handleClick} />);

      const card = screen.getByRole('listitem');
      await userEvent.click(card);

      expect(handleClick).toHaveBeenCalledTimes(1);
      expect(handleClick).toHaveBeenCalledWith(task);
    });

    it('should call onClick handler when Enter key is pressed', async () => {
      const task = createMockTask();
      const handleClick = vi.fn();

      render(<SignalTaskCard task={task} onClick={handleClick} />);

      const card = screen.getByRole('listitem');
      card.focus();
      await userEvent.keyboard('{Enter}');

      expect(handleClick).toHaveBeenCalledTimes(1);
      expect(handleClick).toHaveBeenCalledWith(task);
    });

    it('should call onClick handler when Space key is pressed', async () => {
      const task = createMockTask();
      const handleClick = vi.fn();

      render(<SignalTaskCard task={task} onClick={handleClick} />);

      const card = screen.getByRole('listitem');
      card.focus();
      await userEvent.keyboard(' ');

      expect(handleClick).toHaveBeenCalledTimes(1);
      expect(handleClick).toHaveBeenCalledWith(task);
    });

    it('should not call onClick when checkbox is clicked', async () => {
      const task = createMockTask();
      const handleClick = vi.fn();
      const handleComplete = vi.fn();

      render(
        <SignalTaskCard
          task={task}
          onClick={handleClick}
          onComplete={handleComplete}
        />
      );

      const checkbox = screen.getByRole('checkbox');
      await userEvent.click(checkbox);

      expect(handleClick).not.toHaveBeenCalled();
    });

    it('should call onComplete when checkbox is toggled', async () => {
      const task = createMockTask({ completed_at: null });
      const handleComplete = vi.fn();

      render(<SignalTaskCard task={task} onComplete={handleComplete} />);

      const checkbox = screen.getByRole('checkbox');
      await userEvent.click(checkbox);

      expect(handleComplete).toHaveBeenCalledTimes(1);
      expect(handleComplete).toHaveBeenCalledWith(task, true);
    });

    it('should pass task and false when uncompleting', async () => {
      const task = createMockTask({ completed_at: '2024-01-15T10:30:00.000Z' });
      const handleComplete = vi.fn();

      render(<SignalTaskCard task={task} onComplete={handleComplete} />);

      const checkbox = screen.getByRole('checkbox');
      await userEvent.click(checkbox);

      expect(handleComplete).toHaveBeenCalledWith(task, false);
    });
  });

  describe('Accessibility', () => {
    it('should have role="listitem"', () => {
      const task = createMockTask();

      render(<SignalTaskCard task={task} />);

      expect(screen.getByRole('listitem')).toBeInTheDocument();
    });

    it('should be focusable with tabIndex', () => {
      const task = createMockTask();

      render(<SignalTaskCard task={task} tabIndex={0} />);

      const card = screen.getByRole('listitem');
      expect(card).toHaveAttribute('tabindex', '0');
    });

    it('should have appropriate aria-current when selected', () => {
      const task = createMockTask();

      render(<SignalTaskCard task={task} isSelected />);

      const card = screen.getByRole('listitem');
      expect(card).toHaveAttribute('aria-current', 'true');
    });

    it('should not have aria-current when not selected', () => {
      const task = createMockTask();

      render(<SignalTaskCard task={task} isSelected={false} />);

      const card = screen.getByRole('listitem');
      expect(card).not.toHaveAttribute('aria-current');
    });

    it('should have descriptive aria-label for checkbox', () => {
      const task = createMockTask({ title: 'Send email', completed_at: null });

      render(<SignalTaskCard task={task} />);

      const checkbox = screen.getByRole('checkbox');
      expect(checkbox).toHaveAttribute('aria-label', 'Mark "Send email" as complete');
    });

    it('should update checkbox aria-label for completed task', () => {
      const task = createMockTask({ title: 'Send email', completed_at: '2024-01-15T10:30:00.000Z' });

      render(<SignalTaskCard task={task} />);

      const checkbox = screen.getByRole('checkbox');
      expect(checkbox).toHaveAttribute('aria-label', 'Mark "Send email" as incomplete');
    });
  });

  describe('Time display', () => {
    it('should display scheduled time when present', () => {
      const task = createMockTask({ scheduled_time: '14:00' });

      render(<SignalTaskCard task={task} />);

      expect(screen.getByText('2:00 PM')).toBeInTheDocument();
    });

    it('should not display time when not scheduled', () => {
      const task = createMockTask({ scheduled_time: null });

      render(<SignalTaskCard task={task} />);

      expect(screen.queryByText(/AM|PM/)).not.toBeInTheDocument();
    });

    it('should display estimated time when present', () => {
      const task = createMockTask({ estimated_minutes: 60 });

      render(<SignalTaskCard task={task} />);

      expect(screen.getByText('1h')).toBeInTheDocument();
    });

    it('should format estimated time correctly for minutes only', () => {
      const task = createMockTask({ estimated_minutes: 30 });

      render(<SignalTaskCard task={task} />);

      expect(screen.getByText('30m')).toBeInTheDocument();
    });

    it('should format estimated time correctly for hours and minutes', () => {
      const task = createMockTask({ estimated_minutes: 90 });

      render(<SignalTaskCard task={task} />);

      expect(screen.getByText('1h 30m')).toBeInTheDocument();
    });
  });
});
