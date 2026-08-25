import React from 'react';
import { CheckSquare, LogOut, User as UserIcon, Zap } from 'lucide-react';
import { User } from 'firebase/auth';

interface NavbarProps {
  user: User | null;
  onSignOut: () => void;
  isSyncing?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({ user, onSignOut, isSyncing = false }) => {
  return (
    <header className="sticky top-0 z-30 border-b border-stone-200/80 bg-stone-50/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6">
        {/* Brand & Live Sync Status */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-600 text-white font-bold text-lg shadow-sm shadow-orange-200">
            T
          </div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-bold tracking-tight text-stone-900">TaskFlow</h1>
            <div
              id="sync-status-indicator"
              className="flex items-center gap-1.5 rounded-full border border-orange-200 bg-orange-50 px-2.5 py-0.5 text-[11px] font-semibold text-orange-700 uppercase tracking-wider"
              title={isSyncing ? 'Syncing changes to Firestore...' : 'Live Real-time Sync Active'}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  isSyncing ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500 animate-pulse'
                }`}
              />
              <span className="text-[11px]">{isSyncing ? 'Syncing' : 'Live Sync'}</span>
            </div>
          </div>
        </div>

        {/* User Profile & Sign Out */}
        {user && (
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-3 text-right">
              <div className="hidden flex-col sm:flex">
                <span className="text-sm font-semibold text-stone-900 leading-tight">
                  {user.displayName || user.email?.split('@')[0]}
                </span>
                <span className="text-xs text-stone-500 leading-tight truncate max-w-[160px]">
                  {user.email}
                </span>
              </div>
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || 'User profile'}
                  className="h-10 w-10 rounded-full border-2 border-white shadow-xs object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-orange-100 text-orange-700 font-bold shadow-xs">
                  <UserIcon className="h-4 w-4" />
                </div>
              )}
            </div>

            <button
              id="sign-out-btn"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-stone-600 transition hover:bg-stone-100 hover:text-stone-900 cursor-pointer shadow-2xs active:scale-[0.98]"
              title="Sign Out"
            >
              <LogOut className="h-3.5 w-3.5 text-stone-400" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

