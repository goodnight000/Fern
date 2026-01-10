'use client';

import * as React from 'react';
import { Plus, Check, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useDomains, useCreateDomain } from '@/hooks/use-domains';
import type { CreateDomainRequest } from '@/hooks/use-domains';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

/**
 * Predefined color options for domains
 */
const DOMAIN_COLORS = [
  { name: 'Forest', value: '#2D5A3D' },
  { name: 'Ocean', value: '#1E4A6D' },
  { name: 'Sunset', value: '#D97706' },
  { name: 'Rose', value: '#BE185D' },
  { name: 'Lavender', value: '#7C3AED' },
  { name: 'Slate', value: '#475569' },
  { name: 'Emerald', value: '#059669' },
  { name: 'Coral', value: '#F97316' },
];

/**
 * Props for the DomainSelector component
 */
export interface DomainSelectorProps {
  /** Currently selected domain ID */
  value?: string | null;
  /** Callback when domain changes */
  onChange?: (domainId: string | null) => void;
  /** Whether the selector is disabled */
  disabled?: boolean;
  /** Whether selection is clearable */
  clearable?: boolean;
  /** Whether there's a validation error */
  error?: boolean;
  /** Error message to display */
  errorMessage?: string;
  /** Additional class names */
  className?: string;
  /** ID for accessibility */
  id?: string;
}

/**
 * Folder icon for domains
 */
function FolderIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
    </svg>
  );
}

/**
 * Generate a slug from a name
 */
function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * DomainSelector Component
 *
 * A grid of domain options with color indicators.
 *
 * Features:
 * - Grid layout of available domains
 * - Color indicator for each domain
 * - Inline domain creation
 * - Loading state support
 * - Clear selection option
 * - Accessible keyboard navigation
 */
export function DomainSelector({
  value,
  onChange,
  disabled = false,
  clearable = true,
  error = false,
  errorMessage,
  className,
  id,
}: DomainSelectorProps) {
  const [isCreating, setIsCreating] = React.useState(false);
  const [newDomainName, setNewDomainName] = React.useState('');
  const [newDomainColor, setNewDomainColor] = React.useState(DOMAIN_COLORS[0]?.value ?? '#2D5A3D');
  const inputRef = React.useRef<HTMLInputElement>(null);

  // Fetch domains
  const { data: domains = [], isLoading } = useDomains();

  // Create domain mutation
  const createDomainMutation = useCreateDomain({
    onSuccess: (newDomain) => {
      onChange?.(newDomain.id);
      setIsCreating(false);
      setNewDomainName('');
      setNewDomainColor(DOMAIN_COLORS[0]?.value ?? '#2D5A3D');
    },
  });

  const handleSelect = (domainId: string | null) => {
    if (!disabled && onChange) {
      onChange(domainId);
    }
  };

  const handleCreateClick = () => {
    setIsCreating(true);
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  const handleCancelCreate = () => {
    setIsCreating(false);
    setNewDomainName('');
    setNewDomainColor(DOMAIN_COLORS[0]?.value ?? '#2D5A3D');
  };

  const handleCreateDomain = () => {
    if (!newDomainName.trim()) return;

    const request: CreateDomainRequest = {
      name: newDomainName.trim(),
      slug: generateSlug(newDomainName.trim()),
      color: newDomainColor,
    };

    createDomainMutation.mutate(request);
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      handleCreateDomain();
    } else if (event.key === 'Escape') {
      handleCancelCreate();
    }
  };

  if (isLoading) {
    return (
      <div className={cn('w-full', className)}>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-20 rounded-lg bg-surface-secondary animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={cn('w-full', className)}>
      <div
        id={id}
        role="radiogroup"
        aria-label="Select domain"
        aria-invalid={error}
        aria-describedby={error && errorMessage ? `${id}-error` : undefined}
        className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3"
      >
        {/* Clear selection option */}
        {clearable && (
          <button
            type="button"
            role="radio"
            aria-checked={!value}
            onClick={() => handleSelect(null)}
            disabled={disabled}
            className={cn(
              'relative flex flex-col items-center justify-center p-4',
              'rounded-lg border-2 transition-all duration-200',
              'focus-visible:outline-none focus-visible:ring-2',
              'focus-visible:ring-accent-primary focus-visible:ring-offset-2',
              'focus-visible:ring-offset-bg-base',
              disabled && 'opacity-50 cursor-not-allowed',
              !disabled && 'cursor-pointer',
              !value
                ? 'border-accent-primary bg-accent-primary-muted'
                : 'border-border-default bg-bg-surface hover:border-border-interactive'
            )}
          >
            <X className={cn('w-5 h-5 mb-1', !value ? 'text-accent-primary' : 'text-text-muted')} aria-hidden="true" />
            <span className={cn('text-sm font-medium', !value ? 'text-text-primary' : 'text-text-muted')}>
              No Domain
            </span>
            {!value && (
              <div className="absolute top-2 right-2" aria-hidden="true">
                <Check className="w-4 h-4 text-accent-primary" aria-hidden="true" />
              </div>
            )}
          </button>
        )}

        {/* Domain options */}
        {domains.map((domain) => {
          const isSelected = value === domain.id;

          return (
            <button
              key={domain.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => handleSelect(domain.id)}
              disabled={disabled}
              className={cn(
                'relative flex flex-col items-center justify-center p-4',
                'rounded-lg border-2 transition-all duration-200',
                'focus-visible:outline-none focus-visible:ring-2',
                'focus-visible:ring-accent-primary focus-visible:ring-offset-2',
                'focus-visible:ring-offset-bg-base',
                disabled && 'opacity-50 cursor-not-allowed',
                !disabled && 'cursor-pointer',
                isSelected
                  ? 'border-accent-primary shadow-md'
                  : 'border-border-default bg-bg-surface hover:border-border-interactive hover:shadow-sm'
              )}
              style={{
                backgroundColor: isSelected ? `${domain.color}15` : undefined,
                borderColor: isSelected ? domain.color : undefined,
              }}
            >
              {/* Color indicator */}
              <div
                className="w-8 h-8 rounded-full mb-2 flex items-center justify-center"
                style={{ backgroundColor: domain.color }}
              >
                <FolderIcon className="w-4 h-4 text-white" />
              </div>

              {/* Domain name */}
              <span className="text-sm font-medium text-text-primary truncate w-full text-center">
                {domain.name}
              </span>

              {/* Selection indicator */}
              {isSelected && (
                <div
                  className="absolute top-2 right-2 w-5 h-5 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: domain.color }}
                  aria-hidden="true"
                >
                  <Check className="w-3 h-3 text-white" aria-hidden="true" />
                </div>
              )}
            </button>
          );
        })}

        {/* Create new domain button/form */}
        {isCreating ? (
          <div className="col-span-2 sm:col-span-3 md:col-span-4 p-4 rounded-lg border-2 border-dashed border-accent-primary bg-accent-primary-muted/30">
            <div className="space-y-3">
              {/* Name input */}
              <div>
                <Input
                  ref={inputRef}
                  type="text"
                  placeholder="Domain name..."
                  value={newDomainName}
                  onChange={(e) => setNewDomainName(e.target.value)}
                  onKeyDown={handleKeyDown}
                  disabled={createDomainMutation.isPending}
                  className="w-full"
                />
              </div>

              {/* Color picker */}
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm text-text-secondary">Color:</span>
                {DOMAIN_COLORS.map((color) => (
                  <button
                    key={color.value}
                    type="button"
                    onClick={() => setNewDomainColor(color.value)}
                    className={cn(
                      'w-6 h-6 rounded-full transition-all',
                      'focus-visible:outline-none focus-visible:ring-2',
                      'focus-visible:ring-accent-primary focus-visible:ring-offset-2',
                      newDomainColor === color.value && 'ring-2 ring-offset-2 ring-text-primary'
                    )}
                    style={{ backgroundColor: color.value }}
                    aria-label={`Select ${color.name} color`}
                    title={color.name}
                  />
                ))}
              </div>

              {/* Action buttons */}
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  onClick={handleCreateDomain}
                  disabled={!newDomainName.trim() || createDomainMutation.isPending}
                  loading={createDomainMutation.isPending}
                >
                  Create
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleCancelCreate}
                  disabled={createDomainMutation.isPending}
                >
                  Cancel
                </Button>
              </div>

              {/* Error message */}
              {createDomainMutation.isError && (
                <p className="text-sm text-error-text">
                  {createDomainMutation.error.message}
                </p>
              )}
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleCreateClick}
            disabled={disabled}
            className={cn(
              'flex flex-col items-center justify-center p-4',
              'rounded-lg border-2 border-dashed transition-all duration-200',
              'focus-visible:outline-none focus-visible:ring-2',
              'focus-visible:ring-accent-primary focus-visible:ring-offset-2',
              'focus-visible:ring-offset-bg-base',
              disabled && 'opacity-50 cursor-not-allowed',
              !disabled && 'cursor-pointer',
              'border-border-default bg-bg-surface/50',
              !disabled && 'hover:border-accent-primary hover:bg-accent-primary-muted/30'
            )}
          >
            <Plus className="w-5 h-5 mb-1 text-text-muted" aria-hidden="true" />
            <span className="text-sm font-medium text-text-muted">
              New Domain
            </span>
          </button>
        )}
      </div>

      {/* Error message */}
      {error && errorMessage && (
        <p
          id={`${id}-error`}
          className="mt-2 text-sm text-error-text"
          role="alert"
        >
          {errorMessage}
        </p>
      )}
    </div>
  );
}

DomainSelector.displayName = 'DomainSelector';

export default DomainSelector;
