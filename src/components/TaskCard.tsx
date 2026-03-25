import React, { useState } from 'react';
import { Clock, Play, Trash2, AlertCircle, GripVertical, Calendar, Pencil } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import type { Task } from '@/types';
import { useTaskStore } from '@/store';
import { cn } from '@/lib/utils';
import { TaskEditModal } from './TaskEditModal';

interface TaskCardProps {
  task: Task;
  onSelect?: (taskId: string) => void;
  isSelected?: boolean;
  isDragging?: boolean;
}

const priorityColors = {
  high: 'bg-red-100 text-red-700',
  medium: 'bg-amber-100 text-amber-700',
  low: 'bg-green-100 text-green-700',
};

const priorityLabels = {
  high: '高',
  medium: '中',
  low: '低',
};

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onSelect,
  isSelected,
  isDragging,
}) => {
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

  const isCompleted = task.status === 'completed';
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && !isCompleted;

  const formatDate = (date: Date) => {
    const d = new Date(date);
    return `${d.getMonth() + 1}/${d.getDate()}`;
  };

  return (
    <Card
      className={cn(
        'p-2.5 cursor-pointer transition-all hover:shadow-md bg-white border-0 shadow-sm',
        isCompleted && 'opacity-50',
        isSelected && 'ring-1 ring-blue-500',
        isDragging && 'shadow-lg rotate-2'
      )}
      onClick={() => onSelect?.(task.id)}
    >
      <div className="flex items-start gap-2">
        <div className="flex-shrink-0 pt-0.5 cursor-grab">
          <GripVertical className="h-4 w-4 text-gray-300" />
        </div>

        <div onClick={(e) => e.stopPropagation()}>
          <Checkbox
            checked={isCompleted}
            onCheckedChange={() => toggleTask(task.id)}
            className="data-[state=checked]:bg-green-500 data-[state=checked]:border-green-500"
          />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 mb-1 flex-wrap">
            <span
              className={cn(
                'text-xs px-1.5 py-0.5 rounded font-medium',
                priorityColors[task.priority]
              )}
            >
              {priorityLabels[task.priority]}
            </span>
            <span
              className={cn(
                'font-medium text-sm truncate text-gray-800',
                isCompleted && 'line-through text-gray-400'
              )}
            >
              {task.title}
            </span>
            {isOverdue && (
              <AlertCircle className="h-3 w-3 text-red-500 flex-shrink-0" />
            )}
          </div>

          {task.description && (
            <p className="text-xs text-gray-500 line-clamp-2 mb-1">
              {task.description}
            </p>
          )}

          <div className="flex items-center gap-2 text-xs text-gray-400">
            {task.dueDate && (
              <span className={cn('flex items-center gap-0.5', isOverdue && 'text-red-500')}>
                <Calendar className="h-3 w-3" />
                <span>{formatDate(task.dueDate)}</span>
              </span>
            )}
            {task.pomodoroCount > 0 && (
              <span className="flex items-center gap-0.5">
                <span>🍅</span>
                <span>{task.pomodoroCount}</span>
              </span>
            )}
            {task.totalFocusTime > 0 && (
              <span className="flex items-center gap-0.5">
                <Clock className="h-3 w-3" />
                <span>{task.totalFocusTime}分钟</span>
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-0.5 flex-shrink-0">
          <Button
            variant="ghost"
            size="icon"
            onClick={handleEdit}
            className="h-7 w-7 text-gray-400 hover:text-blue-500 hover:bg-blue-50"
            title="编辑任务"
          >
            <Pencil className="h-3.5 w-3.5" />
          </Button>
          {!isCompleted && (
            <Button
              variant="ghost"
              size="icon"
              onClick={(e) => {
                e.stopPropagation();
                onSelect?.(task.id);
              }}
              className="h-7 w-7 text-blue-500 hover:text-blue-600 hover:bg-blue-50"
              title="开始专注"
            >
              <Play className="h-3.5 w-3.5" />
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={handleDelete}
            className="h-7 w-7 text-gray-400 hover:text-red-500 hover:bg-red-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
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