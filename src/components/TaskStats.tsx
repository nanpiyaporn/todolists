import React from 'react';
import { CheckCircle2, Clock, ListTodo, TrendingUp } from 'lucide-react';
import { Task } from '../types';

interface TaskStatsProps {
  tasks: Task[];
}

export const TaskStats: React.FC<TaskStatsProps> = ({ tasks }) => {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const pending = total - completed;
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

  // Compute daily / mock distribution bars based on actual completed ratios
  const bars = [
    { label: 'M', height: total > 0 ? Math.max(20, Math.min(100, Math.round((completed / (total || 1)) * 50 + 20))) : 30 },
    { label: 'T', height: total > 0 ? Math.max(25, Math.min(100, Math.round((completed / (total || 1)) * 70 + 15))) : 50 },
    { label: 'W', height: total > 0 ? Math.max(15, Math.min(100, Math.round((completed / (total || 1)) * 40 + 25))) : 40 },
    { label: 'T', height: total > 0 ? Math.max(35, Math.min(100, Math.round((completed / (total || 1)) * 90 + 10))) : 80 },
    { label: 'F', height: percent > 0 ? Math.min(100, percent) : 95, isCurrent: true },
    { label: 'S', height: total > 0 ? Math.max(20, Math.min(100, Math.round((completed / (total || 1)) * 60 + 15))) : 45 },
    { label: 'S', height: total > 0 ? Math.max(15, Math.min(100, Math.round((completed / (total || 1)) * 55 + 20))) : 60 },
  ];

  return (
    <div className="flex flex-col gap-4">
      {/* Primary Dark Orange Bento Tile: Productivity & Chart */}
      <div className="flex flex-col justify-between rounded-3xl bg-orange-600 p-6 text-white shadow-lg shadow-orange-600/25">
        <div>
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-widest text-orange-100/90">Productivity</h3>
            <TrendingUp className="h-4 w-4 text-orange-200" />
          </div>
          <p className="mt-2 text-3xl font-bold tracking-tight">{percent}%</p>
          <p className="mt-0.5 text-xs text-orange-100/90">
            {completed} of {total} task{total === 1 ? '' : 's'} completed
          </p>
        </div>

        <div className="mt-5 flex h-24 items-end justify-between gap-1.5 pt-2">
          {bars.map((bar, i) => (
            <div key={i} className="flex flex-1 flex-col items-center gap-1.5 h-full justify-end">
              <div
                className={`w-full rounded-t-lg transition-all duration-500 ease-out ${
                  bar.isCurrent
                    ? 'bg-white shadow-inner shadow-orange-600/40'
                    : 'bg-orange-400/80 hover:bg-orange-300'
                }`}
                style={{ height: `${bar.height}%` }}
                title={`${bar.height}%`}
              />
              <span className="text-[10px] font-medium text-orange-200">{bar.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Mini Metric Bento Tiles */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-3xl border border-stone-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-stone-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Active</span>
            <Clock className="h-3.5 w-3.5 text-amber-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold tracking-tight text-stone-900">{pending}</span>
            <span className="text-[11px] text-stone-500">pending</span>
          </div>
        </div>

        <div className="rounded-3xl border border-stone-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-stone-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Done</span>
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold tracking-tight text-stone-900">{completed}</span>
            <span className="text-[11px] text-stone-500">done</span>
          </div>
        </div>
      </div>
    </div>
  );
};

