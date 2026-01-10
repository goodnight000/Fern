'use client';

import * as React from 'react';
import { useForm, Controller, type ControllerRenderProps } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Trash2, AlertTriangle, Loader2 } from 'lucide-react';
import type { Task } from '@fern/shared';
import { cn } from '@/lib/utils';
import { useUpdateTask, useDeleteTask } from '@/hooks/use-tasks';
import { useToast } from '@/hooks/use-toast';

// UI Components
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';

// Task-specific components
import { DopamineTagSelector } from './DopamineTagSelector';
import { DateTimePicker, DatePicker } from '@/components/ui/date-time-picker';
import { GoalSelector } from '@/components/goals/GoalSelector';

/**
 * Form validation schema using Zod
 */
const taskEditSchema = z.object({
  title: z
    .string()
    .min(1, 'Title is required')
    .max(500, 'Title must be 500 characters or less'),
  description: z
    .string()
    .max(5000, 'Description must be 5000 characters or less')
    .optional()
    .nullable(),
  due_date: z.date().optional().nullable(),
  scheduled_date: z.date().optional().nullable(),
  scheduled_time: z
    .string()
    .regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'Time must be in HH:mm format')
    .optional()
    .nullable(),
  scheduled_context: z
    .string()
    .max(255, 'Context must be 255 characters or less')
    .optional()
    .nullable(),
  estimated_minutes: z
    .number()
    .int()
    .min(1, 'Estimated time must be at least 1 minute')
    .max(480, 'Estimated time must be at most 480 minutes (8 hours)')
    .optional()
    .nullable(),
  goal_id: z.string().uuid().optional().nullable(),
  signal_classification: z.enum(['signal', 'noise', 'unclassified']),
  dopamine_tag: z
    .enum(['rewarding', 'grind', 'quick_win', 'deep_work'])
    .optional()
    .nullable(),
});

type TaskEditFormData = z.infer<typeof taskEditSchema>;

export interface TaskEditModalProps {
  /** The task to edit */
  task: Task;
  /** Whether the modal is open */
  open: boolean;
  /** Callback when the modal should close */
  onOpenChange: (open: boolean) => void;
  /** Optional callback after successful save */
  onSave?: (task: Task) => void;
  /** Optional callback after successful delete */
  onDelete?: (taskId: string) => void;
}

/**
 * TaskEditModal Component
 *
 * A comprehensive modal for editing task details including:
 * - Title and description
 * - Due date and scheduled date/time
 * - Scheduled context
 * - Estimated time
 * - Goal link
 * - Signal/Noise classification
 * - Dopamine tag
 *
 * Features:
 * - React Hook Form with Zod validation
 * - Optimistic updates via useUpdateTask
 * - Delete with confirmation
 * - Accessible with proper ARIA attributes
 * - Keyboard navigation support
 *
 * Design System Specs:
 * - Background: var(--bg-overlay)
 * - Border: 1px solid var(--border-subtle)
 * - Border Radius: var(--radius-xl) = 16px
 * - Shadow: var(--shadow-xl)
 * - Max Width: var(--container-sm) = 480px
 * - Padding: var(--space-6) = 24px
 * - Backdrop: rgba(0, 0, 0, 0.6), blur(4px)
 *
 * @example
 * ```tsx
 * <TaskEditModal
 *   task={selectedTask}
 *   open={isEditModalOpen}
 *   onOpenChange={setIsEditModalOpen}
 *   onSave={(task) => console.log('Saved:', task)}
 *   onDelete={(id) => console.log('Deleted:', id)}
 * />
 * ```
 */
export function TaskEditModal({
  task,
  open,
  onOpenChange,
  onSave,
  onDelete,
}: TaskEditModalProps) {
  const { toast } = useToast();
  const [showDeleteConfirm, setShowDeleteConfirm] = React.useState(false);

  // Mutations
  const updateTask = useUpdateTask({
    onSuccess: (updatedTask) => {
      toast({
        title: 'Task updated',
        description: 'Your changes have been saved.',
      });
      onSave?.(updatedTask);
      onOpenChange(false);
    },
    onError: (error) => {
      toast({
        title: 'Failed to update task',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const deleteTask = useDeleteTask({
    onSuccess: () => {
      toast({
        title: 'Task deleted',
        description: 'The task has been permanently deleted.',
      });
      onDelete?.(task.id);
      onOpenChange(false);
    },
    onError: (error) => {
      toast({
        title: 'Failed to delete task',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  // Parse dates from task
  const parseDateString = (dateStr: string | null): Date | null => {
    if (!dateStr) return null;
    const parsed = new Date(dateStr);
    return isNaN(parsed.getTime()) ? null : parsed;
  };

  // Form setup with default values from task
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isDirty },
  } = useForm<TaskEditFormData>({
    resolver: zodResolver(taskEditSchema),
    defaultValues: {
      title: task.title,
      description: task.description ?? '',
      due_date: parseDateString(task.due_date),
      scheduled_date: parseDateString(task.scheduled_date),
      scheduled_time: task.scheduled_time ?? null,
      scheduled_context: task.scheduled_context ?? '',
      estimated_minutes: task.estimated_minutes ?? null,
      goal_id: task.goal_id ?? null,
      signal_classification: task.signal_classification,
      dopamine_tag: task.dopamine_tag ?? null,
    },
  });

  // Reset form when task changes or modal opens
  React.useEffect(() => {
    if (open) {
      reset({
        title: task.title,
        description: task.description ?? '',
        due_date: parseDateString(task.due_date),
        scheduled_date: parseDateString(task.scheduled_date),
        scheduled_time: task.scheduled_time ?? null,
        scheduled_context: task.scheduled_context ?? '',
        estimated_minutes: task.estimated_minutes ?? null,
        goal_id: task.goal_id ?? null,
        signal_classification: task.signal_classification,
        dopamine_tag: task.dopamine_tag ?? null,
      });
      setShowDeleteConfirm(false);
    }
  }, [open, task, reset]);

  // Format date for API
  const formatDateForApi = (date: Date | null | undefined): string | null => {
    if (!date) return null;
    return date.toISOString().split('T')[0] ?? null;
  };

  // Handle form submission
  const onSubmit = React.useCallback(
    async (data: TaskEditFormData) => {
      // Build update data, only including properties that have values
      // This is required due to exactOptionalPropertyTypes
      const updateData: Record<string, unknown> = {
        title: data.title,
        signal_classification: data.signal_classification,
      };

      if (data.description) {
        updateData['description'] = data.description;
      }

      const dueDate = formatDateForApi(data.due_date);
      if (dueDate) {
        updateData['due_date'] = dueDate;
      }

      const scheduledDate = formatDateForApi(data.scheduled_date);
      if (scheduledDate) {
        updateData['scheduled_date'] = scheduledDate;
      }

      if (data.scheduled_time) {
        updateData['scheduled_time'] = data.scheduled_time;
      }

      if (data.scheduled_context) {
        updateData['scheduled_context'] = data.scheduled_context;
      }

      if (data.estimated_minutes != null) {
        updateData['estimated_minutes'] = data.estimated_minutes;
      }

      if (data.goal_id) {
        updateData['goal_id'] = data.goal_id;
      }

      if (data.dopamine_tag) {
        updateData['dopamine_tag'] = data.dopamine_tag;
      }

      await updateTask.mutateAsync({
        id: task.id,
        data: updateData as Parameters<typeof updateTask.mutateAsync>[0]['data'],
      });
    },
    [task.id, updateTask]
  );

  // Handle delete confirmation
  const handleDelete = React.useCallback(async () => {
    await deleteTask.mutateAsync(task.id);
  }, [task.id, deleteTask]);

  const isLoading = updateTask.isPending || deleteTask.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          // Custom design system overrides
          'max-w-sm sm:max-w-[480px]',
          'rounded-xl',
          'p-6',
          'bg-bg-overlay border-border-subtle',
          'shadow-xl',
          // Backdrop blur is handled by DialogOverlay in the dialog component
        )}
        aria-describedby="task-edit-description"
      >
        <DialogHeader>
          <DialogTitle>Edit Task</DialogTitle>
          <DialogDescription id="task-edit-description">
            Make changes to your task. Click save when you&apos;re done.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title">
              Title <span className="text-destructive">*</span>
            </Label>
            <Input
              id="title"
              {...register('title')}
              placeholder="Task title"
              error={!!errors.title}
              disabled={isLoading}
              aria-invalid={!!errors.title}
              aria-describedby={errors.title ? 'title-error' : undefined}
            />
            {errors.title && (
              <p id="title-error" className="text-sm text-destructive" role="alert">
                {errors.title.message}
              </p>
            )}
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Notes / Description</Label>
            <Textarea
              id="description"
              {...register('description')}
              placeholder="Add notes or description..."
              rows={3}
              disabled={isLoading}
              autoResize
            />
            {errors.description && (
              <p className="text-sm text-destructive" role="alert">
                {errors.description.message}
              </p>
            )}
          </div>

          {/* Date row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Due Date */}
            <div className="space-y-2">
              <Label htmlFor="due-date" id="due-date-label">Due Date</Label>
              <p id="due-date-description" className="sr-only">
                Select a due date for this task using the calendar picker
              </p>
              <Controller
                name="due_date"
                control={control}
                render={({ field }: { field: ControllerRenderProps<TaskEditFormData, 'due_date'> }) => (
                  <DatePicker
                    id="due-date"
                    date={field.value}
                    onDateChange={field.onChange}
                    placeholder="Set due date"
                    disabled={isLoading}
                    error={!!errors.due_date}
                    aria-label="Due date"
                    aria-describedby="due-date-description"
                  />
                )}
              />
            </div>

            {/* Scheduled Date & Time */}
            <div className="space-y-2">
              <Label htmlFor="scheduled-date" id="scheduled-date-label">Scheduled Date</Label>
              <p id="scheduled-date-description" className="sr-only">
                Select when you plan to work on this task. Use arrow keys to navigate the calendar.
              </p>
              <Controller
                name="scheduled_date"
                control={control}
                render={({ field }: { field: ControllerRenderProps<TaskEditFormData, 'scheduled_date'> }) => (
                  <Controller
                    name="scheduled_time"
                    control={control}
                    render={({ field: timeField }: { field: ControllerRenderProps<TaskEditFormData, 'scheduled_time'> }) => (
                      <DateTimePicker
                        id="scheduled-date"
                        date={field.value}
                        onDateChange={field.onChange}
                        time={timeField.value}
                        onTimeChange={timeField.onChange}
                        showTime
                        placeholder="Schedule task"
                        disabled={isLoading}
                        error={!!errors.scheduled_date || !!errors.scheduled_time}
                        aria-label="Scheduled date and time"
                        aria-describedby="scheduled-date-description"
                      />
                    )}
                  />
                )}
              />
            </div>
          </div>

          {/* Scheduled Context */}
          <div className="space-y-2">
            <Label htmlFor="scheduled-context">Scheduled Context</Label>
            <Input
              id="scheduled-context"
              {...register('scheduled_context')}
              placeholder='e.g., "at the coffee shop"'
              disabled={isLoading}
              error={!!errors.scheduled_context}
            />
            {errors.scheduled_context && (
              <p className="text-sm text-destructive">
                {errors.scheduled_context.message}
              </p>
            )}
          </div>

          {/* Estimated time and Goal row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Estimated Minutes */}
            <div className="space-y-2">
              <Label htmlFor="estimated-minutes">Estimated Time (min)</Label>
              <Controller
                name="estimated_minutes"
                control={control}
                render={({ field }: { field: ControllerRenderProps<TaskEditFormData, 'estimated_minutes'> }) => (
                  <Input
                    id="estimated-minutes"
                    type="number"
                    min={1}
                    max={480}
                    placeholder="e.g., 30"
                    value={field.value ?? ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      field.onChange(val === '' ? null : parseInt(val, 10));
                    }}
                    disabled={isLoading}
                    error={!!errors.estimated_minutes}
                  />
                )}
              />
              {errors.estimated_minutes && (
                <p className="text-sm text-destructive">
                  {errors.estimated_minutes.message}
                </p>
              )}
            </div>

            {/* Goal Link */}
            <div className="space-y-2">
              <Label htmlFor="goal-selector">Link to Goal</Label>
              <Controller
                name="goal_id"
                control={control}
                render={({ field }: { field: ControllerRenderProps<TaskEditFormData, 'goal_id'> }) => (
                  <GoalSelector
                    id="goal-selector"
                    value={field.value}
                    onChange={field.onChange}
                    disabled={isLoading}
                    error={!!errors.goal_id}
                  />
                )}
              />
            </div>
          </div>

          {/* Signal/Noise Toggle */}
          <div className="space-y-2">
            <Label htmlFor="signal-toggle">Classification</Label>
            <Controller
              name="signal_classification"
              control={control}
              render={({ field }: { field: ControllerRenderProps<TaskEditFormData, 'signal_classification'> }) => (
                <div className="flex items-center justify-between rounded-lg border border-border p-3">
                  <div className="flex items-center gap-3">
                    <Switch
                      id="signal-toggle"
                      checked={field.value === 'signal'}
                      onCheckedChange={(checked) =>
                        field.onChange(checked ? 'signal' : 'noise')
                      }
                      disabled={isLoading}
                      aria-label={`Task is ${field.value === 'signal' ? 'signal' : 'noise'}`}
                      className={cn(
                        field.value === 'signal'
                          ? 'data-[state=checked]:bg-signal-accent'
                          : 'data-[state=unchecked]:bg-noise-accent'
                      )}
                    />
                    <div>
                      <span
                        className={cn(
                          'font-medium text-sm',
                          field.value === 'signal'
                            ? 'text-signal-text'
                            : 'text-noise-text'
                        )}
                      >
                        {field.value === 'signal' ? 'Signal' : 'Noise'}
                      </span>
                      <p className="text-xs text-muted-foreground">
                        {field.value === 'signal'
                          ? 'High priority, moves you forward'
                          : 'Low priority, can be deferred'}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            />
          </div>

          {/* Dopamine Tag */}
          <div className="space-y-2">
            <Label>Task Type</Label>
            <Controller
              name="dopamine_tag"
              control={control}
              render={({ field }: { field: ControllerRenderProps<TaskEditFormData, 'dopamine_tag'> }) => (
                <DopamineTagSelector
                  value={field.value}
                  onChange={field.onChange}
                  disabled={isLoading}
                  aria-label="Select task type"
                />
              )}
            />
          </div>

          {/* Actions */}
          <DialogFooter className="flex flex-col-reverse sm:flex-row sm:justify-between gap-3 pt-4 border-t border-border">
            {/* Delete button - left side */}
            <div className="flex justify-start">
              {!showDeleteConfirm ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowDeleteConfirm(true)}
                  disabled={isLoading}
                  className="text-destructive hover:text-destructive hover:bg-destructive/10"
                >
                  <Trash2 className="h-4 w-4 mr-1" />
                  Delete
                </Button>
              ) : (
                <div
                  role="alert"
                  aria-live="assertive"
                  className="flex items-center gap-2 p-2 rounded-md bg-destructive/10 border border-destructive/20"
                >
                  <AlertTriangle className="h-4 w-4 text-destructive" aria-hidden="true" />
                  <span id="delete-confirmation-text" className="text-sm text-destructive">Delete task?</span>
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={handleDelete}
                    disabled={isLoading}
                    aria-describedby="delete-confirmation-text"
                  >
                    {deleteTask.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : (
                      'Yes, delete'
                    )}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowDeleteConfirm(false)}
                    disabled={isLoading}
                  >
                    Cancel
                  </Button>
                </div>
              )}
            </div>

            {/* Save/Cancel buttons - right side */}
            <div className="flex gap-2 sm:justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isLoading || !isDirty}
                loading={updateTask.isPending}
              >
                Save Changes
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

TaskEditModal.displayName = 'TaskEditModal';

export default TaskEditModal;
