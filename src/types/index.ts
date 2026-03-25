// Task types
export interface Task {
  id: string;
  title: string;
  description?: string;
  status: 'pending' | 'completed' | 'archived';
  priority: 'high' | 'medium' | 'low';
  categoryId?: string;
  groupId?: string;  // 分组ID
  dueDate?: Date;
  createdAt: Date;
  completedAt?: Date;
  subtasks: Subtask[];
  pomodoroCount: number;
  totalFocusTime: number;
}

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Category {
  id: string;
  name: string;
  color: string;
  icon?: string;
}

// Task Group (看板分组)
export interface TaskGroup {
  id: string;
  name: string;
  color: string;
  order: number;
}

// Timer types
export type TimerState = 'idle' | 'working' | 'short_break' | 'long_break' | 'paused';

export interface TimerSession {
  id: string;
  taskId?: string;
  startTime: Date;
  duration: number;
  completed: boolean;
  sessionType: 'work' | 'short_break' | 'long_break';
}

// Settings types
export interface PomodoroSettings {
  workDuration: number;
  shortBreakDuration: number;
  longBreakDuration: number;
  longBreakInterval: number;
}

export interface AppSettings {
  pomodoro: PomodoroSettings;
  soundEnabled: boolean;
  notificationEnabled: boolean;
  theme: 'light' | 'dark' | 'system';
}

// View types
export type ViewMode = 'list' | 'board';