import React, { useState } from 'react';
import { Clock, CheckCircle, Play, Trash2, AlertCircle, Calendar, Pencil } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import type { Task } from '@/types';
import { useTaskStore } from '@/store';
import { cn } from '@/lib/utils';
import { TaskEditModal } from './TaskEditModal';

interface TaskItemProps {
  task: Task;
  isSelected?: boolean;
  onSelect?: (taskId: string) => void;
  onStartFocus?: (taskId: string) => void;
}

const priorityColors = {
  high: { bg: 'bg-red-50', text: 'text-red-600', border: 'border-l-red-500' },
  medium: { bg: 'bg-amber-50', text: 'text-amber-600', border: 'border-l-amber-500' },
  low: { bg: 'bg-green-50', text: 'text-green-600', border: 'border-l-green-500' },
};

const priorityLabels = {
  high: '高',
  medium: '中',
  low: '低',
};

export const TaskItem: React.FC<TaskItemProps> = ({ task, isSelected, onSelect, onStartFocus }) => {
  const toggleTask = useTaskStore((state) => state.toggleTask);
  const deleteTask = useTaskStore((state) => state.deleteTask);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm('确定要删除这个任务吗？')) {
      deleteTask(task.id);
    }
  };

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsEditModalOpen(true);
  };

  const handleStartFocus = (e: React.MouseEvent) => {
    e.stopPropagation();
    onStartFocus?.(task.id);
  };

  const isCompleted = task.status === 'completed';
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && !isCompleted;
  const priorityStyle = priorityColors[task.priority];

  const formatDate = (date: Date) => {
    const d = new Date(date);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  return (
    <Card
      className={cn(
        'p-3 cursor-pointer transition-all hover:shadow-sm border-l-2 bg-white border-gray-200',
        priorityStyle.border,
        isCompleted && 'opacity-50',
        isSelected && 'ring-1 ring-blue-500 bg-blue-50/50'
      )}
      onClick={() => onSelect?.(task.id)}
    >
      <div className="flex items-center gap-3">
        <div onClick={(e) => e.stopPropagation()}>
          <Checkbox
            checked={isCompleted}
            onCheckedChange={() => toggleTask(task.id)}
            className="data-[state=checked]:bg-green-500 data-[state=checked]:border-green-500"
          />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={cn('text-xs px-1.5 py-0.5 rounded font-medium', priorityStyle.bg, priorityStyle.text)}>
              {priorityLabels[task.priority]}
            </span>
            <span
              className={cn(
                'text-sm truncate',
                isCompleted ? 'line-through text-gray-400' : 'text-gray-800'
              )}
            >
              {task.title}
            </span>
            {isOverdue && (
              <AlertCircle className="h-3.5 w-3.5 text-red-500 flex-shrink-0" />
            )}
          </div>

          <div className="flex items-center gap-3 mt-1 text-xs text-gray-400 flex-wrap">
            {task.dueDate && (
              <span className={cn('flex items-center gap-1', isOverdue && 'text-red-500')}>
                <Calendar className="h-3 w-3" />
                {formatDate(task.dueDate)}
              </span>
            )}
            {task.pomodoroCount > 0 && (
              <span className="flex items-center gap-1">
                <span>🍅</span>
                <span className="text-red-500 font-medium">{task.pomodoroCount}</span>
              </span>
            )}
            {task.totalFocusTime > 0 && (
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {task.totalFocusTime}分钟
              </span>
            )}
            {task.completedAt && (
              <span className="flex items-center gap-1 text-green-600">
                <CheckCircle className="h-3 w-3" />
                {new Date(task.completedAt).toLocaleTimeString('zh-CN', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={handleEdit}
            title="编辑任务"
            className="h-8 w-8 text-gray-400 hover:text-blue-500 hover:bg-blue-50"
          >
            <Pencil className="h-4 w-4" />
          </Button>
          {!isCompleted && (
            <Button
              variant="ghost"
              size="icon"
              onClick={handleStartFocus}
              title="开始专注"
              className="h-8 w-8 text-blue-500 hover:text-blue-600 hover:bg-blue-50"
            >
              <Play className="h-4 w-4" />
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={handleDelete}
            className="h-8 w-8 text-gray-400 hover:text-red-500 hover:bg-red-50"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <TaskEditModal
        task={task}
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
      />
    </Card>
  );
};