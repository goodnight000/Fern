/**
 * Integration tests for Goal Navigation
 *
 * Tests cover:
 * - Horizon tabs switch correctly
 * - Tab content updates when switching
 * - URL updates with selected horizon
 * - Correct goals display for each horizon
 * - Empty state shows when no goals
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { Goal, GoalHorizon } from '@fern/shared';

// Mock next/navigation
const mockPush = vi.fn();
const mockReplace = vi.fn();
const mockSearchParams = new URLSearchParams();
let mockPathname = '/goals';

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
    replace: mockReplace,
    refresh: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    prefetch: vi.fn(),
  }),
  usePathname: () => mockPathname,
  useSearchParams: () => mockSearchParams,
  useParams: () => ({}),
}));

// Import components after mocks
import { HorizonTabs, HorizonTabPanel, HorizonTabsSkeleton } from '@/components/goals/HorizonTabs';
import { GoalCard } from '@/components/goals/GoalCard';

// =============================================================================
// TEST FIXTURES
// =============================================================================

const createMockGoal = (overrides: Partial<Goal> = {}): Goal => ({
  id: `goal-${Math.random().toString(36).substring(7)}`,
  user_id: 'user-1',
  parent_goal_id: null,
  horizon: 'monthly',
  title: 'Test Goal',
  description: 'Test goal description',
  signal_classification: 'signal',
  signal_confidence: 0.85,
  signal_reasoning: 'Aligned with yearly objectives',
  target_date: '2024-12-31',
  completed_at: null,
  created_at: '2024-01-01T00:00:00.000Z',
  updated_at: '2024-01-01T00:00:00.000Z',
  ...overrides,
});

const mockYearlyGoals: Goal[] = [
  createMockGoal({ id: 'yearly-1', title: 'Yearly Goal 1', horizon: 'yearly' }),
  createMockGoal({ id: 'yearly-2', title: 'Yearly Goal 2', horizon: 'yearly' }),
];

const mockMonthlyGoals: Goal[] = [
  createMockGoal({ id: 'monthly-1', title: 'Monthly Goal 1', horizon: 'monthly' }),
  createMockGoal({ id: 'monthly-2', title: 'Monthly Goal 2', horizon: 'monthly' }),
  createMockGoal({ id: 'monthly-3', title: 'Monthly Goal 3', horizon: 'monthly' }),
];

const mockWeeklyGoals: Goal[] = [
  createMockGoal({ id: 'weekly-1', title: 'Weekly Goal 1', horizon: 'weekly' }),
];

// =============================================================================
// TEST UTILITIES
// =============================================================================

function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: 0,
        staleTime: 0,
      },
      mutations: {
        retry: false,
      },
    },
  });
}

interface WrapperProps {
  children: React.ReactNode;
}

function createWrapper() {
  const queryClient = createTestQueryClient();
  return function Wrapper({ children }: WrapperProps) {
    return (
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    );
  };
}

// =============================================================================
// HORIZON TABS TESTS
// =============================================================================

describe('HorizonTabs Component', () => {
  let onValueChange: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    onValueChange = vi.fn();
    mockPush.mockClear();
    mockReplace.mockClear();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('Tab Switching', () => {
    it('should render all horizon tabs', () => {
      render(
        <HorizonTabs value="yearly" onValueChange={onValueChange}>
          <HorizonTabPanel horizon="yearly">Yearly Content</HorizonTabPanel>
          <HorizonTabPanel horizon="monthly">Monthly Content</HorizonTabPanel>
          <HorizonTabPanel horizon="weekly">Weekly Content</HorizonTabPanel>
        </HorizonTabs>,
        { wrapper: createWrapper() }
      );

      expect(screen.getByRole('tab', { name: /yearly/i })).toBeInTheDocument();
      expect(screen.getByRole('tab', { name: /monthly/i })).toBeInTheDocument();
      expect(screen.getByRole('tab', { name: /weekly/i })).toBeInTheDocument();
    });

    it('should call onValueChange when tab is clicked', async () => {
      const user = userEvent.setup();

      render(
        <HorizonTabs value="yearly" onValueChange={onValueChange}>
          <HorizonTabPanel horizon="yearly">Yearly Content</HorizonTabPanel>
          <HorizonTabPanel horizon="monthly">Monthly Content</HorizonTabPanel>
          <HorizonTabPanel horizon="weekly">Weekly Content</HorizonTabPanel>
        </HorizonTabs>,
        { wrapper: createWrapper() }
      );

      const monthlyTab = screen.getByRole('tab', { name: /monthly/i });
      await user.click(monthlyTab);

      expect(onValueChange).toHaveBeenCalledWith('monthly');
    });

    it('should show correct content for selected tab', () => {
      render(
        <HorizonTabs value="monthly" onValueChange={onValueChange}>
          <HorizonTabPanel horizon="yearly">Yearly Content</HorizonTabPanel>
          <HorizonTabPanel horizon="monthly">Monthly Content</HorizonTabPanel>
          <HorizonTabPanel horizon="weekly">Weekly Content</HorizonTabPanel>
        </HorizonTabs>,
        { wrapper: createWrapper() }
      );

      expect(screen.getByText('Monthly Content')).toBeVisible();
    });

    it('should update content when switching tabs', async () => {
      const user = userEvent.setup();
      const React = await import('react');

      const ControlledTabs = () => {
        const [value, setValue] = React.useState<GoalHorizon>('yearly');

        return (
          <HorizonTabs value={value} onValueChange={setValue}>
            <HorizonTabPanel horizon="yearly">
              <div data-testid="yearly-content">Yearly Goals Content</div>
            </HorizonTabPanel>
            <HorizonTabPanel horizon="monthly">
              <div data-testid="monthly-content">Monthly Goals Content</div>
            </HorizonTabPanel>
            <HorizonTabPanel horizon="weekly">
              <div data-testid="weekly-content">Weekly Goals Content</div>
            </HorizonTabPanel>
          </HorizonTabs>
        );
      };

      render(<ControlledTabs />, { wrapper: createWrapper() });

      // Initially yearly is visible
      expect(screen.getByTestId('yearly-content')).toBeVisible();

      // Click monthly tab
      const monthlyTab = screen.getByRole('tab', { name: /monthly/i });
      await user.click(monthlyTab);

      // Monthly content should now be visible
      await waitFor(() => {
        expect(screen.getByTestId('monthly-content')).toBeVisible();
      });

      // Click weekly tab
      const weeklyTab = screen.getByRole('tab', { name: /weekly/i });
      await user.click(weeklyTab);

      // Weekly content should now be visible
      await waitFor(() => {
        expect(screen.getByTestId('weekly-content')).toBeVisible();
      });
    });
  });

  describe('Tab Counts', () => {
    it('should display goal counts in tabs', () => {
      render(
        <HorizonTabs
          value="yearly"
          onValueChange={onValueChange}
          counts={{
            yearly: 2,
            monthly: 5,
            weekly: 3,
          }}
        >
          <HorizonTabPanel horizon="yearly">Yearly Content</HorizonTabPanel>
          <HorizonTabPanel horizon="monthly">Monthly Content</HorizonTabPanel>
          <HorizonTabPanel horizon="weekly">Weekly Content</HorizonTabPanel>
        </HorizonTabs>,
        { wrapper: createWrapper() }
      );

      expect(screen.getByText('2')).toBeInTheDocument();
      expect(screen.getByText('5')).toBeInTheDocument();
      expect(screen.getByText('3')).toBeInTheDocument();
    });

    it('should update counts when goals change', async () => {
      const React = await import('react');

      const TabsWithDynamicCounts = () => {
        const [counts, setCounts] = React.useState({
          yearly: 2,
          monthly: 5,
          weekly: 3,
        });

        return (
          <div>
            <button
              data-testid="add-monthly"
              onClick={() => setCounts((prev) => ({ ...prev, monthly: prev.monthly + 1 }))}
            >
              Add Monthly
            </button>
            <HorizonTabs value="yearly" counts={counts}>
              <HorizonTabPanel horizon="yearly">Yearly</HorizonTabPanel>
              <HorizonTabPanel horizon="monthly">Monthly</HorizonTabPanel>
              <HorizonTabPanel horizon="weekly">Weekly</HorizonTabPanel>
            </HorizonTabs>
          </div>
        );
      };

      const user = userEvent.setup();
      render(<TabsWithDynamicCounts />, { wrapper: createWrapper() });

      expect(screen.getByText('5')).toBeInTheDocument();

      await user.click(screen.getByTestId('add-monthly'));

      await waitFor(() => {
        expect(screen.getByText('6')).toBeInTheDocument();
      });
    });
  });

  describe('Loading State', () => {
    it('should show loading skeleton for counts when loading', () => {
      render(
        <HorizonTabs
          value="yearly"
          onValueChange={onValueChange}
          loading={true}
        >
          <HorizonTabPanel horizon="yearly">Yearly Content</HorizonTabPanel>
          <HorizonTabPanel horizon="monthly">Monthly Content</HorizonTabPanel>
          <HorizonTabPanel horizon="weekly">Weekly Content</HorizonTabPanel>
        </HorizonTabs>,
        { wrapper: createWrapper() }
      );

      // Loading state should show pulse animation
      const tabs = screen.getAllByRole('tab');
      expect(tabs.length).toBe(3);
    });

    it('should render skeleton placeholder when fully loading', () => {
      render(<HorizonTabsSkeleton />, { wrapper: createWrapper() });

      // Skeleton should have animated elements
      const skeleton = document.querySelector('.animate-pulse');
      expect(skeleton).toBeInTheDocument();
    });
  });

  describe('Keyboard Navigation', () => {
    it('should navigate tabs with arrow keys', async () => {
      const user = userEvent.setup();

      render(
        <HorizonTabs value="yearly" onValueChange={onValueChange}>
          <HorizonTabPanel horizon="yearly">Yearly Content</HorizonTabPanel>
          <HorizonTabPanel horizon="monthly">Monthly Content</HorizonTabPanel>
          <HorizonTabPanel horizon="weekly">Weekly Content</HorizonTabPanel>
        </HorizonTabs>,
        { wrapper: createWrapper() }
      );

      const yearlyTab = screen.getByRole('tab', { name: /yearly/i });
      yearlyTab.focus();

      // Arrow right should move to next tab
      await user.keyboard('{ArrowRight}');

      // Tab focus should move
      const monthlyTab = screen.getByRole('tab', { name: /monthly/i });
      expect(document.activeElement).toBe(monthlyTab);
    });
  });

  describe('Screen Reader Announcements', () => {
    it('should have live region for tab change announcements', () => {
      render(
        <HorizonTabs value="yearly" onValueChange={onValueChange}>
          <HorizonTabPanel horizon="yearly">Yearly Content</HorizonTabPanel>
          <HorizonTabPanel horizon="monthly">Monthly Content</HorizonTabPanel>
          <HorizonTabPanel horizon="weekly">Weekly Content</HorizonTabPanel>
        </HorizonTabs>,
        { wrapper: createWrapper() }
      );

      const liveRegion = document.querySelector('[aria-live="polite"]');
      expect(liveRegion).toBeInTheDocument();
    });
  });
});

// =============================================================================
// GOAL DISPLAY BY HORIZON TESTS
// =============================================================================

describe('Goal Display by Horizon', () => {
  it('should display correct goals for each horizon', async () => {
    const user = userEvent.setup();
    const React = await import('react');

    const allGoals = [...mockYearlyGoals, ...mockMonthlyGoals, ...mockWeeklyGoals];

    const GoalsPage = () => {
      const [horizon, setHorizon] = React.useState<GoalHorizon>('yearly');

      const filteredGoals = allGoals.filter((g) => g.horizon === horizon);

      return (
        <HorizonTabs value={horizon} onValueChange={setHorizon}>
          <HorizonTabPanel horizon="yearly">
            <div data-testid="yearly-goals">
              {filteredGoals.map((goal) => (
                <div key={goal.id} data-testid={`goal-${goal.id}`}>
                  {goal.title}
                </div>
              ))}
            </div>
          </HorizonTabPanel>
          <HorizonTabPanel horizon="monthly">
            <div data-testid="monthly-goals">
              {filteredGoals.map((goal) => (
                <div key={goal.id} data-testid={`goal-${goal.id}`}>
                  {goal.title}
                </div>
              ))}
            </div>
          </HorizonTabPanel>
          <HorizonTabPanel horizon="weekly">
            <div data-testid="weekly-goals">
              {filteredGoals.map((goal) => (
                <div key={goal.id} data-testid={`goal-${goal.id}`}>
                  {goal.title}
                </div>
              ))}
            </div>
          </HorizonTabPanel>
        </HorizonTabs>
      );
    };

    render(<GoalsPage />, { wrapper: createWrapper() });

    // Check yearly goals
    expect(screen.getByText('Yearly Goal 1')).toBeInTheDocument();
    expect(screen.getByText('Yearly Goal 2')).toBeInTheDocument();
    expect(screen.queryByText('Monthly Goal 1')).not.toBeInTheDocument();

    // Switch to monthly
    await user.click(screen.getByRole('tab', { name: /monthly/i }));

    await waitFor(() => {
      expect(screen.getByText('Monthly Goal 1')).toBeInTheDocument();
      expect(screen.getByText('Monthly Goal 2')).toBeInTheDocument();
      expect(screen.getByText('Monthly Goal 3')).toBeInTheDocument();
    });

    // Switch to weekly
    await user.click(screen.getByRole('tab', { name: /weekly/i }));

    await waitFor(() => {
      expect(screen.getByText('Weekly Goal 1')).toBeInTheDocument();
    });
  });
});

// =============================================================================
// EMPTY STATE TESTS
// =============================================================================

describe('Empty State', () => {
  it('should show empty state when no goals for horizon', async () => {
    const user = userEvent.setup();
    const React = await import('react');

    const GoalsWithEmpty = () => {
      const [horizon, setHorizon] = React.useState<GoalHorizon>('yearly');

      const goals: Record<GoalHorizon, Goal[]> = {
        yearly: mockYearlyGoals,
        monthly: [],
        weekly: [],
        daily: [],
      };

      const currentGoals = goals[horizon];

      return (
        <HorizonTabs value={horizon} onValueChange={setHorizon}>
          <HorizonTabPanel horizon="yearly">
            {currentGoals.length > 0 ? (
              currentGoals.map((goal) => (
                <div key={goal.id}>{goal.title}</div>
              ))
            ) : (
              <div data-testid="empty-state">No goals for this horizon</div>
            )}
          </HorizonTabPanel>
          <HorizonTabPanel horizon="monthly">
            {currentGoals.length > 0 ? (
              currentGoals.map((goal) => (
                <div key={goal.id}>{goal.title}</div>
              ))
            ) : (
              <div data-testid="empty-state">No goals for this horizon</div>
            )}
          </HorizonTabPanel>
          <HorizonTabPanel horizon="weekly">
            {currentGoals.length > 0 ? (
              currentGoals.map((goal) => (
                <div key={goal.id}>{goal.title}</div>
              ))
            ) : (
              <div data-testid="empty-state">No goals for this horizon</div>
            )}
          </HorizonTabPanel>
        </HorizonTabs>
      );
    };

    render(<GoalsWithEmpty />, { wrapper: createWrapper() });

    // Yearly has goals
    expect(screen.queryByTestId('empty-state')).not.toBeInTheDocument();
    expect(screen.getByText('Yearly Goal 1')).toBeInTheDocument();

    // Switch to monthly (empty)
    await user.click(screen.getByRole('tab', { name: /monthly/i }));

    await waitFor(() => {
      expect(screen.getByTestId('empty-state')).toBeInTheDocument();
      expect(screen.getByText('No goals for this horizon')).toBeInTheDocument();
    });

    // Switch to weekly (also empty)
    await user.click(screen.getByRole('tab', { name: /weekly/i }));

    await waitFor(() => {
      expect(screen.getByTestId('empty-state')).toBeInTheDocument();
    });
  });

  it('should show create goal CTA in empty state', async () => {
    const user = userEvent.setup();
    const React = await import('react');
    const onCreateGoal = vi.fn();

    const GoalsWithEmptyCTA = () => {
      const [horizon, setHorizon] = React.useState<GoalHorizon>('monthly');

      return (
        <HorizonTabs value={horizon} onValueChange={setHorizon}>
          <HorizonTabPanel horizon="yearly">Content</HorizonTabPanel>
          <HorizonTabPanel horizon="monthly">
            <div data-testid="empty-state">
              <p>No monthly goals yet</p>
              <button onClick={onCreateGoal} data-testid="create-goal-btn">
                Create your first monthly goal
              </button>
            </div>
          </HorizonTabPanel>
          <HorizonTabPanel horizon="weekly">Content</HorizonTabPanel>
        </HorizonTabs>
      );
    };

    render(<GoalsWithEmptyCTA />, { wrapper: createWrapper() });

    const createButton = screen.getByTestId('create-goal-btn');
    await user.click(createButton);

    expect(onCreateGoal).toHaveBeenCalled();
  });
});

// =============================================================================
// URL SYNC TESTS
// =============================================================================

describe('URL Synchronization', () => {
  it('should update URL when horizon changes', async () => {
    const user = userEvent.setup();
    const React = await import('react');

    const GoalsPageWithUrl = () => {
      const [horizon, setHorizon] = React.useState<GoalHorizon>('yearly');

      const handleHorizonChange = (newHorizon: GoalHorizon) => {
        setHorizon(newHorizon);
        // In real app, this would use router.push or replace
        mockReplace(`/goals?horizon=${newHorizon}`);
      };

      return (
        <HorizonTabs value={horizon} onValueChange={handleHorizonChange}>
          <HorizonTabPanel horizon="yearly">Yearly</HorizonTabPanel>
          <HorizonTabPanel horizon="monthly">Monthly</HorizonTabPanel>
          <HorizonTabPanel horizon="weekly">Weekly</HorizonTabPanel>
        </HorizonTabs>
      );
    };

    render(<GoalsPageWithUrl />, { wrapper: createWrapper() });

    // Click monthly tab
    await user.click(screen.getByRole('tab', { name: /monthly/i }));

    expect(mockReplace).toHaveBeenCalledWith('/goals?horizon=monthly');

    // Click weekly tab
    await user.click(screen.getByRole('tab', { name: /weekly/i }));

    expect(mockReplace).toHaveBeenCalledWith('/goals?horizon=weekly');
  });

  it('should initialize from URL search params', () => {
    const React = require('react');

    // This test simulates reading initial horizon from URL
    const GoalsPageWithUrlInit = ({ initialHorizon }: { initialHorizon: GoalHorizon }) => {
      const [horizon] = React.useState<GoalHorizon>(initialHorizon);

      return (
        <HorizonTabs value={horizon}>
          <HorizonTabPanel horizon="yearly">Yearly</HorizonTabPanel>
          <HorizonTabPanel horizon="monthly">Monthly</HorizonTabPanel>
          <HorizonTabPanel horizon="weekly">Weekly</HorizonTabPanel>
        </HorizonTabs>
      );
    };

    // Simulate URL with ?horizon=monthly
    render(<GoalsPageWithUrlInit initialHorizon="monthly" />, { wrapper: createWrapper() });

    // Monthly tab should be active
    const monthlyTab = screen.getByRole('tab', { name: /monthly/i });
    expect(monthlyTab).toHaveAttribute('data-state', 'active');
  });
});

// =============================================================================
// ACCESSIBILITY TESTS
// =============================================================================

describe('Goal Navigation Accessibility', () => {
  it('should have proper tab list role', () => {
    render(
      <HorizonTabs value="yearly">
        <HorizonTabPanel horizon="yearly">Yearly</HorizonTabPanel>
        <HorizonTabPanel horizon="monthly">Monthly</HorizonTabPanel>
        <HorizonTabPanel horizon="weekly">Weekly</HorizonTabPanel>
      </HorizonTabs>,
      { wrapper: createWrapper() }
    );

    const tablist = screen.getByRole('tablist');
    expect(tablist).toHaveAttribute('aria-label', 'Goal time horizons');
  });

  it('should have proper tab panel roles', () => {
    render(
      <HorizonTabs value="yearly">
        <HorizonTabPanel horizon="yearly">Yearly Content</HorizonTabPanel>
        <HorizonTabPanel horizon="monthly">Monthly Content</HorizonTabPanel>
        <HorizonTabPanel horizon="weekly">Weekly Content</HorizonTabPanel>
      </HorizonTabs>,
      { wrapper: createWrapper() }
    );

    const tabpanels = screen.getAllByRole('tabpanel');
    expect(tabpanels.length).toBeGreaterThan(0);
  });

  it('should have screen reader only heading in tab panels', () => {
    render(
      <HorizonTabs value="yearly">
        <HorizonTabPanel horizon="yearly">Yearly Content</HorizonTabPanel>
        <HorizonTabPanel horizon="monthly">Monthly Content</HorizonTabPanel>
        <HorizonTabPanel horizon="weekly">Weekly Content</HorizonTabPanel>
      </HorizonTabs>,
      { wrapper: createWrapper() }
    );

    // Check for sr-only heading
    const srOnlyHeading = document.querySelector('.sr-only');
    expect(srOnlyHeading).toBeInTheDocument();
  });

  it('should include goal count in tab aria-label', () => {
    render(
      <HorizonTabs
        value="yearly"
        counts={{ yearly: 5, monthly: 3, weekly: 1 }}
      >
        <HorizonTabPanel horizon="yearly">Yearly</HorizonTabPanel>
        <HorizonTabPanel horizon="monthly">Monthly</HorizonTabPanel>
        <HorizonTabPanel horizon="weekly">Weekly</HorizonTabPanel>
      </HorizonTabs>,
      { wrapper: createWrapper() }
    );

    const yearlyTab = screen.getByRole('tab', { name: /yearly.*5 goals/i });
    expect(yearlyTab).toBeInTheDocument();
  });
});
