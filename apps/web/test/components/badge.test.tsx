import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Badge } from '@/components/ui/badge';

describe('Badge Component', () => {
  describe('Rendering', () => {
    it('should render with children text', () => {
      render(<Badge>Label</Badge>);

      expect(screen.getByText('Label')).toBeInTheDocument();
    });

    it('should render as a div element', () => {
      render(<Badge>Label</Badge>);

      const badge = screen.getByText('Label');
      expect(badge.tagName).toBe('DIV');
    });

    it('should accept and apply className', () => {
      render(<Badge className="custom-class">Label</Badge>);

      const badge = screen.getByText('Label');
      expect(badge).toHaveClass('custom-class');
    });

    it('should have base badge styles', () => {
      render(<Badge>Label</Badge>);

      const badge = screen.getByText('Label');
      expect(badge).toHaveClass('inline-flex');
      expect(badge).toHaveClass('rounded-full');
      expect(badge).toHaveClass('text-xs');
      expect(badge).toHaveClass('font-semibold');
    });
  });

  describe('Default Variants', () => {
    it('should render with default variant', () => {
      render(<Badge>Default</Badge>);

      const badge = screen.getByText('Default');
      expect(badge).toHaveClass('bg-primary');
    });

    it('should render with secondary variant', () => {
      render(<Badge variant="secondary">Secondary</Badge>);

      const badge = screen.getByText('Secondary');
      expect(badge).toHaveClass('bg-secondary');
    });

    it('should render with destructive variant', () => {
      render(<Badge variant="destructive">Destructive</Badge>);

      const badge = screen.getByText('Destructive');
      expect(badge).toHaveClass('bg-destructive');
    });

    it('should render with outline variant', () => {
      render(<Badge variant="outline">Outline</Badge>);

      const badge = screen.getByText('Outline');
      expect(badge).toHaveClass('text-foreground');
    });
  });

  describe('Signal/Noise Variants', () => {
    it('should render signal badge', () => {
      render(<Badge variant="signal">Signal</Badge>);

      const badge = screen.getByText('Signal');
      expect(badge).toHaveClass('bg-emerald-500');
      expect(badge).toHaveClass('text-white');
    });

    it('should render noise badge', () => {
      render(<Badge variant="noise">Noise</Badge>);

      const badge = screen.getByText('Noise');
      expect(badge).toHaveClass('bg-slate-400');
      expect(badge).toHaveClass('text-white');
    });

    it('should have hover state for signal', () => {
      render(<Badge variant="signal">Signal</Badge>);

      const badge = screen.getByText('Signal');
      expect(badge).toHaveClass('hover:bg-emerald-600');
    });

    it('should have hover state for noise', () => {
      render(<Badge variant="noise">Noise</Badge>);

      const badge = screen.getByText('Noise');
      expect(badge).toHaveClass('hover:bg-slate-500');
    });
  });

  describe('Dopamine Tag Variants', () => {
    it('should render rewarding badge', () => {
      render(<Badge variant="rewarding">Rewarding</Badge>);

      const badge = screen.getByText('Rewarding');
      expect(badge).toHaveClass('bg-emerald-500');
      expect(badge).toHaveClass('text-white');
    });

    it('should render grind badge', () => {
      render(<Badge variant="grind">Grind</Badge>);

      const badge = screen.getByText('Grind');
      expect(badge).toHaveClass('bg-amber-500');
      expect(badge).toHaveClass('text-black');
    });

    it('should render quick-win badge', () => {
      render(<Badge variant="quick-win">Quick Win</Badge>);

      const badge = screen.getByText('Quick Win');
      expect(badge).toHaveClass('bg-blue-500');
      expect(badge).toHaveClass('text-white');
    });

    it('should render deep-work badge', () => {
      render(<Badge variant="deep-work">Deep Work</Badge>);

      const badge = screen.getByText('Deep Work');
      expect(badge).toHaveClass('bg-purple-500');
      expect(badge).toHaveClass('text-white');
    });
  });

  describe('Dopamine Tag Hover States', () => {
    it('should have hover state for rewarding', () => {
      render(<Badge variant="rewarding">Rewarding</Badge>);

      const badge = screen.getByText('Rewarding');
      expect(badge).toHaveClass('hover:bg-emerald-600');
    });

    it('should have hover state for grind', () => {
      render(<Badge variant="grind">Grind</Badge>);

      const badge = screen.getByText('Grind');
      expect(badge).toHaveClass('hover:bg-amber-600');
    });

    it('should have hover state for quick-win', () => {
      render(<Badge variant="quick-win">Quick Win</Badge>);

      const badge = screen.getByText('Quick Win');
      expect(badge).toHaveClass('hover:bg-blue-600');
    });

    it('should have hover state for deep-work', () => {
      render(<Badge variant="deep-work">Deep Work</Badge>);

      const badge = screen.getByText('Deep Work');
      expect(badge).toHaveClass('hover:bg-purple-600');
    });
  });

  describe('Dark Mode Support', () => {
    it('should have dark mode styles for signal', () => {
      render(<Badge variant="signal">Signal</Badge>);

      const badge = screen.getByText('Signal');
      expect(badge).toHaveClass('dark:bg-emerald-600');
      expect(badge).toHaveClass('dark:hover:bg-emerald-700');
    });

    it('should have dark mode styles for noise', () => {
      render(<Badge variant="noise">Noise</Badge>);

      const badge = screen.getByText('Noise');
      expect(badge).toHaveClass('dark:bg-slate-600');
      expect(badge).toHaveClass('dark:hover:bg-slate-700');
    });

    it('should have dark mode styles for dopamine tags', () => {
      render(<Badge variant="deep-work">Deep Work</Badge>);

      const badge = screen.getByText('Deep Work');
      expect(badge).toHaveClass('dark:bg-purple-600');
      expect(badge).toHaveClass('dark:hover:bg-purple-700');
    });
  });

  describe('Use Cases', () => {
    it('should render task classification badge', () => {
      const taskClassification = 'signal';

      render(<Badge variant={taskClassification}>High Priority</Badge>);

      const badge = screen.getByText('High Priority');
      expect(badge).toHaveClass('bg-emerald-500');
    });

    it('should render multiple badges together', () => {
      render(
        <div data-testid="badge-container">
          <Badge variant="signal">Signal</Badge>
          <Badge variant="rewarding">Rewarding</Badge>
        </div>
      );

      expect(screen.getByText('Signal')).toBeInTheDocument();
      expect(screen.getByText('Rewarding')).toBeInTheDocument();
    });

    it('should render goal horizon badge', () => {
      render(<Badge variant="secondary">Weekly</Badge>);

      const badge = screen.getByText('Weekly');
      expect(badge).toHaveClass('bg-secondary');
    });
  });

  describe('Accessibility', () => {
    it('should have focus ring styles', () => {
      render(<Badge>Accessible</Badge>);

      const badge = screen.getByText('Accessible');
      expect(badge).toHaveClass('focus:outline-none');
      expect(badge).toHaveClass('focus:ring-2');
    });

    it('should be accessible as static text', () => {
      render(<Badge>Status</Badge>);

      const badge = screen.getByText('Status');
      expect(badge).toBeVisible();
    });
  });

  describe('Additional Props', () => {
    it('should pass through additional HTML attributes', () => {
      render(
        <Badge data-testid="custom-badge" title="Status Badge">
          Status
        </Badge>
      );

      const badge = screen.getByTestId('custom-badge');
      expect(badge).toHaveAttribute('title', 'Status Badge');
    });

    it('should support onClick handler', () => {
      const handleClick = vi.fn();

      render(<Badge onClick={handleClick}>Clickable</Badge>);

      const badge = screen.getByText('Clickable');
      badge.click();

      expect(handleClick).toHaveBeenCalledTimes(1);
    });
  });

  describe('Fern Domain-Specific Usage', () => {
    it('should correctly display signal classification', () => {
      render(<Badge variant="signal">Signal Task</Badge>);

      const badge = screen.getByText('Signal Task');
      expect(badge).toHaveClass('bg-emerald-500');
    });

    it('should correctly display noise classification', () => {
      render(<Badge variant="noise">Noise Task</Badge>);

      const badge = screen.getByText('Noise Task');
      expect(badge).toHaveClass('bg-slate-400');
    });

    it('should display all dopamine tag types', () => {
      const dopamineTags = [
        { variant: 'rewarding' as const, label: 'Rewarding' },
        { variant: 'grind' as const, label: 'Grind' },
        { variant: 'quick-win' as const, label: 'Quick Win' },
        { variant: 'deep-work' as const, label: 'Deep Work' },
      ];

      dopamineTags.forEach(({ variant, label }) => {
        const { unmount } = render(<Badge variant={variant}>{label}</Badge>);
        expect(screen.getByText(label)).toBeInTheDocument();
        unmount();
      });
    });
  });
});

// Import vi for the onClick test
import { vi } from 'vitest';
