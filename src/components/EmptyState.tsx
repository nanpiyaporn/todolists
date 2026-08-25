import React from 'react';
import { ClipboardList, CheckCircle2, SearchX } from 'lucide-react';
import { FilterStatus } from '../types';

interface EmptyStateProps {
  filterStatus: FilterStatus;
  hasSearchQuery: boolean;
  onClearFilters?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  filterStatus,
  hasSearchQuery,
  onClearFilters,
}) => {
  if (hasSearchQuery) {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-stone-200 bg-stone-50/60 p-8 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-stone-100 text-stone-400">
          <SearchX className="h-6 w-6" />
        </div>
        <h3 className="mt-3 text-sm font-bold text-stone-800">No matching tasks found</h3>
        <p className="mt-1 text-xs text-stone-500 max-w-xs leading-relaxed">
          We couldn't find any tasks matching your search or active filters.
        </p>
        {onClearFilters && (
          <button
            onClick={onClearFilters}
            className="mt-4 text-xs font-bold text-orange-600 underline underline-offset-2 hover:text-orange-800 cursor-pointer"
          >
            Clear all filters
          </button>
        )}
      </div>
    );
  }

  if (filterStatus === 'completed') {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-stone-200 bg-stone-50/60 p-8 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h3 className="mt-3 text-sm font-bold text-stone-800">No completed tasks yet</h3>
        <p className="mt-1 text-xs text-stone-500 max-w-xs leading-relaxed">
          When you complete tasks, they will appear here in your completed archive.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-stone-200 bg-stone-50/60 p-10 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 text-orange-600">
        <ClipboardList className="h-6 w-6" />
      </div>
      <h3 className="mt-3.5 text-base font-bold text-stone-900">Your task list is empty</h3>
      <p className="mt-1 text-xs text-stone-500 max-w-sm leading-relaxed">
        Add your first task above. Everything stays synchronized in real time across devices with Firestore.
      </p>
    </div>
  );
};

