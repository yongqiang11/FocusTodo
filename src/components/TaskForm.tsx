import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useTaskStore } from '@/store';

interface TaskFormProps {
  onClose?: () => void;
}

export const TaskForm: React.FC<TaskFormProps> = ({ onClose }) => {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<'high' | 'medium' | 'low'>('medium');
  const addTask = useTaskStore((state) => state.addTask);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    addTask({
      title: title.trim(),
      status: 'pending',
      priority,
    });

    setTitle('');
    setPriority('medium');
    onClose?.();
  };

  return (
    <form onSubmit={handleSubmit} className="p-4 border rounded-lg bg-card">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-medium">新建任务</h3>
        {onClose && (
          <Button type="button" variant="ghost" size="icon" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      <Input
        placeholder="输入任务名称..."
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="mb-3"
        autoFocus
      />

      <div className="flex items-center gap-2 mb-3">
        <span className="text-sm text-muted-foreground">优先级:</span>
        {(['high', 'medium', 'low'] as const).map((p) => (
          <Button
            key={p}
            type="button"
            variant={priority === p ? 'default' : 'outline'}
            size="sm"
            onClick={() => setPriority(p)}
            className={
              p === 'high' ? 'text-red-500' : p === 'low' ? 'text-green-500' : ''
            }
          >
            {p === 'high' ? '高' : p === 'medium' ? '中' : '低'}
          </Button>
        ))}
      </div>

      <Button type="submit" className="w-full" disabled={!title.trim()}>
        <Plus className="h-4 w-4 mr-2" />
        添加任务
      </Button>
    </form>
  );
};