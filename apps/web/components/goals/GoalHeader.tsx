'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  MoreHorizontal,
  Pencil,
  Archive,
  Trash2,
  Check,
  X,
} from 'lucide-react';
import type { Goal } from '@fern/shared';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useUpdateGoal, useDeleteGoal, useCompleteGoal, useUncompleteGoal } from '@/hooks/use-goals';
import { useToast } from '@/hooks/use-toast';

/**
 * Status configuration for goals
 */
type GoalStatus = 'active' | 'completed' | 'archived';

const STATUS_CONFIG: Record<GoalStatus, { label: string; color: string }> = {
  active: { label: 'Active', color: 'text-emerald-500' },
  completed: { label: 'Completed', color: 'text-blue-500' },
  archived: { label: 'Archived', color: 'text-slate-400' },
};

export interface GoalHeaderProps {
  /** The goal to display */
  goal: Goal;
  /** Callback when edit mode is triggered */
  onEdit?: () => void;
  /** Additional class names */
  className?: string;
}

/**
 * Derives the goal status from goal data
 */
function getGoalStatus(goal: Goal): GoalStatus {
  if (goal.completed_at) {
    return 'completed';
  }
  // For now, we don't have an archived field, so all non-completed goals are active
  return 'active';
}

/**
 * GoalHeader Component
 *
 * Displays the header section of a goal detail page with:
 * - Back button to goals list
 * - Editable title (click to edit inline)
 * - Status dropdown to change status
 * - Action menu (edit, archive, delete)
 *
 * Features:
 * - Inline title editing with save/cancel
 * - Optimistic updates for status changes
 * - Confirmation dialog for delete
 * - Responsive design
 *
 * @example
 * ```tsx
 * <GoalHeader goal={goal} onEdit={() => openEditModal()} />
 * ```
 */
export function GoalHeader({
  goal,
  onEdit,
  className,
}: GoalHeaderProps) {
  const router = useRouter();
  const { toast } = useToast();

  // Local state for inline editing
  const [isEditingTitle, setIsEditingTitle] = React.useState(false);
  const [editedTitle, setEditedTitle] = React.useState(goal.title);
  const [showDeleteDialog, setShowDeleteDialog] = React.useState(false);

  const inputRef = React.useRef<HTMLInputElement>(null);

  // Mutations
  const updateGoal = useUpdateGoal();
  const deleteGoalMutation = useDeleteGoal();
  const completeGoal = useCompleteGoal();
  const uncompleteGoal = useUncompleteGoal();

  const currentStatus = getGoalStatus(goal);

  // Focus input when entering edit mode
  React.useEffect(() => {
    if (isEditingTitle && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditingTitle]);

  // Reset edited title when goal changes
  React.useEffect(() => {
    setEditedTitle(goal.title);
  }, [goal.title]);

  /**
   * Handles back navigation
   */
  const handleBack = React.useCallback(() => {
    router.push('/goals');
  }, [router]);

  /**
   * Starts inline title editing
   */
  const handleStartEditing = React.useCallback(() => {
    setIsEditingTitle(true);
  }, []);

  /**
   * Cancels title editing and reverts changes
   */
  const handleCancelEditing = React.useCallback(() => {
    setIsEditingTitle(false);
    setEditedTitle(goal.title);
  }, [goal.title]);

  /**
   * Saves the edited title
   */
  const handleSaveTitle = React.useCallback(async () => {
    if (!editedTitle.trim()) {
      toast({
        title: 'Error',
        description: 'Goal title cannot be empty',
        variant: 'destructive',
      });
      return;
    }

    if (editedTitle.trim() === goal.title) {
      setIsEditingTitle(false);
      return;
    }

    try {
      await updateGoal.mutateAsync({
        id: goal.id,
        data: { title: editedTitle.trim() },
      });
      setIsEditingTitle(false);
      toast({
        title: 'Updated',
        description: 'Goal title has been updated',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update goal title',
        variant: 'destructive',
      });
    }
  }, [editedTitle, goal.id, goal.title, toast, updateGoal]);

  /**
   * Handles key events for title editing
   */
  const handleTitleKeyDown = React.useCallback(
    (event: React.KeyboardEvent) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        handleSaveTitle();
      } else if (event.key === 'Escape') {
        handleCancelEditing();
      }
    },
    [handleSaveTitle, handleCancelEditing]
  );

  /**
   * Handles status change
   */
  const handleStatusChange = React.useCallback(
    async (newStatus: GoalStatus) => {
      try {
        if (newStatus === 'completed' && currentStatus !== 'completed') {
          await completeGoal.mutateAsync(goal.id);
          toast({
            title: 'Goal completed',
            description: 'Congratulations on completing your goal!',
          });
        } else if (newStatus === 'active' && currentStatus === 'completed') {
          await uncompleteGoal.mutateAsync(goal.id);
          toast({
            title: 'Goal reopened',
            description: 'Goal marked as active',
          });
        }
        // Note: Archive functionality would require additional backend support
      } catch (error) {
        toast({
          title: 'Error',
          description: 'Failed to update goal status',
          variant: 'destructive',
        });
      }
    },
    [completeGoal, currentStatus, goal.id, toast, uncompleteGoal]
  );

  /**
   * Handles goal deletion
   */
  const handleDelete = React.useCallback(async () => {
    try {
      await deleteGoalMutation.mutateAsync(goal.id);
      setShowDeleteDialog(false);
      toast({
        title: 'Deleted',
        description: 'Goal has been deleted',
      });
      router.push('/goals');
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete goal',
        variant: 'destructive',
      });
    }
  }, [deleteGoalMutation, goal.id, router, toast]);

  const isLoading = updateGoal.isPending || completeGoal.isPending || uncompleteGoal.isPending;

  return (
    <header className={cn('space-y-4', className)}>
      {/* Top row: Back button and actions */}
      <div className="flex items-center justify-between gap-4">
        {/* Back button */}
        <Button
          variant="ghost"
          size="sm"
          onClick={handleBack}
          className="gap-2 text-text-muted hover:text-text-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          <span className="hidden sm:inline">Back to Goals</span>
        </Button>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {/* Status dropdown */}
          <Select
            value={currentStatus}
            onValueChange={(value) => handleStatusChange(value as GoalStatus)}
            disabled={isLoading}
          >
            <SelectTrigger className="w-[130px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="active">
                <span className={STATUS_CONFIG.active.color}>Active</span>
              </SelectItem>
              <SelectItem value="completed">
                <span className={STATUS_CONFIG.completed.color}>Completed</span>
              </SelectItem>
            </SelectContent>
          </Select>

          {/* Actions menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Goal actions">
                <MoreHorizontal className="h-5 w-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={onEdit}>
                <Pencil className="mr-2 h-4 w-4" />
                Edit Goal
              </DropdownMenuItem>
              <DropdownMenuItem disabled>
                <Archive className="mr-2 h-4 w-4" />
                Archive
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => setShowDeleteDialog(true)}
                className="text-destructive focus:text-destructive"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete Goal
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Title row */}
      <div className="flex items-center gap-2">
        {isEditingTitle ? (
          <div className="flex items-center gap-2 flex-1">
            <Input
              ref={inputRef}
              value={editedTitle}
              onChange={(e) => setEditedTitle(e.target.value)}
              onKeyDown={handleTitleKeyDown}
              onBlur={handleSaveTitle}
              className="text-2xl font-semibold h-auto py-1 px-2"
              disabled={updateGoal.isPending}
            />
            <Button
              variant="ghost"
              size="icon"
              onClick={handleSaveTitle}
              disabled={updateGoal.isPending}
              className="text-emerald-500 hover:text-emerald-600"
            >
              <Check className="h-5 w-5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleCancelEditing}
              disabled={updateGoal.isPending}
              className="text-text-muted hover:text-text-primary"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
        ) : (
          <h1
            className={cn(
              'text-2xl font-semibold text-text-primary',
              'cursor-pointer hover:text-text-secondary',
              'transition-colors duration-fast',
              'flex items-center gap-2 group'
            )}
            onClick={handleStartEditing}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && handleStartEditing()}
            aria-label="Click to edit goal title"
          >
            <span className={cn(goal.completed_at && 'line-through opacity-60')}>
              {goal.title}
            </span>
            <Pencil
              className="h-4 w-4 opacity-0 group-hover:opacity-50 transition-opacity"
              aria-hidden="true"
            />
          </h1>
        )}
      </div>

      {/* Delete confirmation dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Goal</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete &quot;{goal.title}&quot;? This action cannot be
              undone. All child goals will become orphaned.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowDeleteDialog(false)}
              disabled={deleteGoalMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              loading={deleteGoalMutation.isPending}
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </header>
  );
}

GoalHeader.displayName = 'GoalHeader';

export default GoalHeader;
