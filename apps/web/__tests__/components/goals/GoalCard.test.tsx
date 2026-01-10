/**
 * Unit tests for GoalCard component
 *
 * Tests cover:
 * - Goal title renders correctly
 * - Progress bar shows correct percentage
 * - Status badge displays correctly
 * - Domain color applies
 * - Click handler navigates to goal detail
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { GoalCard, type GoalDomain } from '@/components/goals/GoalCard';
import type { Goal } from '@fern/shared';

// Mock GoalProgress component
vi.mock('@/components/goals/GoalProgress', () => ({
  GoalProgress: ({
    progress,
    size,
    showLabel,
  }: {
    progress: number;
    size?: string;
    showLabel?: boolean;
  }) => (
    <div
      data-testid="goal-progress"
      data-progress={progress}
      data-size={size}
      data-show-label={showLabel}
      role="progressbar"
      aria-valuenow={progress}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      {progress}% complete
    </div>
  ),
}));

// Mock cn utility
vi.mock('@/lib/utils', () => ({
  cn: (...args: unknown[]) => args.filter(Boolean).flat().join(' '),
}));

/**
 * Factory function to create mock goal data
 */
function createMockGoal(overrides: Partial<Goal> = {}): Goal {
  return {
    id: 'goal-123',
    user_id: 'user-456',
    parent_goal_id: null,
    horizon: 'weekly',
    title: 'Test Goal Title',
    description: null,
    signal_classification: 'signal',
    signal_confidence: 0.9,
    signal_reasoning: null,
    target_date: null,
    completed_at: null,
    created_at: '2024-01-01T00:00:00.000Z',
    updated_at: '2024-01-01T00:00:00.000Z',
    ...overrides,
  };
}

/**
 * Factory function to create mock domain data
 */
function createMockDomain(overrides: Partial<GoalDomain> = {}): GoalDomain {
  return {
    id: 'domain-1',
    name: 'Work',
    color: '#6366f1',
    ...overrides,
  };
}

describe('GoalCard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Goal title rendering', () => {
    it('should render goal title correctly', () => {
      const goal = createMockGoal({ title: 'Complete project milestone' });

      render(<GoalCard goal={goal} />);

      expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent(
        'Complete project milestone'
      );
    });

    it('should render title in h3 element', () => {
      const goal = createMockGoal({ title: 'Learn new framework' });

      render(<GoalCard goal={goal} />);

      const heading = screen.getByRole('heading', { level: 3 });
      expect(heading.tagName).toBe('H3');
    });

    it('should apply strikethrough to completed goal title', () => {
      const goal = createMockGoal({
        title: 'Finished Goal',
        completed_at: '2024-01-15T10:00:00.000Z',
      });

      render(<GoalCard goal={goal} status="completed" />);

      const heading = screen.getByRole('heading', { level: 3 });
      expect(heading.className).toContain('line-through');
    });

    it('should render description when present', () => {
      const goal = createMockGoal({
        title: 'Goal with description',
        description: 'This is a detailed description of the goal',
      });

      render(<GoalCard goal={goal} />);

      expect(
        screen.getByText('This is a detailed description of the goal')
      ).toBeInTheDocument();
    });

    it('should not render description when absent', () => {
      const goal = createMockGoal({
        title: 'Goal without description',
        description: null,
      });

      render(<GoalCard goal={goal} />);

      // Only the title should be visible, no description paragraph
      const descriptionElement = document.querySelector('p.text-text-secondary');
      expect(descriptionElement).not.toBeInTheDocument();
    });
  });

  describe('Progress bar display', () => {
    it('should display progress bar with correct percentage', () => {
      const goal = createMockGoal();

      render(<GoalCard goal={goal} progress={65} />);

      const progressBar = screen.getByTestId('goal-progress');
      expect(progressBar).toHaveAttribute('data-progress', '65');
    });

    it('should show 0% progress for new goals', () => {
      const goal = createMockGoal();

      render(<GoalCard goal={goal} progress={0} />);

      const progressBar = screen.getByTestId('goal-progress');
      expect(progressBar).toHaveAttribute('data-progress', '0');
    });

    it('should show 100% progress for completed goals', () => {
      const goal = createMockGoal();

      render(<GoalCard goal={goal} progress={100} />);

      const progressBar = screen.getByTestId('goal-progress');
      expect(progressBar).toHaveAttribute('data-progress', '100');
    });

    it('should use sm size for progress bar', () => {
      const goal = createMockGoal();

      render(<GoalCard goal={goal} progress={50} />);

      const progressBar = screen.getByTestId('goal-progress');
      expect(progressBar).toHaveAttribute('data-size', 'sm');
    });

    it('should show label on progress bar', () => {
      const goal = createMockGoal();

      render(<GoalCard goal={goal} progress={75} />);

      const progressBar = screen.getByTestId('goal-progress');
      expect(progressBar).toHaveAttribute('data-show-label', 'true');
    });

    it('should render progress bar with role="group" wrapper', () => {
      const goal = createMockGoal();

      render(<GoalCard goal={goal} progress={45} />);

      const progressGroup = screen.getByRole('group', {
        name: /goal progress/i,
      });
      expect(progressGroup).toBeInTheDocument();
    });
  });

  describe('Status badge display', () => {
    it('should display "Active" badge for active goals', () => {
      const goal = createMockGoal();

      render(<GoalCard goal={goal} status="active" />);

      expect(screen.getByText('Active')).toBeInTheDocument();
    });

    it('should display "Completed" badge for completed goals', () => {
      const goal = createMockGoal({ completed_at: '2024-01-15T10:00:00.000Z' });

      render(<GoalCard goal={goal} status="completed" />);

      expect(screen.getByText('Completed')).toBeInTheDocument();
    });

    it('should display "Paused" badge for paused goals', () => {
      const goal = createMockGoal();

      render(<GoalCard goal={goal} status="paused" />);

      expect(screen.getByText('Paused')).toBeInTheDocument();
    });

    it('should display "Blocked" badge for blocked goals', () => {
      const goal = createMockGoal();

      render(<GoalCard goal={goal} status="blocked" />);

      expect(screen.getByText('Blocked')).toBeInTheDocument();
    });

    it('should auto-detect completed status from goal data', () => {
      const goal = createMockGoal({ completed_at: '2024-01-15T10:00:00.000Z' });

      render(<GoalCard goal={goal} />);

      expect(screen.getByText('Completed')).toBeInTheDocument();
    });

    it('should default to active status for incomplete goals', () => {
      const goal = createMockGoal({ completed_at: null });

      render(<GoalCard goal={goal} />);

      expect(screen.getByText('Active')).toBeInTheDocument();
    });

    it('should apply success styling to completed badge', () => {
      const goal = createMockGoal();

      render(<GoalCard goal={goal} status="completed" />);

      const badge = screen.getByText('Completed');
      expect(badge.className).toContain('success');
    });

    it('should apply warning styling to paused badge', () => {
      const goal = createMockGoal();

      render(<GoalCard goal={goal} status="paused" />);

      const badge = screen.getByText('Paused');
      expect(badge.className).toContain('warning');
    });

    it('should apply error styling to blocked badge', () => {
      const goal = createMockGoal();

      render(<GoalCard goal={goal} status="blocked" />);

      const badge = screen.getByText('Blocked');
      expect(badge.className).toContain('error');
    });
  });

  describe('Domain color display', () => {
    it('should display domain color indicator when domain is provided', () => {
      const goal = createMockGoal();
      const domain = createMockDomain({ color: '#22c55e' });

      render(<GoalCard goal={goal} domain={domain} />);

      // Find the color indicator element
      const colorIndicator = document.querySelector(
        '[style*="background-color"]'
      );
      expect(colorIndicator).toBeInTheDocument();
      expect(colorIndicator).toHaveStyle({ backgroundColor: '#22c55e' });
    });

    it('should not display domain color indicator when domain is absent', () => {
      const goal = createMockGoal();

      render(<GoalCard goal={goal} />);

      const colorIndicator = document.querySelector(
        '[style*="background-color"]'
      );
      expect(colorIndicator).not.toBeInTheDocument();
    });

    it('should show domain name in title attribute', () => {
      const goal = createMockGoal();
      const domain = createMockDomain({ name: 'Personal Development' });

      render(<GoalCard goal={goal} domain={domain} />);

      const colorIndicator = document.querySelector('[title]');
      expect(colorIndicator).toHaveAttribute('title', 'Personal Development');
    });

    it('should apply different domain colors correctly', () => {
      const goal = createMockGoal();
      const domain = createMockDomain({ color: '#ef4444', name: 'Health' });

      render(<GoalCard goal={goal} domain={domain} />);

      const colorIndicator = document.querySelector(
        '[style*="background-color"]'
      );
      expect(colorIndicator).toHaveStyle({ backgroundColor: '#ef4444' });
    });

    it('should position domain indicator on the left side', () => {
      const goal = createMockGoal();
      const domain = createMockDomain();

      render(<GoalCard goal={goal} domain={domain} />);

      const colorIndicator = document.querySelector(
        '[style*="background-color"]'
      );
      expect(colorIndicator?.className).toContain('left-0');
    });
  });

  describe('Click handler navigation', () => {
    it('should call onClick handler when card is clicked', async () => {
      const goal = createMockGoal();
      const handleClick = vi.fn();

      render(<GoalCard goal={goal} onClick={handleClick} />);

      const card = screen.getByRole('button');
      await userEvent.click(card);

      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it('should have button role when onClick is provided', () => {
      const goal = createMockGoal();
      const handleClick = vi.fn();

      render(<GoalCard goal={goal} onClick={handleClick} />);

      expect(screen.getByRole('button')).toBeInTheDocument();
    });

    it('should not have button role when onClick is not provided', () => {
      const goal = createMockGoal();

      render(<GoalCard goal={goal} />);

      expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });

    it('should call onClick when Enter key is pressed', async () => {
      const goal = createMockGoal();
      const handleClick = vi.fn();

      render(<GoalCard goal={goal} onClick={handleClick} />);

      const card = screen.getByRole('button');
      card.focus();
      await userEvent.keyboard('{Enter}');

      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it('should call onClick when Space key is pressed', async () => {
      const goal = createMockGoal();
      const handleClick = vi.fn();

      render(<GoalCard goal={goal} onClick={handleClick} />);

      const card = screen.getByRole('button');
      card.focus();
      await userEvent.keyboard(' ');

      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it('should have tabIndex when onClick is provided', () => {
      const goal = createMockGoal();
      const handleClick = vi.fn();

      render(<GoalCard goal={goal} onClick={handleClick} />);

      const card = screen.getByRole('button');
      expect(card).toHaveAttribute('tabindex', '0');
    });

    it('should not have tabIndex when onClick is not provided', () => {
      const goal = createMockGoal();

      const { container } = render(<GoalCard goal={goal} />);

      const card = container.firstChild;
      expect(card).not.toHaveAttribute('tabindex');
    });

    it('should show chevron icon on hover when clickable', () => {
      const goal = createMockGoal();
      const handleClick = vi.fn();

      render(<GoalCard goal={goal} onClick={handleClick} />);

      // The chevron should have screen reader text
      expect(screen.getByText('Click to view details')).toBeInTheDocument();
    });

    it('should have cursor-pointer class when clickable', () => {
      const goal = createMockGoal();
      const handleClick = vi.fn();

      render(<GoalCard goal={goal} onClick={handleClick} />);

      const card = screen.getByRole('button');
      expect(card.className).toContain('cursor-pointer');
    });
  });

  describe('Horizon display', () => {
    it('should display weekly horizon label', () => {
      const goal = createMockGoal({ horizon: 'weekly' });

      render(<GoalCard goal={goal} />);

      expect(screen.getByText('Weekly')).toBeInTheDocument();
    });

    it('should display monthly horizon label', () => {
      const goal = createMockGoal({ horizon: 'monthly' });

      render(<GoalCard goal={goal} />);

      expect(screen.getByText('Monthly')).toBeInTheDocument();
    });

    it('should display yearly horizon label', () => {
      const goal = createMockGoal({ horizon: 'yearly' });

      render(<GoalCard goal={goal} />);

      expect(screen.getByText('Yearly')).toBeInTheDocument();
    });

    it('should display daily horizon label', () => {
      const goal = createMockGoal({ horizon: 'daily' });

      render(<GoalCard goal={goal} />);

      expect(screen.getByText('Daily')).toBeInTheDocument();
    });
  });

  describe('Target date display', () => {
    it('should display formatted target date', () => {
      // Use a future date to avoid overdue formatting
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 30);
      const goal = createMockGoal({
        target_date: futureDate.toISOString().split('T')[0],
      });

      render(<GoalCard goal={goal} />);

      // Should show formatted date (will vary based on current date)
      // Just verify that a date element with the calendar icon is present
      const calendarElements = document.querySelectorAll('svg');
      expect(calendarElements.length).toBeGreaterThan(0);
    });

    it('should show "Today" for target date today', () => {
      const today = new Date().toISOString().split('T')[0];
      const goal = createMockGoal({ target_date: today });

      render(<GoalCard goal={goal} />);

      expect(screen.getByText('Today')).toBeInTheDocument();
    });

    it('should show "Tomorrow" for target date tomorrow', () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const goal = createMockGoal({
        target_date: tomorrow.toISOString().split('T')[0],
      });

      render(<GoalCard goal={goal} />);

      expect(screen.getByText('Tomorrow')).toBeInTheDocument();
    });

    it('should show overdue indicator for past target date', () => {
      const pastDate = '2020-01-01';
      const goal = createMockGoal({ target_date: pastDate });

      render(<GoalCard goal={goal} />);

      expect(screen.getByText(/overdue/i)).toBeInTheDocument();
    });

    it('should not display target date when absent', () => {
      const goal = createMockGoal({ target_date: null });

      render(<GoalCard goal={goal} />);

      // Calendar icon should not be visible
      expect(screen.queryByText(/Today|Tomorrow|overdue/i)).not.toBeInTheDocument();
    });

    it('should apply error styling to overdue date', () => {
      const pastDate = '2020-01-01';
      const goal = createMockGoal({ target_date: pastDate });

      render(<GoalCard goal={goal} />);

      const overdueText = screen.getByText(/overdue/i);
      expect(overdueText.className).toContain('error');
    });
  });

  describe('Child goals and linked tasks count', () => {
    it('should display child goals count when present', () => {
      const goal = createMockGoal();

      render(<GoalCard goal={goal} childGoalsCount={3} />);

      expect(screen.getByText('3 sub-goals')).toBeInTheDocument();
    });

    it('should use singular form for single child goal', () => {
      const goal = createMockGoal();

      render(<GoalCard goal={goal} childGoalsCount={1} />);

      expect(screen.getByText('1 sub-goal')).toBeInTheDocument();
    });

    it('should not display child goals count when zero', () => {
      const goal = createMockGoal();

      render(<GoalCard goal={goal} childGoalsCount={0} />);

      expect(screen.queryByText(/sub-goal/)).not.toBeInTheDocument();
    });

    it('should display linked tasks count when present', () => {
      const goal = createMockGoal();

      render(<GoalCard goal={goal} linkedTasksCount={5} />);

      expect(screen.getByText('5 tasks')).toBeInTheDocument();
    });

    it('should use singular form for single linked task', () => {
      const goal = createMockGoal();

      render(<GoalCard goal={goal} linkedTasksCount={1} />);

      expect(screen.getByText('1 task')).toBeInTheDocument();
    });

    it('should not display linked tasks count when zero', () => {
      const goal = createMockGoal();

      render(<GoalCard goal={goal} linkedTasksCount={0} />);

      expect(screen.queryByText(/task/)).not.toBeInTheDocument();
    });

    it('should display both counts when both present', () => {
      const goal = createMockGoal();

      render(
        <GoalCard goal={goal} childGoalsCount={2} linkedTasksCount={4} />
      );

      expect(screen.getByText('2 sub-goals')).toBeInTheDocument();
      expect(screen.getByText('4 tasks')).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('should have appropriate focus styles when clickable', () => {
      const goal = createMockGoal();
      const handleClick = vi.fn();

      render(<GoalCard goal={goal} onClick={handleClick} />);

      const card = screen.getByRole('button');
      expect(card.className).toContain('focus-visible:ring');
    });

    it('should support custom className', () => {
      const goal = createMockGoal();

      render(<GoalCard goal={goal} className="custom-class" />);

      const card = document.querySelector('.custom-class');
      expect(card).toBeInTheDocument();
    });

    it('should apply opacity to completed goals', () => {
      const goal = createMockGoal({ completed_at: '2024-01-15T10:00:00.000Z' });

      const { container } = render(
        <GoalCard goal={goal} status="completed" />
      );

      const card = container.firstChild as HTMLElement;
      expect(card.className).toContain('opacity-75');
    });
  });
});
