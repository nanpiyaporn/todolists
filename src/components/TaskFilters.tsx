import React from 'react';
import { Search, ArrowUpDown, X } from 'lucide-react';
import { FilterStatus, SortOption, TaskPriority } from '../types';

interface TaskFiltersProps {
  status: FilterStatus;
  onStatusChange: (status: FilterStatus) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  priorityFilter: 'all' | TaskPriority;
  onPriorityFilterChange: (p: 'all' | TaskPriority) => void;
  categoryFilter: string;
  onCategoryFilterChange: (c: string) => void;
  categories: string[];
  sortOption: SortOption;
  onSortChange: (sort: SortOption) => void;
}

export const TaskFilters: React.FC<TaskFiltersProps> = ({
  status,
  onStatusChange,
  searchQuery,
  onSearchChange,
  priorityFilter,
  onPriorityFilterChange,
  categoryFilter,
  onCategoryFilterChange,
  categories,
  sortOption,
  onSortChange,
}) => {
  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        {/* Status Tabs */}
        <div className="flex rounded-2xl border border-stone-200 bg-stone-100 p-1">
          {(['all', 'active', 'completed'] as FilterStatus[]).map((tab) => {
            const isActive = status === tab;
            return (
              <button
                key={tab}
                id={`filter-tab-${tab}`}
                onClick={() => onStatusChange(tab)}
                className={`flex-1 rounded-xl px-3.5 py-1.5 text-xs font-bold capitalize transition cursor-pointer ${
                  isActive
                    ? 'bg-white text-orange-700 shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        {/* Search Box */}
        <div className="relative flex-1 max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-stone-400" />
          <input
            id="task-search-input"
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search tasks..."
            className="w-full rounded-2xl border border-stone-200 bg-white py-1.5 pl-8.5 pr-8 text-xs font-medium text-stone-800 placeholder:text-stone-400 focus:border-orange-500 focus:outline-hidden"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Secondary Filters & Sort */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          {/* Priority filter */}
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">Priority:</span>
            <select
              id="priority-filter-select"
              value={priorityFilter}
              onChange={(e) => onPriorityFilterChange(e.target.value as 'all' | TaskPriority)}
              className="rounded-xl border border-stone-200 bg-white px-2.5 py-1 text-xs font-medium text-stone-700 focus:border-orange-500 focus:outline-hidden"
            >
              <option value="all">All Priorities</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>

          {/* Category filter */}
          {categories.length > 0 && (
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">Category:</span>
              <select
                id="category-filter-select"
                value={categoryFilter}
                onChange={(e) => onCategoryFilterChange(e.target.value)}
                className="rounded-xl border border-stone-200 bg-white px-2.5 py-1 text-xs font-medium text-stone-700 focus:border-orange-500 focus:outline-hidden"
              >
                <option value="all">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Sort option */}
        <div className="flex items-center gap-1.5">
          <ArrowUpDown className="h-3.5 w-3.5 text-stone-400" />
          <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">Sort:</span>
          <select
            id="sort-select"
            value={sortOption}
            onChange={(e) => onSortChange(e.target.value as SortOption)}
            className="rounded-xl border border-stone-200 bg-white px-2.5 py-1 text-xs font-bold text-orange-700 focus:border-orange-500 focus:outline-hidden"
          >
            <option value="created-desc">Recent First</option>
            <option value="created-asc">Oldest First</option>
            <option value="dueDate-asc">Due Date</option>
            <option value="priority-desc">Priority</option>
            <option value="title-asc">Alphabetical (A-Z)</option>
          </select>
        </div>
      </div>
    </div>
  );
};

