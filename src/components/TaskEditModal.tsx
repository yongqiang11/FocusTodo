import React, { useState, useEffect } from 'react';
import { X, Calendar, Flag, FolderOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useTaskStore } from '@/store';
import type { Task } from '@/types';
import { cn } from '@/lib/utils';

interface TaskEditModalProps {
  task: Task;
  isOpen: boolean;
  onClose: () => void;
}

export const TaskEditModal: React.FC<TaskEditModalProps> = ({
  task,
  isOpen,
  onClose,
}) => {
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description || '');
  const [priority, setPriority] = useState<'high' | 'medium' | 'low'>(task.priority);
  const [dueDate, setDueDate] = useState<string>(
    task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : ''
  );
  const [groupId, setGroupId] = useState(task.groupId || 'todo');

  const updateTask = useTaskStore((state) => state.updateTask);
  const groups = useTaskStore((state) => state.groups);

  useEffect(() => {
    if (isOpen) {
      setTitle(task.title);
      setDescription(task.description || '');
      setPriority(task.priority);
      setDueDate(task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '');
      setGroupId(task.groupId || 'todo');
    }
  }, [isOpen, task]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    await updateTask(task.id, {
      title: title.trim(),
      description: description.trim() || undefined,
      priority,
      dueDate: dueDate ? new Date(dueDate) : undefined,
      groupId,
    });

    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-xl shadow-xl w-full max-w-md mx-4 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-800">编辑任务</h2>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="h-8 w-8 text-gray-400 hover:text-gray-600"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              任务标题
            </label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="输入任务标题..."
              className="border-gray-200 focus:border-blue-500"
              autoFocus
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              任务描述
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="输入任务描述（可选）..."
              rows={3}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:border-blue-500 outline-none resize-none"
            />
          </div>

          {/* Priority */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Flag className="h-4 w-4 inline mr-1" />
              优先级
            </label>
            <div className="flex items-center gap-2">
              {[
                { value: 'high', label: '高', color: 'red' },
                { value: 'medium', label: '中', color: 'amber' },
                { value: 'low', label: '低', color: 'green' },
              ].map((p) => (
                <button
                  key={p.value}
                  type="button"
                  onClick={() => setPriority(p.value as 'high' | 'medium' | 'low')}
                  className={cn(
                    'h-8 text-sm px-4 rounded-lg font-medium transition-all',
                    priority === p.value
                      ? `bg-${p.color}-500 text-white shadow-sm`
                      : `bg-white text-${p.color}-600 border border-${p.color}-200 hover:bg-${p.color}-50`
                  )}
                  style={{
                    backgroundColor: priority === p.value
                      ? p.color === 'red' ? '#ef4444' : p.color === 'amber' ? '#f59e0b' : '#22c55e'
                      : undefined,
                    color: priority === p.value ? 'white' : undefined,
                    borderColor: priority !== p.value
                      ? p.color === 'red' ? '#fca5a5' : p.color === 'amber' ? '#fcd34d' : '#86efac'
                      : undefined,
                  }}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Due Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Calendar className="h-4 w-4 inline mr-1" />
              截止日期
            </label>
            <div className="flex items-center gap-2">
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="h-9 text-sm border border-gray-200 rounded-lg px-3 bg-white focus:border-blue-500 outline-none flex-1"
              />
              {dueDate && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setDueDate('')}
                  className="h-9 text-gray-400 hover:text-gray-600"
                >
                  清除
                </Button>
              )}
            </div>
          </div>

          {/* Group */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <FolderOpen className="h-4 w-4 inline mr-1" />
              所属分组
            </label>
            <select
              value={groupId}
              onChange={(e) => setGroupId(e.target.value)}
              className="w-full h-9 text-sm border border-gray-200 rounded-lg px-3 bg-white focus:border-blue-500 outline-none"
            >
              {groups.map((group) => (
                <option key={group.id} value={group.id}>
                  {group.name}
                </option>
              ))}
            </select>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="h-9"
            >
              取消
            </Button>
            <Button
              type="submit"
              disabled={!title.trim()}
              className="h-9 bg-blue-500 hover:bg-blue-600"
            >
              保存
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};