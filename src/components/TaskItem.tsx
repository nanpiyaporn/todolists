import React, { useState } from 'react';
import { Check, Trash2, Edit2, Calendar, Tag, Save, X } from 'lucide-react';
import { Task, TaskPriority } from '../types';

interface TaskItemProps {
  task: Task;
  onToggle: (taskId: string, currentCompleted: boolean) => Promise<void>;
  onDelete: (taskId: string) => Promise<void>;
  onUpdate: (taskId: string, updates: Partial<Task>) => Promise<void>;
}

export const TaskItem: React.FC<TaskItemProps> = ({
  task,
  onToggle,
  onDelete,
  onUpdate,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const [editDescription, setEditDescription] = useState(task.description || '');
  const [editPriority, setEditPriority] = useState<TaskPriority>(task.priority);
  const [editDueDate, setEditDueDate] = useState(task.dueDate || '');
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleSave = async () => {
    if (!editTitle.trim()) return;
    setIsSaving(true);
    try {
      await onUpdate(task.id, {
        title: editTitle.trim(),
        description: editDescription.trim() || undefined,
        priority: editPriority,
        dueDate: editDueDate || undefined,
      });
      setIsEditing(false);
    } catch (err) {
      console.error('Error saving task:', err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await onDelete(task.id);
    } catch (err) {
      console.error('Error deleting task:', err);
      setIsDeleting(false);
    }
  };

  const isOverdue =
    task.dueDate &&
    !task.completed &&
    new Date(task.dueDate + 'T23:59:59').getTime() < Date.now();

  const formattedDueDate = task.dueDate
    ? new Date(task.dueDate + 'T00:00:00').toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
      })
    : null;

  return (
    <div
      id={`task-item-${task.id}`}
      className={`group relative rounded-2xl border transition-all duration-150 ${
        task.completed
          ? 'border-stone-200/70 bg-stone-50/50 text-stone-400'
          : 'border-stone-200/90 bg-white text-stone-800 shadow-2xs hover:border-stone-300 hover:shadow-xs'
      }`}
    >
      {isEditing ? (
        <div className="p-4 space-y-3">
          <div>
            <input
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              className="w-full rounded-xl border border-stone-300 p-2.5 text-sm font-medium text-stone-900 focus:border-orange-500 focus:outline-hidden"
              placeholder="Task title"
              autoFocus
            />
          </div>

          <div>
            <textarea
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              placeholder="Description or notes (optional)"
              rows={2}
              className="w-full resize-none rounded-xl border border-stone-300 p-2.5 text-xs text-stone-800 focus:border-orange-500 focus:outline-hidden"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 text-xs">
                <span className="text-stone-400 font-semibold uppercase tracking-wider text-[10px]">Priority:</span>
                <select
                  value={editPriority}
                  onChange={(e) => setEditPriority(e.target.value as TaskPriority)}
                  className="rounded-lg border border-stone-200 bg-white px-2 py-1 text-xs"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>

              <div className="flex items-center gap-1.5 text-xs">
                <span className="text-stone-400 font-semibold uppercase tracking-wider text-[10px]">Due:</span>
                <input
                  type="date"
                  value={editDueDate}
                  onChange={(e) => setEditDueDate(e.target.value)}
                  className="rounded-lg border border-stone-200 bg-white px-2 py-1 text-xs"
                />
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="inline-flex items-center gap-1 rounded-xl border border-stone-200 px-3 py-1.5 text-xs font-semibold text-stone-600 hover:bg-stone-100 cursor-pointer"
              >
                <X className="h-3 w-3" />
                <span>Cancel</span>
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={isSaving || !editTitle.trim()}
                className="inline-flex items-center gap-1 rounded-xl bg-orange-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-orange-700 shadow-xs shadow-orange-600/20 disabled:opacity-50 cursor-pointer"
              >
                <Save className="h-3 w-3" />
                <span>Save</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-3.5 p-4">
          {/* Custom Bento Checkbox */}
          <button
            id={`toggle-task-${task.id}`}
            type="button"
            onClick={() => onToggle(task.id, task.completed)}
            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border-2 transition-all cursor-pointer ${
              task.completed
                ? 'border-orange-600 bg-orange-600 text-white shadow-xs shadow-orange-100'
                : 'border-stone-300 bg-white hover:border-orange-500'
            }`}
            aria-label={task.completed ? 'Mark uncompleted' : 'Mark completed'}
          >
            {task.completed && <Check className="h-3.5 w-3.5 stroke-[3]" />}
          </button>

          {/* Task Content */}
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`text-sm font-semibold leading-snug break-words transition-all ${
                  task.completed
                    ? 'line-through text-stone-400 font-normal'
                    : 'text-stone-800'
                }`}
              >
                {task.title}
              </span>

              {/* Priority badge */}
              <span
                className={`inline-flex items-center rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                  task.priority === 'high'
                    ? 'bg-red-50 text-red-700 border border-red-200'
                    : task.priority === 'medium'
                    ? 'bg-amber-50 text-amber-700 border border-amber-200'
                    : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                }`}
              >
                {task.priority}
              </span>

              {/* Category badge */}
              {task.category && (
                <span className="inline-flex items-center gap-1 rounded-md bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-600 border border-stone-200/60">
                  <Tag className="h-2.5 w-2.5 text-stone-400" />
                  {task.category}
                </span>
              )}
            </div>

            {/* Optional Description */}
            {task.description && (
              <p
                className={`mt-1 text-xs leading-relaxed break-words ${
                  task.completed ? 'text-stone-400' : 'text-stone-600'
                }`}
              >
                {task.description}
              </p>
            )}

            {/* Footer Metadata */}
            <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[11px] text-stone-400">
              {formattedDueDate && (
                <span
                  className={`inline-flex items-center gap-1 font-medium ${
                    isOverdue ? 'text-red-600 font-semibold' : 'text-stone-500'
                  }`}
                >
                  <Calendar className="h-3 w-3" />
                  <span>Due {formattedDueDate}</span>
                  {isOverdue && <span className="text-[10px] uppercase tracking-wider">(Overdue)</span>}
                </span>
              )}

              <span>
                Added {new Date(task.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
              </span>

              {task.completed && task.completedAt && (
                <span className="text-emerald-600 font-medium">
                  Completed {new Date(task.completedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                </span>
              )}
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-1 opacity-90 sm:opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
            <button
              id={`edit-task-btn-${task.id}`}
              type="button"
              onClick={() => setIsEditing(true)}
              className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700 transition cursor-pointer"
              title="Edit task"
            >
              <Edit2 className="h-4 w-4" />
            </button>
            <button
              id={`delete-task-btn-${task.id}`}
              type="button"
              onClick={handleDelete}
              disabled={isDeleting}
              className="rounded-lg p-1.5 text-stone-300 hover:bg-red-50 hover:text-red-500 transition cursor-pointer"
              title="Delete task"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

