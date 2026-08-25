import React, { useState } from 'react';
import { Plus, Calendar, Tag, ChevronDown, ChevronUp, Loader2 } from 'lucide-react';
import { TaskPriority } from '../types';

interface TaskInputProps {
  onAddTask: (task: {
    title: string;
    description?: string;
    priority: TaskPriority;
    category?: string;
    dueDate?: string;
  }) => Promise<void>;
  isAdding: boolean;
}

const CATEGORIES = ['General', 'Work', 'Personal', 'Shopping', 'Health', 'Project'];

export const TaskInput: React.FC<TaskInputProps> = ({ onAddTask, isAdding }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [category, setCategory] = useState('General');
  const [dueDate, setDueDate] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || isAdding) return;

    try {
      await onAddTask({
        title: title.trim(),
        description: description.trim() ? description.trim() : undefined,
        priority,
        category: category || undefined,
        dueDate: dueDate || undefined,
      });

      setTitle('');
      setDescription('');
      setPriority('medium');
      setCategory('General');
      setDueDate('');
      setIsExpanded(false);
    } catch (err) {
      console.error('Error adding task:', err);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-stone-200 bg-white p-2.5 shadow-sm shadow-stone-100 transition focus-within:border-orange-500 focus-within:ring-2 focus-within:ring-orange-100"
    >
      <div className="flex items-center gap-2">
        <input
          id="task-title-input"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add a new task..."
          className="flex-1 bg-transparent px-3 py-2 text-sm font-medium text-stone-800 placeholder:text-stone-400 focus:outline-hidden"
          disabled={isAdding}
        />

        <button
          type="button"
          onClick={() => setIsExpanded(!isExpanded)}
          className={`flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
            isExpanded
              ? 'bg-orange-50 text-orange-700'
              : 'text-stone-500 hover:bg-stone-100 hover:text-stone-700'
          }`}
          title="Toggle task options"
        >
          <span>Options</span>
          {isExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </button>

        <button
          id="add-task-btn"
          type="submit"
          disabled={!title.trim() || isAdding}
          className="inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-orange-600/20 transition hover:bg-orange-700 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          {isAdding ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Plus className="h-4 w-4" />
          )}
          <span>Add Task</span>
        </button>
      </div>

      {isExpanded && (
        <div className="mt-3 space-y-3 border-t border-stone-100 px-2 pt-3">
          <div>
            <textarea
              id="task-description-input"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add optional notes or description..."
              rows={2}
              className="w-full resize-none rounded-xl border border-stone-200 p-2.5 text-xs text-stone-800 placeholder:text-stone-400 focus:border-orange-500 focus:outline-hidden"
              disabled={isAdding}
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Priority */}
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">Priority:</span>
              <div className="flex rounded-xl border border-stone-200 bg-stone-50 p-0.5 text-xs">
                {(['low', 'medium', 'high'] as TaskPriority[]).map((p) => {
                  const isActive = priority === p;
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPriority(p)}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-bold capitalize transition cursor-pointer ${
                        isActive
                          ? p === 'high'
                            ? 'bg-red-500 text-white shadow-xs'
                            : p === 'medium'
                            ? 'bg-amber-500 text-white shadow-xs'
                            : 'bg-emerald-600 text-white shadow-xs'
                          : 'text-stone-600 hover:text-stone-900'
                      }`}
                    >
                      {p}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Category */}
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">Category:</span>
              <select
                id="task-category-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="rounded-xl border border-stone-200 bg-white px-2.5 py-1 text-xs font-medium text-stone-700 focus:border-orange-500 focus:outline-hidden"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Due Date */}
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">Due:</span>
              <input
                id="task-duedate-input"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="rounded-xl border border-stone-200 bg-white px-2.5 py-1 text-xs font-medium text-stone-700 focus:border-orange-500 focus:outline-hidden"
              />
            </div>
          </div>
        </div>
      )}
    </form>
  );
};

