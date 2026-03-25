import { create } from 'zustand';
import type { Task, Subtask, TimerSession, PomodoroSettings, TimerState, TaskGroup, ViewMode } from '@/types';
import { dbGetAll, dbPut, dbDelete, initDB } from '@/lib/db';
import type { IDBTask, IDBSession } from '@/lib/db';

// Generate unique ID
const generateId = () => Math.random().toString(36).substring(2, 15);

// Default groups
const defaultGroups: TaskGroup[] = [
  { id: 'todo', name: '待办', color: '#3b82f6', order: 0 },
  { id: 'in-progress', name: '进行中', color: '#f59e0b', order: 1 },
  { id: 'done', name: '已完成', color: '#22c55e', order: 2 },
];

// Task Store
interface TaskState {
  tasks: Task[];
  loading: boolean;
  searchQuery: string;
  viewMode: ViewMode;
  groups: TaskGroup[];
  setSearchQuery: (query: string) => void;
  setViewMode: (mode: ViewMode) => void;
  loadTasks: () => Promise<void>;
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'subtasks' | 'pomodoroCount' | 'totalFocusTime'>) => Promise<Task>;
  updateTask: (id: string, updates: Partial<Task>) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  toggleTask: (id: string) => Promise<void>;
  addSubtask: (taskId: string, title: string) => Promise<void>;
  toggleSubtask: (taskId: string, subtaskId: string) => Promise<void>;
  incrementPomodoro: (taskId: string, duration: number) => Promise<void>;
  moveTask: (taskId: string, groupId: string) => Promise<void>;
  addGroup: (name: string, color: string) => Promise<void>;
  updateGroup: (id: string, updates: Partial<TaskGroup>) => Promise<void>;
  deleteGroup: (id: string) => Promise<void>;
  loadGroups: () => Promise<void>;
}

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: [],
  loading: true,
  searchQuery: '',
  viewMode: 'list',
  groups: defaultGroups,

  setSearchQuery: (query) => set({ searchQuery: query }),
  setViewMode: (mode) => set({ viewMode: mode }),

  loadTasks: async () => {
    try {
      await initDB();
      const dbTasks = await dbGetAll<IDBTask>('tasks');
      const tasks: Task[] = dbTasks.map(t => {
        // 如果没有 groupId，根据 status 设置默认值
        let groupId = t.groupId;
        if (!groupId) {
          if (t.status === 'completed') {
            groupId = 'done';
          } else {
            groupId = 'todo';
          }
        }
        return {
          ...t,
          groupId,
          createdAt: new Date(t.createdAt),
          completedAt: t.completedAt ? new Date(t.completedAt) : undefined,
          dueDate: t.dueDate ? new Date(t.dueDate) : undefined,
        };
      });
      set({ tasks, loading: false });
    } catch (error) {
      console.error('Failed to load tasks:', error);
      set({ loading: false });
    }
  },

  addTask: async (taskData) => {
    const task: Task = {
      ...taskData,
      id: generateId(),
      createdAt: new Date(),
      subtasks: [],
      pomodoroCount: 0,
      totalFocusTime: 0,
      groupId: taskData.groupId || 'todo',
    };
    const dbTask: IDBTask = {
      ...task,
      createdAt: task.createdAt.toISOString(),
      completedAt: task.completedAt?.toISOString(),
      dueDate: task.dueDate?.toISOString(),
    };
    await dbPut('tasks', dbTask);
    set(state => ({ tasks: [...state.tasks, task] }));
    return task;
  },

  updateTask: async (id, updates) => {
    const task = get().tasks.find(t => t.id === id);
    if (!task) return;

    const updatedTask = { ...task, ...updates };
    const dbTask: IDBTask = {
      ...updatedTask,
      createdAt: updatedTask.createdAt.toISOString(),
      completedAt: updatedTask.completedAt?.toISOString(),
      dueDate: updatedTask.dueDate?.toISOString(),
    };
    await dbPut('tasks', dbTask);
    set(state => ({
      tasks: state.tasks.map(t => t.id === id ? updatedTask : t)
    }));
  },

  deleteTask: async (id) => {
    await dbDelete('tasks', id);
    set(state => ({ tasks: state.tasks.filter(t => t.id !== id) }));
  },

  toggleTask: async (id) => {
    const task = get().tasks.find(t => t.id === id);
    if (!task) return;

    const isCompleting = task.status !== 'completed';
    const updates: Partial<Task> = {
      status: isCompleting ? 'completed' : 'pending',
      completedAt: isCompleting ? new Date() : undefined,
      groupId: isCompleting ? 'done' : 'todo',
    };
    await get().updateTask(id, updates);
  },

  addSubtask: async (taskId, title) => {
    const task = get().tasks.find(t => t.id === taskId);
    if (!task) return;

    const subtask: Subtask = { id: generateId(), title, completed: false };
    await get().updateTask(taskId, { subtasks: [...task.subtasks, subtask] });
  },

  toggleSubtask: async (taskId, subtaskId) => {
    const task = get().tasks.find(t => t.id === taskId);
    if (!task) return;

    const subtasks = task.subtasks.map(st =>
      st.id === subtaskId ? { ...st, completed: !st.completed } : st
    );
    await get().updateTask(taskId, { subtasks });
  },

  incrementPomodoro: async (taskId, duration) => {
    const task = get().tasks.find(t => t.id === taskId);
    if (!task) return;

    await get().updateTask(taskId, {
      pomodoroCount: task.pomodoroCount + 1,
      totalFocusTime: task.totalFocusTime + duration,
    });
  },

  moveTask: async (taskId, groupId) => {
    const updates: Partial<Task> = { groupId };
    if (groupId === 'done') {
      updates.status = 'completed';
      updates.completedAt = new Date();
    } else {
      updates.status = 'pending';
      updates.completedAt = undefined;
    }
    await get().updateTask(taskId, updates);
  },

  addGroup: async (name, color) => {
    const groups = get().groups;
    const newGroup: TaskGroup = {
      id: generateId(),
      name,
      color,
      order: groups.length,
    };
    await dbPut('groups', newGroup);
    set(state => ({ groups: [...state.groups, newGroup] }));
  },

  updateGroup: async (id, updates) => {
    const group = get().groups.find(g => g.id === id);
    if (!group) return;
    const updatedGroup = { ...group, ...updates };
    await dbPut('groups', updatedGroup);
    set(state => ({
      groups: state.groups.map(g => g.id === id ? updatedGroup : g)
    }));
  },

  deleteGroup: async (id) => {
    // Don't delete default groups
    if (['todo', 'in-progress', 'done'].includes(id)) return;
    await dbDelete('groups', id);
    // Move tasks in this group to 'todo'
    const tasks = get().tasks.filter(t => t.groupId === id);
    for (const task of tasks) {
      await get().moveTask(task.id, 'todo');
    }
    set(state => ({ groups: state.groups.filter(g => g.id !== id) }));
  },

  loadGroups: async () => {
    try {
      await initDB();
      const dbGroups = await dbGetAll<TaskGroup>('groups');
      if (dbGroups.length > 0) {
        set({ groups: dbGroups.sort((a, b) => a.order - b.order) });
      } else {
        // Initialize default groups
        for (const group of defaultGroups) {
          await dbPut('groups', group);
        }
        set({ groups: defaultGroups });
      }
    } catch (error) {
      console.error('Failed to load groups:', error);
    }
  },
}));

// Timer Store
interface TimerStateStore {
  timerState: TimerState;
  timeRemaining: number;
  currentTaskId: string | null;
  sessionsCompleted: number;
  sessions: TimerSession[];
  settings: PomodoroSettings;
  selectedTaskId: string | null;

  setTimerState: (state: TimerState) => void;
  setTimeRemaining: (time: number) => void;
  setCurrentTaskId: (id: string | null) => void;
  setSelectedTaskId: (id: string | null) => void;
  incrementSessions: () => void;
  addSession: (session: Omit<TimerSession, 'id'>) => Promise<void>;
  loadSessions: () => Promise<void>;
  updateSettings: (settings: Partial<PomodoroSettings>) => void;
  resetTimer: () => void;
}

const defaultSettings: PomodoroSettings = {
  workDuration: 25,
  shortBreakDuration: 5,
  longBreakDuration: 15,
  longBreakInterval: 4,
};

export const useTimerStore = create<TimerStateStore>((set, get) => ({
  timerState: 'idle',
  timeRemaining: defaultSettings.workDuration * 60,
  currentTaskId: null,
  sessionsCompleted: 0,
  sessions: [],
  settings: defaultSettings,
  selectedTaskId: null,

  setTimerState: (state) => set({ timerState: state }),
  setTimeRemaining: (time) => set({ timeRemaining: time }),
  setCurrentTaskId: (id) => set({ currentTaskId: id }),
  setSelectedTaskId: (id) => set({ selectedTaskId: id }),

  incrementSessions: () => set(state => ({ sessionsCompleted: state.sessionsCompleted + 1 })),

  addSession: async (sessionData) => {
    const session: TimerSession = { ...sessionData, id: generateId() };
    const dbSession: IDBSession = {
      ...session,
      startTime: session.startTime.toISOString(),
    };
    await dbPut('sessions', dbSession);
    set(state => ({ sessions: [...state.sessions, session] }));
  },

  loadSessions: async () => {
    try {
      await initDB();
      const dbSessions = await dbGetAll<IDBSession>('sessions');
      const sessions: TimerSession[] = dbSessions.map(s => ({
        ...s,
        startTime: new Date(s.startTime),
      }));
      set({ sessions });
    } catch (error) {
      console.error('Failed to load sessions:', error);
    }
  },

  updateSettings: (updates) => {
    set(state => ({
      settings: { ...state.settings, ...updates },
      timeRemaining: updates.workDuration ? updates.workDuration * 60 : state.timeRemaining,
    }));
  },

  resetTimer: () => set({
    timerState: 'idle',
    timeRemaining: get().settings.workDuration * 60,
    currentTaskId: null,
  }),
}));

// Settings Store
interface SettingsState {
  soundEnabled: boolean;
  notificationEnabled: boolean;
  theme: 'light' | 'dark' | 'system';
  setSoundEnabled: (enabled: boolean) => void;
  setNotificationEnabled: (enabled: boolean) => void;
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  soundEnabled: true,
  notificationEnabled: true,
  theme: 'light',

  setSoundEnabled: (enabled) => set({ soundEnabled: enabled }),
  setNotificationEnabled: (enabled) => set({ notificationEnabled: enabled }),
  setTheme: (theme) => set({ theme }),
}));