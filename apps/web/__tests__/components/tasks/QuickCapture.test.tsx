/**
 * Unit tests for QuickCapture component
 *
 * Tests cover:
 * - Empty input shows error on submit
 * - Valid input submits correctly
 * - Dopamine shortcuts work (!r, !g, !q, !d)
 * - Max length validation works
 * - Character count displays near limit
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QuickCapture } from '@/components/tasks/QuickCapture';

// Mock the hooks
const mockMutate = vi.fn();
const mockMutateAsync = vi.fn();

vi.mock('@/hooks/use-tasks', () => ({
  useCreateTask: vi.fn(({ onSuccess, onError } = {}) => ({
    mutate: (data: unknown) => {
      mockMutate(data);
      // Simulate success callback
      if (onSuccess) {
        onSuccess({ id: 'new-task-123', title: (data as { title: string }).title });
      }
    },
    mutateAsync: mockMutateAsync,
    isPending: false,
    isError: false,
    error: null,
  })),
}));

vi.mock('@/hooks/use-keyboard-shortcut', () => ({
  useKeyboardShortcut: vi.fn(),
}));

vi.mock('@/hooks/use-toast', () => ({
  toast: vi.fn(),
}));

import { toast } from '@/hooks/use-toast';
import { useCreateTask } from '@/hooks/use-tasks';

// Mock cn utility
vi.mock('@/lib/utils', () => ({
  cn: (...args: unknown[]) =>
    args
      .flat()
      .filter((x) => typeof x === 'string')
      .join(' '),
}));

// Mock lucide-react icons
vi.mock('lucide-react', () => ({
  Plus: () => <span data-testid="plus-icon">+</span>,
  Loader2: () => <span data-testid="loader-icon">Loading...</span>,
  Sparkles: () => <span data-testid="sparkles-icon">Sparkles</span>,
  Zap: () => <span data-testid="zap-icon">Zap</span>,
  Target: () => <span data-testid="target-icon">Target</span>,
  Brain: () => <span data-testid="brain-icon">Brain</span>,
}));

describe('QuickCapture', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('Empty input validation', () => {
    it('should show error on submit when input is empty', async () => {
      render(<QuickCapture />);

      const form = document.querySelector('form');
      fireEvent.submit(form!);

      await waitFor(() => {
        expect(toast).toHaveBeenCalledWith(
          expect.objectContaining({
            title: 'Task title required',
            variant: 'destructive',
          })
        );
      });
    });

    it('should show error when input only contains whitespace', async () => {
      render(<QuickCapture />);

      const input = screen.getByRole('textbox');
      await userEvent.type(input, '   ');

      const form = document.querySelector('form');
      fireEvent.submit(form!);

      await waitFor(() => {
        expect(toast).toHaveBeenCalledWith(
          expect.objectContaining({
            title: 'Task title required',
          })
        );
      });
    });

    it('should not call createTask mutation when empty', async () => {
      render(<QuickCapture />);

      const form = document.querySelector('form');
      fireEvent.submit(form!);

      expect(mockMutate).not.toHaveBeenCalled();
    });

    it('should display validation error message', async () => {
      render(<QuickCapture />);

      const form = document.querySelector('form');
      fireEvent.submit(form!);

      await waitFor(() => {
        const errorMessage = screen.getByRole('alert');
        expect(errorMessage).toHaveTextContent('Please enter a task title');
      });
    });

    it('should set aria-invalid on input when validation fails', async () => {
      render(<QuickCapture />);

      const input = screen.getByRole('textbox');
      const form = document.querySelector('form');
      fireEvent.submit(form!);

      await waitFor(() => {
        expect(input).toHaveAttribute('aria-invalid', 'true');
      });
    });
  });

  describe('Valid input submission', () => {
    it('should submit valid input correctly', async () => {
      render(<QuickCapture />);

      const input = screen.getByRole('textbox');
      await userEvent.type(input, 'Complete quarterly report');
      await userEvent.keyboard('{Enter}');

      expect(mockMutate).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Complete quarterly report',
        })
      );
    });

    it('should clear input after successful submission', async () => {
      render(<QuickCapture />);

      const input = screen.getByRole('textbox');
      await userEvent.type(input, 'Test task');
      await userEvent.keyboard('{Enter}');

      await waitFor(() => {
        expect(input).toHaveValue('');
      });
    });

    it('should show success toast after submission', async () => {
      render(<QuickCapture />);

      const input = screen.getByRole('textbox');
      await userEvent.type(input, 'New task');
      await userEvent.keyboard('{Enter}');

      await waitFor(() => {
        expect(toast).toHaveBeenCalledWith(
          expect.objectContaining({
            title: 'Task created',
            variant: 'success',
          })
        );
      });
    });

    it('should call onTaskCreated callback after successful submission', async () => {
      const handleTaskCreated = vi.fn();
      render(<QuickCapture onTaskCreated={handleTaskCreated} />);

      const input = screen.getByRole('textbox');
      await userEvent.type(input, 'Callback test');
      await userEvent.keyboard('{Enter}');

      await waitFor(() => {
        expect(handleTaskCreated).toHaveBeenCalledWith('new-task-123');
      });
    });

    it('should trim whitespace from task title', async () => {
      render(<QuickCapture />);

      const input = screen.getByRole('textbox');
      await userEvent.type(input, '  Trimmed task title  ');
      await userEvent.keyboard('{Enter}');

      expect(mockMutate).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Trimmed task title',
        })
      );
    });

    it('should include defaultScheduledDate when provided', async () => {
      render(<QuickCapture defaultScheduledDate="2024-01-15" />);

      const input = screen.getByRole('textbox');
      await userEvent.type(input, 'Scheduled task');
      await userEvent.keyboard('{Enter}');

      expect(mockMutate).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Scheduled task',
          scheduled_date: '2024-01-15',
        })
      );
    });

    it('should submit on Add button click', async () => {
      render(<QuickCapture />);

      const input = screen.getByRole('textbox');
      await userEvent.type(input, 'Button submit test');

      // Button should appear when there's content
      const addButton = screen.getByRole('button', { name: /create task/i });
      await userEvent.click(addButton);

      expect(mockMutate).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Button submit test',
        })
      );
    });
  });

  describe('Dopamine shortcuts', () => {
    // Helper to find the tag indicator element (not the shortcut hint)
    const getTagIndicator = () => document.querySelector('[class*="animate-scale-in"]');

    it('should detect !r shortcut for rewarding tag', async () => {
      render(<QuickCapture showShortcutHint={false} />);

      const input = screen.getByRole('textbox');
      fireEvent.change(input, { target: { value: '!r Complete fun project' } });

      // Should show rewarding tag indicator
      await waitFor(() => {
        expect(screen.getByText('Rewarding')).toBeInTheDocument();
      });
    });

    it('should detect !g shortcut for grind tag', async () => {
      render(<QuickCapture showShortcutHint={false} />);

      const input = screen.getByRole('textbox');
      fireEvent.change(input, { target: { value: '!g Tedious but necessary task' } });

      await waitFor(() => {
        expect(screen.getByText('Grind')).toBeInTheDocument();
      });
    });

    it('should detect !q shortcut for quick_win tag', async () => {
      render(<QuickCapture showShortcutHint={false} />);

      const input = screen.getByRole('textbox');
      fireEvent.change(input, { target: { value: '!q Small easy task' } });

      await waitFor(() => {
        expect(screen.getByText('Quick Win')).toBeInTheDocument();
      });
    });

    it('should detect !d shortcut for deep_work tag', async () => {
      render(<QuickCapture showShortcutHint={false} />);

      const input = screen.getByRole('textbox');
      fireEvent.change(input, { target: { value: '!d Focused programming session' } });

      await waitFor(() => {
        expect(screen.getByText('Deep Work')).toBeInTheDocument();
      });
    });

    it('should detect shortcut at end of input', async () => {
      render(<QuickCapture showShortcutHint={false} />);

      const input = screen.getByRole('textbox');
      fireEvent.change(input, { target: { value: 'Review pull requests !d' } });

      await waitFor(() => {
        expect(screen.getByText('Deep Work')).toBeInTheDocument();
      });
    });

    it('should not detect shortcut without space separator', async () => {
      render(<QuickCapture showShortcutHint={false} />);

      const input = screen.getByRole('textbox');
      fireEvent.change(input, { target: { value: '!rNoSpace task' } });

      // Look for the tag indicator specifically (not the shortcut hint)
      const tagIndicator = getTagIndicator();
      expect(tagIndicator).not.toBeInTheDocument();
    });

    it('should strip shortcut from submitted title', async () => {
      render(<QuickCapture showShortcutHint={false} />);

      const input = screen.getByRole('textbox');
      fireEvent.change(input, { target: { value: '!r Fun task' } });

      const form = document.querySelector('form');
      fireEvent.submit(form!);

      expect(mockMutate).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Fun task',
        })
      );
    });

    it('should not detect shortcut in middle of text', async () => {
      render(<QuickCapture showShortcutHint={false} />);

      const input = screen.getByRole('textbox');
      fireEvent.change(input, { target: { value: 'Task with !r in middle' } });

      // Should not show tag since it's not at start or end
      // Look for the tag indicator specifically (not the shortcut hint)
      const tagIndicator = getTagIndicator();
      expect(tagIndicator).not.toBeInTheDocument();
    });

    it('should update detected tag when input changes', async () => {
      render(<QuickCapture showShortcutHint={false} />);

      const input = screen.getByRole('textbox');

      // Type rewarding shortcut
      fireEvent.change(input, { target: { value: '!r Task' } });
      await waitFor(() => {
        expect(screen.getByText('Rewarding')).toBeInTheDocument();
      });

      // Clear and type grind shortcut
      fireEvent.change(input, { target: { value: '!g Task' } });
      await waitFor(() => {
        expect(screen.getByText('Grind')).toBeInTheDocument();
        expect(screen.queryByText('Rewarding')).not.toBeInTheDocument();
      });
    });

    it('should clear detected tag when shortcut is removed', async () => {
      render(<QuickCapture showShortcutHint={false} />);

      const input = screen.getByRole('textbox');

      fireEvent.change(input, { target: { value: '!r Task' } });
      await waitFor(() => {
        expect(screen.getByText('Rewarding')).toBeInTheDocument();
      });

      fireEvent.change(input, { target: { value: 'Plain task' } });
      await waitFor(() => {
        expect(screen.queryByText('Rewarding')).not.toBeInTheDocument();
      });
    });
  });

  describe('Max length validation', () => {
    const MAX_LENGTH = 500;

    it('should allow text up to max length', async () => {
      render(<QuickCapture />);

      const input = screen.getByRole('textbox');
      const validText = 'a'.repeat(MAX_LENGTH);
      fireEvent.change(input, { target: { value: validText } });

      // Should not show error
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });

    it('should show error when text exceeds max length', async () => {
      render(<QuickCapture />);

      const input = screen.getByRole('textbox');
      const tooLongText = 'a'.repeat(MAX_LENGTH + 10);
      fireEvent.change(input, { target: { value: tooLongText } });

      await waitFor(() => {
        expect(screen.getByRole('alert')).toHaveTextContent(
          `Title must be ${MAX_LENGTH} characters or less`
        );
      });
    });

    it('should prevent submission when over max length', async () => {
      render(<QuickCapture />);

      const input = screen.getByRole('textbox');
      const tooLongText = 'a'.repeat(MAX_LENGTH + 10);
      fireEvent.change(input, { target: { value: tooLongText } });

      const form = document.querySelector('form');
      fireEvent.submit(form!);

      expect(mockMutate).not.toHaveBeenCalled();
    });

    it('should show toast error for max length violation', async () => {
      render(<QuickCapture />);

      const input = screen.getByRole('textbox');
      const tooLongText = 'a'.repeat(MAX_LENGTH + 10);
      fireEvent.change(input, { target: { value: tooLongText } });

      const form = document.querySelector('form');
      fireEvent.submit(form!);

      await waitFor(() => {
        expect(toast).toHaveBeenCalledWith(
          expect.objectContaining({
            title: 'Title too long',
            variant: 'destructive',
          })
        );
      });
    });

    it('should clear error when text is shortened below limit', async () => {
      render(<QuickCapture />);

      const input = screen.getByRole('textbox');

      // Type too much
      const tooLongText = 'a'.repeat(MAX_LENGTH + 10);
      fireEvent.change(input, { target: { value: tooLongText } });

      // Verify error shows
      await waitFor(() => {
        expect(screen.getByRole('alert')).toBeInTheDocument();
      });

      // Shorten the text
      fireEvent.change(input, { target: { value: 'Short valid text' } });

      // Error should be gone
      await waitFor(() => {
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
      });
    });
  });

  describe('Character count display', () => {
    const WARNING_THRESHOLD = 450;
    const MAX_LENGTH = 500;

    it('should not show character count for short text', async () => {
      render(<QuickCapture />);

      const input = screen.getByRole('textbox');
      fireEvent.change(input, { target: { value: 'Short task' } });

      expect(screen.queryByText(/^\d+$/)).not.toBeInTheDocument();
    });

    it('should show character count when approaching limit', async () => {
      render(<QuickCapture />);

      const input = screen.getByRole('textbox');
      const nearLimitText = 'a'.repeat(WARNING_THRESHOLD + 10);
      fireEvent.change(input, { target: { value: nearLimitText } });

      // Should show remaining characters
      await waitFor(() => {
        const remaining = MAX_LENGTH - nearLimitText.length;
        expect(screen.getByText(String(remaining))).toBeInTheDocument();
      });
    });

    it('should show negative count when over limit', async () => {
      render(<QuickCapture />);

      const input = screen.getByRole('textbox');
      const overLimitText = 'a'.repeat(MAX_LENGTH + 5);
      // Use paste for faster typing of large content
      await userEvent.click(input);
      fireEvent.change(input, { target: { value: overLimitText } });

      // Wait for state update and find negative character count
      await waitFor(() => {
        const charCountElement = document.querySelector('[id="quick-capture-char-count"]');
        expect(charCountElement).toBeInTheDocument();
        expect(charCountElement?.textContent).toBe('-5');
      });
    });

    it('should apply error styling when over limit', async () => {
      render(<QuickCapture />);

      const input = screen.getByRole('textbox');
      const overLimitText = 'a'.repeat(MAX_LENGTH + 5);
      // Use change event for faster testing
      await userEvent.click(input);
      fireEvent.change(input, { target: { value: overLimitText } });

      await waitFor(() => {
        const charCountElement = document.querySelector('[id="quick-capture-char-count"]');
        expect(charCountElement).toBeInTheDocument();
        expect(charCountElement?.className).toContain('text-red');
      });
    });

    it('should update character count in real-time', async () => {
      render(<QuickCapture />);

      const input = screen.getByRole('textbox');

      // Set to warning threshold
      const text = 'a'.repeat(WARNING_THRESHOLD);
      fireEvent.change(input, { target: { value: text } });

      await waitFor(() => {
        expect(screen.getByText(String(MAX_LENGTH - text.length))).toBeInTheDocument();
      });

      // Add more characters
      fireEvent.change(input, { target: { value: text + 'bbbbb' } });
      await waitFor(() => {
        expect(screen.getByText(String(MAX_LENGTH - text.length - 5))).toBeInTheDocument();
      });
    });

    it('should have aria-live on character count for accessibility', async () => {
      render(<QuickCapture />);

      const input = screen.getByRole('textbox');
      const nearLimitText = 'a'.repeat(WARNING_THRESHOLD + 10);
      fireEvent.change(input, { target: { value: nearLimitText } });

      await waitFor(() => {
        const charCount = document.querySelector('[aria-live="polite"]');
        expect(charCount).toBeInTheDocument();
      });
    });

    it('should account for shortcut when calculating length', async () => {
      render(<QuickCapture />);

      const input = screen.getByRole('textbox');
      // !r = 2 chars + space = 3 chars, but title parsing removes them
      const textAfterShortcut = 'a'.repeat(WARNING_THRESHOLD);
      fireEvent.change(input, { target: { value: `!r ${textAfterShortcut}` } });

      // Character count should only count the actual title, not the shortcut
      await waitFor(() => {
        const remaining = MAX_LENGTH - textAfterShortcut.length;
        expect(screen.getByText(String(remaining))).toBeInTheDocument();
      });
    });
  });

  describe('Input focus behavior', () => {
    it('should focus input when autoFocus is true', () => {
      render(<QuickCapture autoFocus />);

      const input = screen.getByRole('textbox');
      expect(document.activeElement).toBe(input);
    });

    it('should not focus input by default', () => {
      render(<QuickCapture />);

      const input = screen.getByRole('textbox');
      expect(document.activeElement).not.toBe(input);
    });

    it('should show shortcut hints when focused', async () => {
      render(<QuickCapture showShortcutHint />);

      const input = screen.getByRole('textbox');
      await userEvent.click(input);

      expect(screen.getByText('Shortcuts:')).toBeInTheDocument();
      expect(screen.getByText('!r')).toBeInTheDocument();
      expect(screen.getByText('!g')).toBeInTheDocument();
      expect(screen.getByText('!q')).toBeInTheDocument();
      expect(screen.getByText('!d')).toBeInTheDocument();
    });

    it('should hide shortcut hints when not focused', async () => {
      render(<QuickCapture showShortcutHint />);

      expect(screen.queryByText('Shortcuts:')).not.toBeInTheDocument();
    });
  });

  describe('Placeholder text', () => {
    it('should show default placeholder', () => {
      render(<QuickCapture />);

      const input = screen.getByRole('textbox');
      expect(input).toHaveAttribute('placeholder', expect.stringContaining('Add a task'));
    });

    it('should show custom placeholder', () => {
      render(<QuickCapture placeholder="What needs to be done?" />);

      const input = screen.getByRole('textbox');
      expect(input).toHaveAttribute('placeholder', expect.stringContaining('What needs to be done?'));
    });

    it('should include keyboard hint in placeholder when showShortcutHint is true', () => {
      render(<QuickCapture showShortcutHint />);

      const input = screen.getByRole('textbox');
      expect(input).toHaveAttribute('placeholder', expect.stringContaining('Press N'));
    });
  });

  describe('Accessibility', () => {
    it('should have proper label for screen readers', () => {
      render(<QuickCapture />);

      const label = screen.getByText(/Quick capture task input/i);
      expect(label).toHaveClass('sr-only');
    });

    it('should have aria-describedby for hints and errors', async () => {
      render(<QuickCapture showShortcutHint />);

      const input = screen.getByRole('textbox');

      // Focus to show hints
      await userEvent.click(input);

      expect(input).toHaveAttribute('aria-describedby');
    });

    it('should have accessible button for submit', async () => {
      render(<QuickCapture />);

      const input = screen.getByRole('textbox');
      await userEvent.type(input, 'Task');

      const addButton = screen.getByRole('button', { name: /create task/i });
      expect(addButton).toBeInTheDocument();
    });
  });
});
