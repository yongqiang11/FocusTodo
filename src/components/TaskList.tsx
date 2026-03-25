import React, { useState, useMemo, useEffect } from 'react';
import { ListTodo, CheckCircle, Clock, LayoutGrid, List, Search, X, FolderPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { TaskItem } from './TaskItem';
import { QuickAddTask } from './QuickAddTask';
import { BoardView } from './BoardView';
import { useTaskStore, useTimerStore } from '@/store';

type FilterType = 'all' | 'pending' | 'completed';
type SortType = 'createdAt' | 'priority' | 'dueDate';

export const TaskList: React.FC = () => {
  const [filter, setFilter] = useState<FilterType>('all');
  const [sortBy, setSortBy] = useState<SortType>('createdAt');
  const [showNewGroupInput, setShowNewGroupInput] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');

  const tasks = useTaskStore((state) => state.tasks);
  const loading = useTaskStore((state) => state.loading);
  const searchQuery = useTaskStore((state) => state.searchQuery);
  const setSearchQuery = useTaskStore((state) => state.setSearchQuery);
  const viewMode = useTaskStore((state) => state.viewMode);
  const setViewMode = useTaskStore((state) => state.setViewMode);
  const addGroup = useTaskStore((state) => state.addGroup);
  const loadGroups = useTaskStore((state) => state.loadGroups);
  const selectedTaskId = useTimerStore((state) => state.selectedTaskId);
  const setSelectedTaskId = useTimerStore((state) => state.setSelectedTaskId);

  useEffect(() => {
    loadGroups();
  }, [loadGroups]);

  const filteredTasks = useMemo(() => {
    let result = [...tasks];

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (t) =>
          t.title.toLowerCase().includes(query) ||
          t.description?.toLowerCase().includes(query)
      );
    }

    // Status filter
    if (filter === 'pending') {
      result = result.filter((t) => t.status === 'pending');
    } else if (filter === 'completed') {
      result = result.filter((t) => t.status === 'completed');
    }

    // Sort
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

  const handleAddGroup = () => {
    if (newGroupName.trim()) {
      addGroup(newGroupName.trim(), '#6366f1');
      setNewGroupName('');
      setShowNewGroupInput(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <ListTodo className="h-5 w-5" />
            任务列表
          </h2>
          <div className="flex items-center gap-2">
            <Button
              variant={viewMode === 'list' ? 'default' : 'outline'}
              size="icon"
              onClick={() => setViewMode('list')}
              title="列表视图"
            >
              <List className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === 'board' ? 'default' : 'outline'}
              size="icon"
              onClick={() => setViewMode('board')}
              title="看板视图"
            >
              <LayoutGrid className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Search */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="搜索任务..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 pr-8"
          />
          {searchQuery && (
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-1 top-1/2 -translate-y-1/2 h-6 w-6"
              onClick={() => setSearchQuery('')}
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>

        {/* Stats */}
        <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
          <span className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            {pendingCount} 待办
          </span>
          <span className="flex items-center gap-1">
            <CheckCircle className="h-4 w-4" />
            {completedCount} 已完成
          </span>
        </div>

        {/* Filters - only show in list mode */}
        {viewMode === 'list' && (
          <div className="flex items-center gap-2 flex-wrap">
            {[
              { value: 'all', label: '全部' },
              { value: 'pending', label: '待办' },
              { value: 'completed', label: '已完成' },
            ].map((f) => (
              <Button
                key={f.value}
                variant={filter === f.value ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilter(f.value as FilterType)}
              >
                {f.label}
              </Button>
            ))}

            <div className="flex-1" />

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortType)}
              className="text-sm border rounded px-2 py-1 bg-background"
            >
              <option value="createdAt">按创建时间</option>
              <option value="priority">按优先级</option>
              <option value="dueDate">按截止日期</option>
            </select>
          </div>
        )}

        {/* Board mode - add group button */}
        {viewMode === 'board' && (
          <div className="flex items-center gap-2">
            {showNewGroupInput ? (
              <div className="flex items-center gap-2 flex-1">
                <Input
                  placeholder="输入分组名称"
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleAddGroup();
                    if (e.key === 'Escape') {
                      setShowNewGroupInput(false);
                      setNewGroupName('');
                    }
                  }}
                  autoFocus
                  className="h-8"
                />
                <Button size="sm" onClick={handleAddGroup} disabled={!newGroupName.trim()}>
                  添加
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setShowNewGroupInput(false);
                    setNewGroupName('');
                  }}
                >
                  取消
                </Button>
              </div>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowNewGroupInput(true)}
              >
                <FolderPlus className="h-4 w-4 mr-2" />
                添加分组
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Content */}
      {viewMode === 'board' ? (
        <BoardView onSelectTask={handleSelectTask} selectedTaskId={selectedTaskId} />
      ) : (
        <div className="flex-1 overflow-auto p-4">
          {/* Quick Add Task */}
          <div className="mb-4">
            <QuickAddTask />
          </div>

          {filteredTasks.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              {searchQuery
                ? '没有找到匹配的任务'
                : filter === 'all'
                ? '还没有任务，创建一个吧！'
                : '没有符合条件的任务'}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredTasks.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  isSelected={selectedTaskId === task.id}
                  onSelect={handleSelectTask}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};