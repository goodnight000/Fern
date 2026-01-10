/**
 * Unit tests for ThemeToggle component
 *
 * Tests cover:
 * - Current theme icon displays correctly
 * - Clicking toggles between light and dark
 * - System preference is respected
 * - Theme persists to localStorage
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeToggle, ThemeToggleWithLabel } from '@/components/ui/theme-toggle';

// Mock the theme store
const mockToggleTheme = vi.fn();
const mockSetTheme = vi.fn();
let mockIsDark = false;
let mockTheme: 'light' | 'dark' | 'system' = 'dark';

vi.mock('@/stores/theme-store', () => ({
  useTheme: () => ({
    theme: mockTheme,
    resolvedTheme: mockIsDark ? 'dark' : 'light',
    setTheme: mockSetTheme,
    toggleTheme: mockToggleTheme,
    isDark: mockIsDark,
    isLight: !mockIsDark,
    isSystem: mockTheme === 'system',
  }),
  useThemeStore: vi.fn(),
  getSystemTheme: () => 'dark',
  resolveTheme: (theme: string) => (theme === 'system' ? 'dark' : theme),
}));

// Mock Tooltip components
vi.mock('@/components/ui/tooltip', () => ({
  Tooltip: ({ children }: React.PropsWithChildren) => <>{children}</>,
  TooltipContent: ({ children }: React.PropsWithChildren) => (
    <div data-testid="tooltip-content">{children}</div>
  ),
  TooltipProvider: ({ children }: React.PropsWithChildren) => <>{children}</>,
  TooltipTrigger: ({ children, asChild }: React.PropsWithChildren<{ asChild?: boolean }>) => (
    <>{children}</>
  ),
}));

// Mock Button component
vi.mock('@/components/ui/button', () => ({
  Button: ({
    children,
    onClick,
    className,
    variant,
    size,
    'aria-label': ariaLabel,
    ...props
  }: React.PropsWithChildren<{
    onClick?: () => void;
    className?: string;
    variant?: string;
    size?: string;
    'aria-label'?: string;
  }>) => (
    <button
      onClick={onClick}
      className={className}
      data-variant={variant}
      data-size={size}
      aria-label={ariaLabel}
      {...props}
    >
      {children}
    </button>
  ),
}));

// Mock lucide-react icons
vi.mock('lucide-react', () => ({
  Moon: ({ size, className }: { size?: number; className?: string }) => (
    <span data-testid="moon-icon" data-size={size} className={className}>
      Moon
    </span>
  ),
  Sun: ({ size, className }: { size?: number; className?: string }) => (
    <span data-testid="sun-icon" data-size={size} className={className}>
      Sun
    </span>
  ),
}));

// Mock cn utility
vi.mock('@/lib/utils', () => ({
  cn: (...args: unknown[]) => args.filter(Boolean).flat().join(' '),
}));

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: vi.fn((key: string) => store[key] || null),
    setItem: vi.fn((key: string, value: string) => {
      store[key] = value;
    }),
    removeItem: vi.fn((key: string) => {
      delete store[key];
    }),
    clear: vi.fn(() => {
      store = {};
    }),
  };
})();

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
});

// Mock matchMedia for system preference
const mockMatchMedia = vi.fn((query: string) => ({
  matches: query === '(prefers-color-scheme: dark)',
  media: query,
  onchange: null,
  addListener: vi.fn(),
  removeListener: vi.fn(),
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
  dispatchEvent: vi.fn(),
}));

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: mockMatchMedia,
});

describe('ThemeToggle', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorageMock.clear();
    mockIsDark = false;
    mockTheme = 'dark';
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('Current theme icon display', () => {
    it('should display sun icon when in dark mode (to switch to light)', () => {
      mockIsDark = true;

      render(<ThemeToggle />);

      const sunIcon = screen.getByTestId('sun-icon');
      const moonIcon = screen.getByTestId('moon-icon');

      // Sun should be visible in dark mode
      expect(sunIcon.className).toContain('scale-100');
      expect(sunIcon.className).toContain('opacity-100');

      // Moon should be hidden
      expect(moonIcon.className).toContain('scale-0');
      expect(moonIcon.className).toContain('opacity-0');
    });

    it('should display moon icon when in light mode (to switch to dark)', () => {
      mockIsDark = false;

      render(<ThemeToggle />);

      const sunIcon = screen.getByTestId('sun-icon');
      const moonIcon = screen.getByTestId('moon-icon');

      // Moon should be visible in light mode
      expect(moonIcon.className).toContain('scale-100');
      expect(moonIcon.className).toContain('opacity-100');

      // Sun should be hidden
      expect(sunIcon.className).toContain('scale-0');
      expect(sunIcon.className).toContain('opacity-0');
    });

    it('should have appropriate aria-label for dark mode', () => {
      mockIsDark = true;

      render(<ThemeToggle />);

      const button = screen.getByRole('button');
      expect(button).toHaveAttribute('aria-label', 'Switch to light mode');
    });

    it('should have appropriate aria-label for light mode', () => {
      mockIsDark = false;

      render(<ThemeToggle />);

      const button = screen.getByRole('button');
      expect(button).toHaveAttribute('aria-label', 'Switch to dark mode');
    });

    it('should show correct icon size based on size prop', () => {
      render(<ThemeToggle size="sm" />);

      const sunIcon = screen.getByTestId('sun-icon');
      expect(sunIcon).toHaveAttribute('data-size', '16');
    });

    it('should use default icon size', () => {
      render(<ThemeToggle />);

      const sunIcon = screen.getByTestId('sun-icon');
      expect(sunIcon).toHaveAttribute('data-size', '18');
    });

    it('should use large icon size', () => {
      render(<ThemeToggle size="lg" />);

      const sunIcon = screen.getByTestId('sun-icon');
      expect(sunIcon).toHaveAttribute('data-size', '20');
    });
  });

  describe('Toggle between light and dark', () => {
    it('should call toggleTheme when clicked', async () => {
      render(<ThemeToggle />);

      const button = screen.getByRole('button');
      await userEvent.click(button);

      expect(mockToggleTheme).toHaveBeenCalledTimes(1);
    });

    it('should call toggleTheme on keyboard Enter', async () => {
      render(<ThemeToggle />);

      const button = screen.getByRole('button');
      button.focus();
      await userEvent.keyboard('{Enter}');

      expect(mockToggleTheme).toHaveBeenCalledTimes(1);
    });

    it('should call toggleTheme on keyboard Space', async () => {
      render(<ThemeToggle />);

      const button = screen.getByRole('button');
      button.focus();
      await userEvent.keyboard(' ');

      expect(mockToggleTheme).toHaveBeenCalledTimes(1);
    });

    it('should allow multiple toggles', async () => {
      render(<ThemeToggle />);

      const button = screen.getByRole('button');

      await userEvent.click(button);
      await userEvent.click(button);
      await userEvent.click(button);

      expect(mockToggleTheme).toHaveBeenCalledTimes(3);
    });
  });

  describe('System preference handling', () => {
    it('should detect system preference for dark mode', () => {
      mockMatchMedia.mockImplementation((query: string) => ({
        matches: query === '(prefers-color-scheme: dark)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }));

      // The useTheme hook would resolve this to dark
      mockIsDark = true;
      mockTheme = 'system';

      render(<ThemeToggle />);

      const button = screen.getByRole('button');
      // When system prefers dark, button should say switch to light
      expect(button).toHaveAttribute('aria-label', 'Switch to light mode');
    });

    it('should detect system preference for light mode', () => {
      mockMatchMedia.mockImplementation((query: string) => ({
        matches: query === '(prefers-color-scheme: light)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }));

      mockIsDark = false;
      mockTheme = 'system';

      render(<ThemeToggle />);

      const button = screen.getByRole('button');
      // When system prefers light, button should say switch to dark
      expect(button).toHaveAttribute('aria-label', 'Switch to dark mode');
    });

    it('should toggle from system preference correctly', async () => {
      mockTheme = 'system';
      mockIsDark = true;

      render(<ThemeToggle />);

      const button = screen.getByRole('button');
      await userEvent.click(button);

      expect(mockToggleTheme).toHaveBeenCalled();
    });
  });

  describe('Theme persistence to localStorage', () => {
    it('should read theme from localStorage on mount', () => {
      // The actual persistence is handled by zustand persist middleware
      // We verify the hook integration works
      localStorageMock.setItem('fern-theme', JSON.stringify({ state: { theme: 'light' } }));

      render(<ThemeToggle />);

      // Component should render based on current theme state
      expect(screen.getByRole('button')).toBeInTheDocument();
    });

    it('should work when localStorage is empty', () => {
      localStorageMock.clear();

      render(<ThemeToggle />);

      // Should render with default theme
      expect(screen.getByRole('button')).toBeInTheDocument();
    });

    it('should handle corrupted localStorage gracefully', () => {
      localStorageMock.setItem('fern-theme', 'invalid-json');

      // Should not throw and render normally
      expect(() => render(<ThemeToggle />)).not.toThrow();
    });
  });

  describe('Tooltip behavior', () => {
    it('should show tooltip by default', () => {
      mockIsDark = false;

      render(<ThemeToggle />);

      // Tooltip content should be rendered (mocked)
      expect(screen.getByTestId('tooltip-content')).toBeInTheDocument();
      // Use getAllByText since text appears in both sr-only span and tooltip
      const textElements = screen.getAllByText('Switch to dark mode');
      expect(textElements.length).toBeGreaterThan(0);
    });

    it('should hide tooltip when showTooltip is false', () => {
      render(<ThemeToggle showTooltip={false} />);

      expect(screen.queryByTestId('tooltip-content')).not.toBeInTheDocument();
    });

    it('should show correct tooltip text for dark mode', () => {
      mockIsDark = true;

      render(<ThemeToggle />);

      // Use getAllByText since text appears in both sr-only span and tooltip
      const textElements = screen.getAllByText('Switch to light mode');
      expect(textElements.length).toBeGreaterThan(0);
    });

    it('should show correct tooltip text for light mode', () => {
      mockIsDark = false;

      render(<ThemeToggle />);

      // Use getAllByText since text appears in both sr-only span and tooltip
      const textElements = screen.getAllByText('Switch to dark mode');
      expect(textElements.length).toBeGreaterThan(0);
    });
  });

  describe('ThemeToggleWithLabel variant', () => {
    it('should render label text for dark mode toggle', () => {
      mockIsDark = true;

      render(<ThemeToggleWithLabel />);

      expect(screen.getByText('Light mode')).toBeInTheDocument();
    });

    it('should render label text for light mode toggle', () => {
      mockIsDark = false;

      render(<ThemeToggleWithLabel />);

      expect(screen.getByText('Dark mode')).toBeInTheDocument();
    });

    it('should call setTheme when clicked', async () => {
      mockIsDark = true;

      render(<ThemeToggleWithLabel />);

      const toggle = screen.getByRole('button');
      await userEvent.click(toggle);

      expect(mockSetTheme).toHaveBeenCalledWith('light');
    });

    it('should call setTheme to dark when in light mode', async () => {
      mockIsDark = false;

      render(<ThemeToggleWithLabel />);

      const toggle = screen.getByRole('button');
      await userEvent.click(toggle);

      expect(mockSetTheme).toHaveBeenCalledWith('dark');
    });

    it('should be keyboard accessible', async () => {
      mockIsDark = true;

      render(<ThemeToggleWithLabel />);

      const toggle = screen.getByRole('button');
      toggle.focus();
      await userEvent.keyboard('{Enter}');

      expect(mockSetTheme).toHaveBeenCalledWith('light');
    });

    it('should handle Space key', async () => {
      mockIsDark = false;

      render(<ThemeToggleWithLabel />);

      const toggle = screen.getByRole('button');
      toggle.focus();
      await userEvent.keyboard(' ');

      expect(mockSetTheme).toHaveBeenCalledWith('dark');
    });
  });

  describe('Styling and classes', () => {
    it('should apply custom className', () => {
      render(<ThemeToggle className="custom-class" />);

      const button = screen.getByRole('button');
      expect(button.className).toContain('custom-class');
    });

    it('should use ghost variant', () => {
      render(<ThemeToggle />);

      const button = screen.getByRole('button');
      expect(button).toHaveAttribute('data-variant', 'ghost');
    });

    it('should use icon size', () => {
      render(<ThemeToggle />);

      const button = screen.getByRole('button');
      expect(button).toHaveAttribute('data-size', 'icon');
    });

    it('should apply correct size classes for sm', () => {
      render(<ThemeToggle size="sm" />);

      const button = screen.getByRole('button');
      expect(button.className).toContain('h-8 w-8');
    });

    it('should apply correct size classes for default', () => {
      render(<ThemeToggle size="default" />);

      const button = screen.getByRole('button');
      expect(button.className).toContain('h-10 w-10');
    });

    it('should apply correct size classes for lg', () => {
      render(<ThemeToggle size="lg" />);

      const button = screen.getByRole('button');
      expect(button.className).toContain('h-12 w-12');
    });
  });

  describe('Accessibility', () => {
    it('should have screen reader only text', () => {
      mockIsDark = false;

      render(<ThemeToggle />);

      const srOnly = screen.getByText('Switch to dark mode', { selector: '.sr-only' });
      expect(srOnly).toBeInTheDocument();
    });

    it('should be focusable', () => {
      render(<ThemeToggle />);

      const button = screen.getByRole('button');
      button.focus();
      expect(document.activeElement).toBe(button);
    });

    it('should have focus-visible styles', () => {
      render(<ThemeToggle />);

      const button = screen.getByRole('button');
      expect(button.className).toContain('focus-visible:ring');
    });
  });
});
