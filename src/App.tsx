import React, { useState, useEffect, useMemo } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, signInWithGoogle, logOut } from './lib/firebase';
import { Task, TaskPriority, FilterStatus, SortOption } from './types';
import { Navbar } from './components/Navbar';
import { SignInPrompt } from './components/SignInPrompt';
import { TaskStats } from './components/TaskStats';
import { TaskInput } from './components/TaskInput';
import { TaskFilters } from './components/TaskFilters';
import { TaskItem } from './components/TaskItem';
import { EmptyState } from './components/EmptyState';
import { CheckCheck, Trash2, AlertCircle, Loader2 } from 'lucide-react';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [signInLoading, setSignInLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [tasks, setTasks] = useState<Task[]>([]);
  const [tasksLoading, setTasksLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  // Filters and Sorting
  const [statusFilter, setStatusFilter] = useState<FilterStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<'all' | TaskPriority>('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortOption, setSortOption] = useState<SortOption>('created-desc');

  // Monitor Authentication State
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      (currentUser) => {
        setUser(currentUser);
        setAuthLoading(false);
      },
      (error) => {
        console.error('Auth state change error:', error);
        setAuthError(error.message);
        setAuthLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // Listen to Firestore Tasks in Real Time
  useEffect(() => {
    if (!user) {
      setTasks([]);
      setTasksLoading(false);
      return;
    }

    setTasksLoading(true);
    setSyncError(null);

    const tasksRef = collection(db, 'users', user.uid, 'tasks');
    const q = query(tasksRef, orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const loadedTasks: Task[] = [];
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          loadedTasks.push({
            id: docSnap.id,
            title: data.title || '',
            description: data.description || undefined,
            completed: !!data.completed,
            priority: data.priority || 'medium',
            category: data.category || undefined,
            dueDate: data.dueDate || undefined,
            createdAt: data.createdAt || Date.now(),
            updatedAt: data.updatedAt || Date.now(),
            completedAt: data.completedAt || null,
          });
        });

        setTasks(loadedTasks);
        setTasksLoading(false);
        setIsSyncing(false);
      },
      (err) => {
        console.error('Real-time sync error:', err);
        setSyncError('Failed to sync tasks from cloud. Please check permissions.');
        setTasksLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user]);

  // Auth Handlers
  const handleSignIn = async () => {
    setSignInLoading(true);
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (err: any) {
      if (err?.code !== 'auth/popup-closed-by-user') {
        setAuthError(err?.message || 'Failed to sign in with Google');
      }
    } finally {
      setSignInLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await logOut();
    } catch (err: any) {
      console.error('Error signing out:', err);
    }
  };

  // Task Operations with Real Firestore
  const handleAddTask = async (taskData: {
    title: string;
    description?: string;
    priority: TaskPriority;
    category?: string;
    dueDate?: string;
  }) => {
    if (!user) return;
    setIsAdding(true);
    setIsSyncing(true);

    try {
      const now = Date.now();
      const tasksRef = collection(db, 'users', user.uid, 'tasks');
      await addDoc(tasksRef, {
        title: taskData.title,
        description: taskData.description || null,
        completed: false,
        priority: taskData.priority,
        category: taskData.category || null,
        dueDate: taskData.dueDate || null,
        createdAt: now,
        updatedAt: now,
        completedAt: null,
      });
    } catch (err: any) {
      console.error('Error adding task to Firestore:', err);
      setSyncError('Could not save task to cloud.');
      throw err;
    } finally {
      setIsAdding(false);
    }
  };

  const handleToggleTask = async (taskId: string, currentCompleted: boolean) => {
    if (!user) return;
    setIsSyncing(true);

    try {
      const taskDocRef = doc(db, 'users', user.uid, 'tasks', taskId);
      const now = Date.now();
      await updateDoc(taskDocRef, {
        completed: !currentCompleted,
        completedAt: !currentCompleted ? now : null,
        updatedAt: now,
      });
    } catch (err) {
      console.error('Error toggling task:', err);
      setSyncError('Failed to update task.');
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    if (!user) return;
    setIsSyncing(true);

    try {
      const taskDocRef = doc(db, 'users', user.uid, 'tasks', taskId);
      await deleteDoc(taskDocRef);
    } catch (err) {
      console.error('Error deleting task:', err);
      setSyncError('Failed to delete task.');
      throw err;
    }
  };

  const handleUpdateTask = async (taskId: string, updates: Partial<Task>) => {
    if (!user) return;
    setIsSyncing(true);

    try {
      const taskDocRef = doc(db, 'users', user.uid, 'tasks', taskId);
      await updateDoc(taskDocRef, {
        ...updates,
        updatedAt: Date.now(),
      });
    } catch (err) {
      console.error('Error updating task:', err);
      setSyncError('Failed to save changes.');
      throw err;
    }
  };

  const handleClearCompleted = async () => {
    if (!user) return;
    const completedTasks = tasks.filter((t) => t.completed);
    if (!completedTasks.length) return;

    if (!window.confirm(`Delete all ${completedTasks.length} completed task(s)?`)) {
      return;
    }

    setIsSyncing(true);
    try {
      const batch = writeBatch(db);
      completedTasks.forEach((t) => {
        const taskRef = doc(db, 'users', user.uid, 'tasks', t.id);
        batch.delete(taskRef);
      });
      await batch.commit();
    } catch (err) {
      console.error('Error clearing completed:', err);
      setSyncError('Failed to clear completed tasks.');
    }
  };

  const handleMarkAllCompleted = async () => {
    if (!user) return;
    const pendingTasks = tasks.filter((t) => !t.completed);
    if (!pendingTasks.length) return;

    setIsSyncing(true);
    try {
      const batch = writeBatch(db);
      const now = Date.now();
      pendingTasks.forEach((t) => {
        const taskRef = doc(db, 'users', user.uid, 'tasks', t.id);
        batch.update(taskRef, {
          completed: true,
          completedAt: now,
          updatedAt: now,
        });
      });
      await batch.commit();
    } catch (err) {
      console.error('Error marking all completed:', err);
      setSyncError('Failed to update tasks.');
    }
  };

  // Derive unique categories from user's tasks
  const availableCategories = useMemo(() => {
    const set = new Set<string>();
    tasks.forEach((t) => {
      if (t.category) set.add(t.category);
    });
    return Array.from(set);
  }, [tasks]);

  // Filter & Sort Tasks
  const filteredTasks = useMemo(() => {
    return tasks
      .filter((task) => {
        // Status filter
        if (statusFilter === 'active' && task.completed) return false;
        if (statusFilter === 'completed' && !task.completed) return false;

        // Priority filter
        if (priorityFilter !== 'all' && task.priority !== priorityFilter) return false;

        // Category filter
        if (categoryFilter !== 'all' && task.category !== categoryFilter) return false;

        // Search query
        if (searchQuery.trim()) {
          const queryLower = searchQuery.toLowerCase();
          const matchTitle = task.title.toLowerCase().includes(queryLower);
          const matchDesc = task.description?.toLowerCase().includes(queryLower);
          const matchCategory = task.category?.toLowerCase().includes(queryLower);
          if (!matchTitle && !matchDesc && !matchCategory) return false;
        }

        return true;
      })
      .sort((a, b) => {
        switch (sortOption) {
          case 'created-desc':
            return b.createdAt - a.createdAt;
          case 'created-asc':
            return a.createdAt - b.createdAt;
          case 'dueDate-asc': {
            if (!a.dueDate && !b.dueDate) return b.createdAt - a.createdAt;
            if (!a.dueDate) return 1;
            if (!b.dueDate) return -1;
            return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
          }
          case 'priority-desc': {
            const priorityWeight = { high: 3, medium: 2, low: 1 };
            return priorityWeight[b.priority] - priorityWeight[a.priority];
          }
          case 'title-asc':
            return a.title.localeCompare(b.title);
          default:
            return b.createdAt - a.createdAt;
        }
      });
  }, [tasks, statusFilter, priorityFilter, categoryFilter, searchQuery, sortOption]);

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-stone-100 text-stone-600">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-orange-600" />
          <span className="text-xs font-bold uppercase tracking-wider text-stone-500">Connecting to TaskFlow...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-100 text-stone-900 flex flex-col font-sans selection:bg-orange-200 selection:text-orange-950">
      <Navbar user={user} onSignOut={handleSignOut} isSyncing={isSyncing} />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
        {!user ? (
          <SignInPrompt
            onSignIn={handleSignIn}
            isLoading={signInLoading}
            error={authError}
          />
        ) : (
          <div className="space-y-6">
            {/* Sync Error Alert */}
            {syncError && (
              <div className="flex items-center justify-between rounded-2xl border border-red-200 bg-red-50 p-4 text-xs font-medium text-red-700 shadow-xs">
                <div className="flex items-center gap-2.5">
                  <AlertCircle className="h-4 w-4 shrink-0 text-red-500" />
                  <span>{syncError}</span>
                </div>
                <button
                  onClick={() => setSyncError(null)}
                  className="font-bold underline cursor-pointer hover:text-red-900"
                >
                  Dismiss
                </button>
              </div>
            )}

            {/* Bento Grid Layout */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
              {/* Left Column: Lists, Categories & Cloud Info (Col 1-3) */}
              <div className="space-y-6 lg:col-span-3">
                {/* Lists Bento Tile */}
                <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-stone-400">
                    Categories & Views
                  </h3>
                  <div className="mt-4 space-y-1.5">
                    <button
                      onClick={() => {
                        setStatusFilter('all');
                        setCategoryFilter('all');
                      }}
                      className={`flex w-full items-center justify-between rounded-2xl px-3.5 py-2.5 text-xs font-bold transition cursor-pointer ${
                        statusFilter === 'all' && categoryFilter === 'all'
                          ? 'bg-orange-50 text-orange-800 shadow-2xs'
                          : 'text-stone-600 hover:bg-stone-50 hover:text-stone-900'
                      }`}
                    >
                      <span>All Tasks</span>
                      <span
                        className={`rounded-lg px-2 py-0.5 text-[11px] font-bold ${
                          statusFilter === 'all' && categoryFilter === 'all'
                            ? 'bg-orange-200 text-orange-900'
                            : 'bg-stone-100 text-stone-600'
                        }`}
                      >
                        {tasks.length}
                      </span>
                    </button>

                    <button
                      onClick={() => setStatusFilter('active')}
                      className={`flex w-full items-center justify-between rounded-2xl px-3.5 py-2.5 text-xs font-bold transition cursor-pointer ${
                        statusFilter === 'active'
                          ? 'bg-orange-50 text-orange-800 shadow-2xs'
                          : 'text-stone-600 hover:bg-stone-50 hover:text-stone-900'
                      }`}
                    >
                      <span>Active</span>
                      <span
                        className={`rounded-lg px-2 py-0.5 text-[11px] font-bold ${
                          statusFilter === 'active'
                            ? 'bg-orange-200 text-orange-900'
                            : 'bg-stone-100 text-stone-600'
                        }`}
                      >
                        {tasks.filter((t) => !t.completed).length}
                      </span>
                    </button>

                    <button
                      onClick={() => setStatusFilter('completed')}
                      className={`flex w-full items-center justify-between rounded-2xl px-3.5 py-2.5 text-xs font-bold transition cursor-pointer ${
                        statusFilter === 'completed'
                          ? 'bg-orange-50 text-orange-800 shadow-2xs'
                          : 'text-stone-600 hover:bg-stone-50 hover:text-stone-900'
                      }`}
                    >
                      <span>Completed</span>
                      <span
                        className={`rounded-lg px-2 py-0.5 text-[11px] font-bold ${
                          statusFilter === 'completed'
                            ? 'bg-orange-200 text-orange-900'
                            : 'bg-stone-100 text-stone-600'
                        }`}
                      >
                        {tasks.filter((t) => t.completed).length}
                      </span>
                    </button>
                  </div>

                  {availableCategories.length > 0 && (
                    <div className="mt-5 border-t border-stone-100 pt-4">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                        Custom Tags
                      </span>
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {availableCategories.map((cat) => {
                          const isActive = categoryFilter === cat;
                          const count = tasks.filter((t) => t.category === cat).length;
                          return (
                            <button
                              key={cat}
                              onClick={() => setCategoryFilter(isActive ? 'all' : cat)}
                              className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                                isActive
                                  ? 'border-orange-300 bg-orange-50 text-orange-800'
                                  : 'border-stone-200 bg-white text-stone-600 hover:border-stone-300 hover:text-stone-900'
                              }`}
                            >
                              <span>{cat}</span>
                              <span className="text-[10px] text-stone-400 font-normal">({count})</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* Cloud Sync Bento Tile */}
                <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-widest text-stone-400">
                      Cloud Database
                    </h3>
                    <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  </div>
                  <div className="mt-3 space-y-2 text-xs text-stone-600">
                    <div className="flex items-center justify-between py-1 border-b border-stone-100">
                      <span className="text-stone-400">Storage:</span>
                      <span className="font-semibold text-stone-800">Firebase Firestore</span>
                    </div>
                    <div className="flex items-center justify-between py-1 border-b border-stone-100">
                      <span className="text-stone-400">Sync Mode:</span>
                      <span className="font-semibold text-emerald-600">Real-time Snapshot</span>
                    </div>
                    <div className="flex items-center justify-between py-1">
                      <span className="text-stone-400">Security:</span>
                      <span className="font-semibold text-stone-800">User Isolated</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Center Column: Main Task Manager (Col 4-9) */}
              <div className="space-y-6 lg:col-span-6">
                <div className="rounded-3xl border border-stone-200 bg-white p-6 sm:p-7 shadow-sm">
                  <div className="flex items-center justify-between mb-5">
                    <div>
                      <h2 className="text-xl font-bold tracking-tight text-stone-900">
                        My Tasks
                      </h2>
                      <p className="text-xs text-stone-400 mt-0.5">
                        Manage and track your private tasks in real time
                      </p>
                    </div>
                    <span className="rounded-xl bg-stone-100 px-3 py-1 text-xs font-bold text-stone-600">
                      {filteredTasks.length} {filteredTasks.length === 1 ? 'item' : 'items'}
                    </span>
                  </div>

                  <div className="space-y-5">
                    {/* Task Input Creation */}
                    <TaskInput onAddTask={handleAddTask} isAdding={isAdding} />

                    {/* Task Filters & Controls */}
                    {tasks.length > 0 && (
                      <TaskFilters
                        status={statusFilter}
                        onStatusChange={setStatusFilter}
                        searchQuery={searchQuery}
                        onSearchChange={setSearchQuery}
                        priorityFilter={priorityFilter}
                        onPriorityFilterChange={setPriorityFilter}
                        categoryFilter={categoryFilter}
                        onCategoryFilterChange={setCategoryFilter}
                        categories={availableCategories}
                        sortOption={sortOption}
                        onSortChange={setSortOption}
                      />
                    )}

                    {/* Task List */}
                    <div className="space-y-2.5 pt-1">
                      {tasksLoading ? (
                        <div className="flex flex-col items-center justify-center rounded-2xl border border-stone-100 bg-stone-50 p-12 text-center">
                          <Loader2 className="h-6 w-6 animate-spin text-orange-600" />
                          <span className="mt-2 text-xs font-medium text-stone-500">
                            Loading your tasks...
                          </span>
                        </div>
                      ) : filteredTasks.length > 0 ? (
                        filteredTasks.map((task) => (
                          <TaskItem
                            key={task.id}
                            task={task}
                            onToggle={handleToggleTask}
                            onDelete={handleDeleteTask}
                            onUpdate={handleUpdateTask}
                          />
                        ))
                      ) : (
                        <EmptyState
                          filterStatus={statusFilter}
                          hasSearchQuery={
                            !!searchQuery.trim() ||
                            priorityFilter !== 'all' ||
                            categoryFilter !== 'all'
                          }
                          onClearFilters={() => {
                            setStatusFilter('all');
                            setSearchQuery('');
                            setPriorityFilter('all');
                            setCategoryFilter('all');
                          }}
                        />
                      )}
                    </div>

                    {/* Batch Action Bar */}
                    {tasks.length > 0 && !tasksLoading && (
                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 pt-4 text-xs text-stone-500">
                        <span>
                          Showing {filteredTasks.length} of {tasks.length} task
                          {tasks.length === 1 ? '' : 's'}
                        </span>
                        <div className="flex items-center gap-3">
                          {tasks.some((t) => !t.completed) && (
                            <button
                              id="mark-all-done-btn"
                              type="button"
                              onClick={handleMarkAllCompleted}
                              className="inline-flex items-center gap-1 font-semibold text-stone-600 hover:text-orange-700 transition cursor-pointer"
                            >
                              <CheckCheck className="h-3.5 w-3.5" />
                              <span>Mark all completed</span>
                            </button>
                          )}
                          {tasks.some((t) => t.completed) && (
                            <button
                              id="clear-completed-btn"
                              type="button"
                              onClick={handleClearCompleted}
                              className="inline-flex items-center gap-1 font-semibold text-red-600 hover:text-red-700 transition cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              <span>Clear completed</span>
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Column: Bento Productivity & Insights (Col 10-12) */}
              <div className="space-y-6 lg:col-span-3">
                {/* Task Overview Stats (Productivity Card + Quick Stats) */}
                <TaskStats tasks={tasks} />

                {/* Insights / Priority Breakdown Bento Tile */}
                <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-stone-400">
                    Priority Breakdown
                  </h3>
                  <div className="mt-4 space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-red-500" />
                        <span className="font-semibold text-stone-700">High Priority</span>
                      </div>
                      <span className="rounded-lg bg-red-50 px-2 py-0.5 font-bold text-red-700 border border-red-100">
                        {tasks.filter((t) => t.priority === 'high' && !t.completed).length} active
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-amber-500" />
                        <span className="font-semibold text-stone-700">Medium Priority</span>
                      </div>
                      <span className="rounded-lg bg-amber-50 px-2 py-0.5 font-bold text-amber-700 border border-amber-100">
                        {tasks.filter((t) => t.priority === 'medium' && !t.completed).length} active
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-emerald-500" />
                        <span className="font-semibold text-stone-700">Low Priority</span>
                      </div>
                      <span className="rounded-lg bg-emerald-50 px-2 py-0.5 font-bold text-emerald-700 border border-emerald-100">
                        {tasks.filter((t) => t.priority === 'low' && !t.completed).length} active
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

