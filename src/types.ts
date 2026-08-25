export type TaskPriority = 'low' | 'medium' | 'high';

export interface Task {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  priority: TaskPriority;
  category?: string;
  dueDate?: string;
  createdAt: number;
  updatedAt: number;
  completedAt?: number | null;
}

export type FilterStatus = 'all' | 'active' | 'completed';
export type SortOption = 'created-desc' | 'created-asc' | 'dueDate-asc' | 'priority-desc' | 'title-asc';

export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}
