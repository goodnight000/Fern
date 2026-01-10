'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, ArrowRight, Check, Target, Info, ChevronRight } from 'lucide-react';
import type { GoalHorizon } from '@fern/shared';
import { cn } from '@/lib/utils';
import { useCreateGoal } from '@/hooks/use-goals';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  WizardProgress,
  WizardProgressCompact,
} from '@/components/goals/WizardProgress';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { HorizonSelector } from '@/components/goals/HorizonSelector';
import { DomainSelector } from '@/components/goals/DomainSelector';
import { ParentGoalSelector } from '@/components/goals/ParentGoalSelector';

// ============================================================================
// TYPES & SCHEMAS
// ============================================================================

/**
 * Deadline type for goals
 */
type DeadlineType = 'hard' | 'soft' | 'none';

/**
 * Wizard steps configuration
 */
const WIZARD_STEPS = [
  { id: 'basic', label: 'Basic Info' },
  { id: 'timing', label: 'Timing' },
  { id: 'organization', label: 'Organization' },
  { id: 'review', label: 'Review' },
];

/**
 * Step 1 schema - Basic Info
 */
const Step1Schema = z.object({
  title: z.string().min(1, 'Title is required').max(500, 'Title is too long'),
  description: z.string().max(5000, 'Description is too long').optional(),
  horizon: z.enum(['yearly', 'monthly', 'weekly', 'daily'], {
    required_error: 'Please select a goal horizon',
  }),
});

/**
 * Step 2 schema - Timing
 */
const Step2Schema = z.object({
  targetDate: z.date().optional().nullable(),
  deadlineType: z.enum(['hard', 'soft', 'none']),
});

/**
 * Step 3 schema - Organization
 */
const Step3Schema = z.object({
  domainId: z.string().optional().nullable(),
  parentGoalId: z.string().optional().nullable(),
});

/**
 * Combined form data type
 */
type FormData = z.infer<typeof Step1Schema> &
  z.infer<typeof Step2Schema> &
  z.infer<typeof Step3Schema>;

/**
 * Full schema for validation
 */
const FullSchema = Step1Schema.merge(Step2Schema).merge(Step3Schema);

// ============================================================================
// HELPER COMPONENTS
// ============================================================================

/**
 * Calendar icon for date picker
 */
function CalendarIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}

/**
 * InfoTooltip - Info icon with tooltip for contextual help
 */
function InfoTooltip({ id, content }: { id: string; content: string }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          className="inline-flex items-center justify-center ml-1.5 text-text-muted hover:text-text-secondary focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary focus-visible:ring-offset-1 rounded-full"
          aria-label="More information"
          aria-describedby={id}
        >
          <Info className="w-4 h-4" aria-hidden="true" />
        </button>
      </TooltipTrigger>
      <TooltipContent id={id} className="max-w-xs">
        <p>{content}</p>
      </TooltipContent>
    </Tooltip>
  );
}

/**
 * Breadcrumb navigation component
 */
function Breadcrumb() {
  return (
    <nav aria-label="Breadcrumb" className="mb-4">
      <ol className="flex items-center gap-2 text-sm">
        <li>
          <a
            href="/goals"
            className="text-text-muted hover:text-text-primary transition-colors"
          >
            Goals
          </a>
        </li>
        <li aria-hidden="true">
          <ChevronRight className="w-4 h-4 text-text-muted" />
        </li>
        <li>
          <span className="text-text-primary font-medium" aria-current="page">
            Create New Goal
          </span>
        </li>
      </ol>
    </nav>
  );
}

/**
 * Required field legend component
 */
function RequiredFieldLegend() {
  return (
    <p className="text-sm text-text-muted mb-4">
      <span className="text-error-text" aria-hidden="true">*</span>
      <span className="sr-only">Asterisk</span> indicates a required field
    </p>
  );
}

/**
 * Format date for display
 */
function formatDate(date: Date | null | undefined): string {
  if (!date) return '';
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Deadline type selector component
 */
function DeadlineTypeSelector({
  value,
  onChange,
  disabled,
}: {
  value: DeadlineType;
  onChange: (type: DeadlineType) => void;
  disabled?: boolean;
}) {
  const options: { value: DeadlineType; label: string; description: string }[] = [
    {
      value: 'none',
      label: 'No Deadline',
      description: 'Open-ended goal with no specific due date',
    },
    {
      value: 'soft',
      label: 'Soft Deadline',
      description: 'Target date that can be adjusted if needed',
    },
    {
      value: 'hard',
      label: 'Hard Deadline',
      description: 'Fixed deadline that must be met',
    },
  ];

  return (
    <div className="space-y-2">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          disabled={disabled}
          onClick={() => onChange(option.value)}
          className={cn(
            'w-full flex items-start gap-3 p-3 rounded-lg border-2 text-left transition-all',
            'focus-visible:outline-none focus-visible:ring-2',
            'focus-visible:ring-accent-primary focus-visible:ring-offset-2',
            value === option.value
              ? 'border-accent-primary bg-accent-primary-muted'
              : 'border-border-default bg-bg-surface hover:border-border-interactive',
            disabled && 'opacity-50 cursor-not-allowed'
          )}
        >
          <div
            className={cn(
              'mt-0.5 w-4 h-4 rounded-full border-2 flex-shrink-0 flex items-center justify-center',
              value === option.value
                ? 'border-accent-primary bg-accent-primary'
                : 'border-border-default'
            )}
          >
            {value === option.value && (
              <div className="w-1.5 h-1.5 rounded-full bg-white" />
            )}
          </div>
          <div>
            <div className="font-medium text-text-primary">{option.label}</div>
            <div className="text-sm text-text-muted">{option.description}</div>
          </div>
        </button>
      ))}
    </div>
  );
}

/**
 * Horizon badge component for review
 */
function HorizonBadge({ horizon }: { horizon: GoalHorizon }) {
  const config: Record<GoalHorizon, { label: string; className: string }> = {
    yearly: {
      label: 'Yearly',
      className: 'bg-purple-100 text-purple-700 dark:bg-purple-900/50 dark:text-purple-300',
    },
    monthly: {
      label: 'Monthly',
      className: 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300',
    },
    weekly: {
      label: 'Weekly',
      className: 'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300',
    },
    daily: {
      label: 'Daily',
      className: 'bg-orange-100 text-orange-700 dark:bg-orange-900/50 dark:text-orange-300',
    },
  };

  return (
    <span className={cn('px-2 py-0.5 rounded-full text-sm font-medium', config[horizon].className)}>
      {config[horizon].label}
    </span>
  );
}

// ============================================================================
// STEP COMPONENTS
// ============================================================================

interface StepProps {
  form: ReturnType<typeof useForm<FormData>>;
}

/**
 * Step 1: Basic Information
 */
function Step1BasicInfo({ form }: StepProps) {
  const {
    register,
    control,
    formState: { errors },
  } = form;

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-xl font-semibold text-text-primary">
          What do you want to achieve?
        </h2>
        <p className="text-sm text-text-secondary">
          Start by giving your goal a clear title and choosing its time horizon.
        </p>
      </div>

      {/* Title */}
      <div className="space-y-2">
        <Label htmlFor="title">
          Goal Title <span className="text-error-text">*</span>
        </Label>
        <Input
          id="title"
          placeholder="e.g., Launch new product feature"
          {...register('title')}
          error={!!errors.title}
          aria-invalid={!!errors.title}
          aria-describedby={errors.title ? 'title-error' : undefined}
        />
        {errors.title && (
          <p id="title-error" className="text-sm text-error-text">{errors.title.message}</p>
        )}
      </div>

      {/* Description */}
      <div className="space-y-2">
        <Label htmlFor="description">Description (optional)</Label>
        <Textarea
          id="description"
          placeholder="Add more context about what you want to achieve..."
          {...register('description')}
          autoResize
          className="min-h-[100px]"
          aria-invalid={!!errors.description}
          aria-describedby={errors.description ? 'description-error' : undefined}
        />
        {errors.description && (
          <p id="description-error" className="text-sm text-error-text">{errors.description.message}</p>
        )}
      </div>

      {/* Horizon Selection */}
      <div className="space-y-3">
        <div className="flex items-center">
          <Label id="horizon-label">
            Time Horizon <span className="text-error-text">*</span>
          </Label>
          <InfoTooltip
            id="horizon-tooltip"
            content="The time horizon determines how long-term your goal is. Yearly goals are strategic objectives, monthly goals break those down, and weekly goals are tactical targets you can accomplish soon."
          />
        </div>
        <p id="horizon-description" className="text-sm text-text-muted">
          Choose how far ahead this goal extends to help with planning and tracking.
        </p>
        <Controller
          name="horizon"
          control={control}
          render={({ field }) => (
            <HorizonSelector
              id="horizon"
              value={field.value}
              onChange={field.onChange}
              error={!!errors.horizon}
              {...(errors.horizon?.message && { errorMessage: errors.horizon.message })}
            />
          )}
        />
      </div>
    </div>
  );
}

/**
 * Step 2: Timing
 */
function Step2Timing({ form }: StepProps) {
  const {
    control,
    watch,
    formState: { errors },
  } = form;

  const deadlineType = watch('deadlineType');

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-xl font-semibold text-text-primary">
          When do you want to complete this?
        </h2>
        <p className="text-sm text-text-secondary">
          Set a target date and deadline type to help you stay on track.
        </p>
      </div>

      {/* Deadline Type */}
      <div className="space-y-3">
        <Label>Deadline Type</Label>
        <Controller
          name="deadlineType"
          control={control}
          render={({ field }) => (
            <DeadlineTypeSelector
              value={field.value}
              onChange={field.onChange}
            />
          )}
        />
      </div>

      {/* Target Date */}
      {deadlineType !== 'none' && (
        <div className="space-y-3">
          <Label htmlFor="targetDate" id="target-date-label">Target Date</Label>
          <p id="target-date-hint" className="sr-only">
            Use arrow keys to navigate the calendar. Press Enter to select a date.
          </p>
          <Controller
            name="targetDate"
            control={control}
            render={({ field }) => (
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    id="targetDate"
                    variant="outline"
                    className={cn(
                      'w-full justify-start text-left font-normal',
                      !field.value && 'text-muted-foreground'
                    )}
                    aria-label={field.value ? `Target date: ${formatDate(field.value)}. Click to change` : 'Select target date'}
                    aria-describedby={`target-date-hint${errors.targetDate ? ' target-date-error' : ''}`}
                    aria-haspopup="dialog"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" aria-hidden="true" />
                    {field.value ? formatDate(field.value) : 'Pick a date'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent
                  className="w-auto p-0"
                  align="start"
                  aria-label="Date picker calendar"
                  role="dialog"
                >
                  <Calendar
                    mode="single"
                    selected={field.value || undefined}
                    onSelect={(date) => field.onChange(date || null)}
                    disabled={(date) => date < new Date()}
                    initialFocus
                    aria-label="Select target date"
                  />
                </PopoverContent>
              </Popover>
            )}
          />
          {errors.targetDate && (
            <p id="target-date-error" className="text-sm text-error-text" role="alert">{errors.targetDate.message}</p>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * Step 3: Organization
 */
function Step3Organization({ form }: StepProps) {
  const {
    control,
    watch,
    formState: { errors },
  } = form;

  const horizon = watch('horizon') as GoalHorizon;

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-xl font-semibold text-text-primary">
          How should this goal be organized?
        </h2>
        <p className="text-sm text-text-secondary">
          Categorize your goal and connect it to larger objectives if applicable.
        </p>
      </div>

      {/* Domain Selection */}
      <div className="space-y-3">
        <div className="flex items-center">
          <Label id="domain-label">Domain (optional)</Label>
          <InfoTooltip
            id="domain-tooltip"
            content="Domains are life categories like Work, Health, Personal, or Learning. Grouping goals by domain helps you see your progress across different areas and maintain life balance."
          />
        </div>
        <p id="domain-description" className="text-sm text-text-muted mb-2">
          Group related goals together by domain for better organization.
        </p>
        <Controller
          name="domainId"
          control={control}
          render={({ field }) => (
            <DomainSelector
              id="domainId"
              value={field.value ?? null}
              onChange={field.onChange}
              error={!!errors.domainId}
              {...(errors.domainId?.message && { errorMessage: errors.domainId.message })}
            />
          )}
        />
      </div>

      {/* Parent Goal Selection */}
      <div className="space-y-3">
        <Label>Parent Goal (optional)</Label>
        <p className="text-sm text-text-muted mb-2">
          Link this goal to a higher-level objective to create a goal hierarchy.
        </p>
        <Controller
          name="parentGoalId"
          control={control}
          render={({ field }) => (
            <ParentGoalSelector
              id="parentGoalId"
              value={field.value ?? null}
              onChange={field.onChange}
              childHorizon={horizon || 'weekly'}
              error={!!errors.parentGoalId}
              {...(errors.parentGoalId?.message && { errorMessage: errors.parentGoalId.message })}
            />
          )}
        />
      </div>
    </div>
  );
}

/**
 * Step 4: Review and Create
 */
function Step4Review({ form }: StepProps) {
  const { watch } = form;
  const values = watch();

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-xl font-semibold text-text-primary">
          Review Your Goal
        </h2>
        <p className="text-sm text-text-secondary">
          Make sure everything looks good before creating your goal.
        </p>
      </div>

      {/* Goal Summary Card */}
      <div className="rounded-xl border-2 border-border-default bg-bg-surface p-6 space-y-4">
        {/* Header */}
        <div className="flex items-start gap-4">
          <div className="p-3 rounded-lg bg-accent-primary-muted" aria-hidden="true">
            <Target className="w-6 h-6 text-accent-primary" aria-hidden="true" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-semibold text-text-primary break-words">
              {values.title || 'Untitled Goal'}
            </h3>
            {values.horizon && <HorizonBadge horizon={values.horizon} />}
          </div>
        </div>

        {/* Description */}
        {values.description && (
          <div className="pl-[60px]">
            <p className="text-sm text-text-secondary whitespace-pre-wrap">
              {values.description}
            </p>
          </div>
        )}

        {/* Details Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pl-[60px] pt-2">
          {/* Target Date */}
          <div>
            <dt className="text-xs font-medium text-text-muted uppercase tracking-wider mb-1">
              Target Date
            </dt>
            <dd className="text-sm text-text-primary">
              {values.deadlineType === 'none'
                ? 'No deadline'
                : values.targetDate
                  ? `${formatDate(values.targetDate)} (${values.deadlineType})`
                  : 'Not set'}
            </dd>
          </div>

          {/* Domain */}
          <div>
            <dt className="text-xs font-medium text-text-muted uppercase tracking-wider mb-1">
              Domain
            </dt>
            <dd className="text-sm text-text-primary">
              {values.domainId ? 'Selected' : 'None'}
            </dd>
          </div>

          {/* Parent Goal */}
          <div>
            <dt className="text-xs font-medium text-text-muted uppercase tracking-wider mb-1">
              Parent Goal
            </dt>
            <dd className="text-sm text-text-primary">
              {values.parentGoalId ? 'Linked' : 'Top-level goal'}
            </dd>
          </div>
        </div>
      </div>

      {/* Confirmation Message */}
      <div className="flex items-center gap-3 p-4 rounded-lg bg-success-bg border border-success-border">
        <Check className="w-5 h-5 text-success-text flex-shrink-0" aria-hidden="true" />
        <p className="text-sm text-success-text">
          Ready to create! Click the button below to add this goal to your list.
        </p>
      </div>
    </div>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * NewGoalPage Component
 *
 * A multi-step wizard for creating new goals.
 *
 * Steps:
 * 1. Basic Info - Title, description, horizon selection
 * 2. Timing - Target date, deadline type
 * 3. Organization - Domain, parent goal
 * 4. Review - Summary before creation
 */
export default function NewGoalPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = React.useState(0);

  // Form setup with react-hook-form and zod
  const form = useForm<FormData>({
    resolver: zodResolver(FullSchema),
    defaultValues: {
      title: '',
      description: '',
      deadlineType: 'none',
    },
    mode: 'onChange',
  });

  const {
    handleSubmit,
    trigger,
    formState: { isSubmitting },
  } = form;

  // Create goal mutation
  const createGoalMutation = useCreateGoal({
    onSuccess: (goal) => {
      toast({
        title: 'Goal created!',
        description: `"${goal.title}" has been added to your goals.`,
      });
      router.push(`/goals/${goal.id}`);
    },
    onError: (error) => {
      toast({
        title: 'Failed to create goal',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  // Validate current step before proceeding
  const validateStep = async (): Promise<boolean> => {
    switch (currentStep) {
      case 0:
        return await trigger(['title', 'horizon']);
      case 1:
        return await trigger(['deadlineType', 'targetDate']);
      case 2:
        return await trigger(['domainId', 'parentGoalId']);
      default:
        return true;
    }
  };

  // Navigation handlers
  const handleNext = async () => {
    const isValid = await validateStep();
    if (isValid && currentStep < WIZARD_STEPS.length - 1) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handleStepClick = async (stepIndex: number) => {
    // Only allow going back to previous steps
    if (stepIndex < currentStep) {
      setCurrentStep(stepIndex);
    }
  };

  // Form submission
  const onSubmit = async (data: FormData) => {
    // Convert form data to API request format
    // Using spread to conditionally include optional fields (required for exactOptionalPropertyTypes)
    const request = {
      title: data.title,
      horizon: data.horizon,
      ...(data.description && { description: data.description }),
      ...(data.targetDate && data.deadlineType !== 'none' && {
        target_date: data.targetDate.toISOString().split('T')[0]
      }),
      ...(data.parentGoalId && { parent_goal_id: data.parentGoalId }),
      // Note: domain_id would need backend support
    };

    createGoalMutation.mutate(request);
  };

  // Render current step content
  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return <Step1BasicInfo form={form} />;
      case 1:
        return <Step2Timing form={form} />;
      case 2:
        return <Step3Organization form={form} />;
      case 3:
        return <Step4Review form={form} />;
      default:
        return null;
    }
  };

  const isLastStep = currentStep === WIZARD_STEPS.length - 1;
  const isCreating = createGoalMutation.isPending || isSubmitting;

  return (
    <TooltipProvider>
      <div className="min-h-full pb-24">
        {/* Screen reader live region for step announcements */}
        <div
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className="sr-only"
        >
          Step {currentStep + 1} of {WIZARD_STEPS.length}: {WIZARD_STEPS[currentStep]?.label}
        </div>

        {/* Breadcrumb Navigation */}
        <Breadcrumb />

        {/* Header */}
        <header className="mb-8">
          <button
            type="button"
            onClick={() => router.back()}
            className="inline-flex items-center gap-2 text-sm text-text-secondary hover:text-text-primary transition-colors mb-4"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to Goals
          </button>
          <h1 className="text-2xl font-semibold text-text-primary">
            Create New Goal
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            Set up a new goal to track your progress
          </p>
          {/* Required field legend */}
          <RequiredFieldLegend />
        </header>

        {/* Progress Indicator - Desktop */}
        <div className="hidden md:block mb-8">
          <WizardProgress
            steps={WIZARD_STEPS}
            currentStep={currentStep}
            onStepClick={handleStepClick}
          />
        </div>

        {/* Progress Indicator - Mobile */}
        <div className="md:hidden mb-6">
          <WizardProgressCompact
            totalSteps={WIZARD_STEPS.length}
            currentStep={currentStep}
            currentStepLabel={WIZARD_STEPS[currentStep]?.label ?? ''}
          />
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)}>
          {/* Step Content */}
          <div className="max-w-2xl">
            {renderStepContent()}
          </div>

          {/* Navigation */}
          <div className="fixed bottom-0 left-0 right-0 bg-bg-base border-t border-border-default p-4 md:p-6">
            <div className="max-w-2xl mx-auto flex items-center justify-between gap-4">
              {/* Back Button */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleBack}
                    disabled={currentStep === 0 || isCreating}
                    className="gap-2"
                    aria-label="Go to previous step"
                  >
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                    <span className="hidden sm:inline">Back</span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent className="sm:hidden">
                  <p>Go back</p>
                </TooltipContent>
              </Tooltip>

              {/* Step Counter (Mobile) */}
              <span className="text-sm text-text-muted md:hidden">
                {currentStep + 1} / {WIZARD_STEPS.length}
              </span>

              {/* Next/Create Button */}
              {isLastStep ? (
                <Button
                  type="submit"
                  disabled={isCreating}
                  loading={isCreating}
                  className="gap-2"
                >
                  <Check className="w-4 h-4" aria-hidden="true" />
                  Create Goal
                </Button>
              ) : (
                <Button
                  type="button"
                  onClick={handleNext}
                  disabled={isCreating}
                  className="gap-2"
                >
                  Next
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Button>
              )}
            </div>
          </div>
        </form>
      </div>
    </TooltipProvider>
  );
}
