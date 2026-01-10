'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

/**
 * Step configuration for the wizard
 */
export interface WizardStep {
  /** Unique identifier for the step */
  id: string;
  /** Display label for the step */
  label: string;
  /** Optional description */
  description?: string;
}

/**
 * Props for the WizardProgress component
 */
export interface WizardProgressProps {
  /** Array of steps in the wizard */
  steps: WizardStep[];
  /** Index of the current step (0-based) */
  currentStep: number;
  /** Callback when a step is clicked (only for completed steps) */
  onStepClick?: (stepIndex: number) => void;
  /** Additional class names */
  className?: string;
}

/**
 * Check icon for completed steps
 */
function CheckIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

/**
 * WizardProgress Component
 *
 * A visual step indicator for multi-step wizards.
 *
 * Features:
 * - Circles connected by lines showing progress
 * - Current step highlighted
 * - Completed steps show checkmark
 * - Upcoming steps shown in muted style
 * - Animated transitions between states
 * - Click navigation to completed steps
 * - Accessible keyboard navigation
 * - Responsive design
 */
export function WizardProgress({
  steps,
  currentStep,
  onStepClick,
  className,
}: WizardProgressProps) {
  const getStepStatus = (index: number): 'completed' | 'current' | 'upcoming' => {
    if (index < currentStep) return 'completed';
    if (index === currentStep) return 'current';
    return 'upcoming';
  };

  const handleStepClick = (index: number) => {
    // Only allow clicking on completed steps
    if (index < currentStep && onStepClick) {
      onStepClick(index);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent, index: number) => {
    if ((event.key === 'Enter' || event.key === ' ') && index < currentStep && onStepClick) {
      event.preventDefault();
      onStepClick(index);
    }
  };

  return (
    <nav
      aria-label="Progress"
      className={cn('w-full', className)}
    >
      <ol className="flex items-center justify-between">
        {steps.map((step, index) => {
          const status = getStepStatus(index);
          const isClickable = index < currentStep && !!onStepClick;
          const isLast = index === steps.length - 1;

          return (
            <li
              key={step.id}
              className={cn(
                'relative flex flex-col items-center',
                !isLast && 'flex-1'
              )}
            >
              {/* Connector line */}
              {!isLast && (
                <div
                  className={cn(
                    'absolute top-4 left-[calc(50%+20px)] right-[calc(-50%+20px)]',
                    'h-0.5 transition-all duration-300'
                  )}
                  aria-hidden="true"
                >
                  {/* Background line */}
                  <div className="absolute inset-0 bg-border-default" />
                  {/* Progress line */}
                  <div
                    className={cn(
                      'absolute inset-y-0 left-0 bg-accent-primary transition-all duration-500 ease-out',
                      status === 'completed' ? 'right-0' : 'right-full'
                    )}
                  />
                </div>
              )}

              {/* Step indicator */}
              <div
                role={isClickable ? 'button' : undefined}
                tabIndex={isClickable ? 0 : -1}
                onClick={() => handleStepClick(index)}
                onKeyDown={(e) => handleKeyDown(e, index)}
                className={cn(
                  'relative z-10 flex items-center justify-center',
                  'w-8 h-8 rounded-full',
                  'border-2 transition-all duration-300',
                  // Completed state
                  status === 'completed' && [
                    'bg-accent-primary border-accent-primary',
                    'text-white',
                    isClickable && 'cursor-pointer hover:bg-accent-primary-hover',
                  ],
                  // Current state
                  status === 'current' && [
                    'bg-bg-surface border-accent-primary',
                    'text-accent-primary',
                    'ring-4 ring-accent-primary/20',
                  ],
                  // Upcoming state
                  status === 'upcoming' && [
                    'bg-bg-surface border-border-default',
                    'text-text-muted',
                  ],
                  // Focus styles for completed steps
                  isClickable && [
                    'focus-visible:outline-none focus-visible:ring-2',
                    'focus-visible:ring-accent-primary focus-visible:ring-offset-2',
                    'focus-visible:ring-offset-bg-base',
                  ]
                )}
                aria-current={status === 'current' ? 'step' : undefined}
                aria-label={`${step.label}${status === 'completed' ? ' (completed)' : status === 'current' ? ' (current)' : ''}`}
              >
                {status === 'completed' ? (
                  <CheckIcon className="w-4 h-4" />
                ) : (
                  <span className="text-sm font-medium">{index + 1}</span>
                )}
              </div>

              {/* Step label */}
              <div className="mt-3 text-center">
                <span
                  className={cn(
                    'text-sm font-medium transition-colors duration-300',
                    status === 'current' && 'text-text-primary',
                    status === 'completed' && 'text-text-primary',
                    status === 'upcoming' && 'text-text-muted'
                  )}
                >
                  {step.label}
                </span>
                {step.description && (
                  <p
                    className={cn(
                      'mt-0.5 text-xs transition-colors duration-300',
                      status === 'current' && 'text-text-secondary',
                      status === 'completed' && 'text-text-secondary',
                      status === 'upcoming' && 'text-text-muted'
                    )}
                  >
                    {step.description}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/**
 * Compact variant of WizardProgress for mobile or constrained spaces
 */
export interface WizardProgressCompactProps {
  /** Total number of steps */
  totalSteps: number;
  /** Current step (1-based for display) */
  currentStep: number;
  /** Label for current step */
  currentStepLabel?: string;
  /** Additional class names */
  className?: string;
}

/**
 * WizardProgressCompact Component
 *
 * A compact progress indicator for wizards, showing "Step X of Y" format.
 * Ideal for mobile views or when horizontal space is limited.
 */
export function WizardProgressCompact({
  totalSteps,
  currentStep,
  currentStepLabel,
  className,
}: WizardProgressCompactProps) {
  const progress = ((currentStep) / totalSteps) * 100;

  return (
    <div className={cn('w-full', className)}>
      {/* Step counter and label */}
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-text-primary">
          Step {currentStep + 1} of {totalSteps}
        </span>
        {currentStepLabel && (
          <span className="text-sm text-text-secondary">
            {currentStepLabel}
          </span>
        )}
      </div>

      {/* Progress bar */}
      <div className="h-1.5 bg-surface-secondary rounded-full overflow-hidden">
        <div
          className="h-full bg-accent-primary rounded-full transition-all duration-500 ease-out"
          style={{ width: `${progress}%` }}
          role="progressbar"
          aria-valuenow={currentStep + 1}
          aria-valuemin={1}
          aria-valuemax={totalSteps}
          aria-label={`Step ${currentStep + 1} of ${totalSteps}`}
        />
      </div>
    </div>
  );
}

WizardProgress.displayName = 'WizardProgress';
WizardProgressCompact.displayName = 'WizardProgressCompact';
