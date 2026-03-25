import React, { useState, useMemo } from 'react';
import { CheckCircle, Clock, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { TaskItem } from './TaskItem';
import { QuickAddTask } from './QuickAddTask';
import { useTaskStore, useTimerStore } from '@/store';

type FilterType = 'all' | 'pending' | 'completed';
type SortType = 'createdAt' | 'priority' | 'dueDate';

interface TaskListPageProps {
  onNavigate?: (page: 'timer') => void;
}

export const TaskListPage: React.FC<TaskListPageProps> = ({ onNavigate }) => {
  const [filter, setFilter] = useState<FilterType>('all');
  const [sortBy, setSortBy] = useState<SortType>('createdAt');

  const tasks = useTaskStore((state) => state.tasks);
  const loading = useTaskStore((state) => state.loading);
  const searchQuery = useTaskStore((state) => state.searchQuery);
  const setSearchQuery = useTaskStore((state) => state.setSearchQuery);
  const selectedTaskId = useTimerStore((state) => state.selectedTaskId);
  const setSelectedTaskId = useTimerStore((state) => state.setSelectedTaskId);

  const filteredTasks = useMemo(() => {
    let result = [...tasks];

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (t) =>
          t.title.toLowerCase().includes(query) ||
          t.description?.toLowerCase().includes(query)
      );
    }

    if (filter === 'pending') {
      result = result.filter((t) => t.status === 'pending');
    } else if (filter === 'completed') {
      result = result.filter((t) => t.status === 'completed');
    }

    if (sortBy === 'priority') {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      result.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
    } else if (sortBy === 'dueDate') {
      result.sort((a, b) => {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      });
    } else {
      result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    return result;
  }, [tasks, filter, sortBy, searchQuery]);

  const pendingCount = tasks.filter((t) => t.status === 'pending').length;
  const completedCount = tasks.filter((t) => t.status === 'completed').length;

  const handleSelectTask = (taskId: string) => {
    const task = tasks.find((t) => t.id === taskId);
    if (task && task.status === 'pending') {
      setSelectedTaskId(selectedTaskId === taskId ? null : taskId);
    }
  };

  const handleStartFocus = (taskId: string) => {
    setSelectedTaskId(taskId);
    onNavigate?.('timer');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full bg-gray-50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* Header */}
      <header className="px-6 py-4 border-b bg-white border-gray-200 flex-shrink-0">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-xl font-bold text-gray-800">任务列表</h1>
            <p className="text-sm text-gray-400 mt-0.5">
              管理你的待办事项
            </p>
          </div>

          {/* Stats */}
          <div className="flex items-center gap-6 text-sm">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 rounded-lg">
              <Clock className="h-4 w-4 text-blue-500" />
              <span className="text-blue-600 font-semibold">{pendingCount}</span>
              <span className="text-gray-500">待办</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 bg-green-50 rounded-lg">
              <CheckCircle className="h-4 w-4 text-green-500" />
              <span className="text-green-600 font-semibold">{completedCount}</span>
              <span className="text-gray-500">已完成</span>
            </div>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="flex items-center gap-3">
          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="搜索任务..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-8 h-9 border-gray-200 focus:border-blue-500"
            />
            {searchQuery && (
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-1 top-1/2 -translate-y-1/2 h-6 w-6"
                onClick={() => setSearchQuery('')}
              >
                <X className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>

          {/* Filter Tabs */}
          <div className="flex items-center bg-gray-100 rounded-lg p-0.5">
            {[
              { value: 'all', label: '全部' },
              { value: 'pending', label: '待办' },
              { value: 'completed', label: '已完成' },
            ].map((f) => (
              <Button
                key={f.value}
                variant="ghost"
                size="sm"
                onClick={() => setFilter(f.value as FilterType)}
                className={cn(
                  "h-7 text-xs rounded-md font-medium transition-all",
                  filter === f.value
                    ? 'bg-white text-gray-800 shadow-sm'
                    : 'text-gray-600 hover:bg-gray-50'
                )}
              >
                {f.label}
              </Button>
            ))}
          </div>

          {/* Sort */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortType)}
            className="h-9 text-sm border border-gray-200 rounded-lg px-3 bg-white focus:border-blue-500 outline-none"
          >
            <option value="createdAt">按创建时间</option>
            <option value="priority">按优先级</option>
            <option value="dueDate">按截止日期</option>
          </select>
        </div>
      </header>

      {/* Quick Add */}
      <div className="px-6 py-3 border-b bg-white border-gray-200 flex-shrink-0">
        <QuickAddTask placeholder="输入任务名称，按 Enter 快速创建..." />
      </div>

      {/* Task List */}
      <div className="flex-1 overflow-auto px-6 py-4">
        {filteredTasks.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            {searchQuery
              ? '没有找到匹配的任务'
              : filter === 'all'
              ? '还没有任务，创建一个吧！'
              : '没有符合条件的任务'}
          </div>
        ) : (
          <div className="space-y-2">
            {filteredTasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                isSelected={selectedTaskId === task.id}
                onSelect={handleSelectTask}
                onStartFocus={handleStartFocus}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

function cn(...args: any[]) {
  return args.filter(Boolean).join(' ');
}