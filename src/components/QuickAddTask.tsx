import React, { useState, useRef, useEffect } from 'react';
import { Plus, X, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useTaskStore } from '@/store';

interface QuickAddTaskProps {
  groupId?: string;
  placeholder?: string;
  autoFocus?: boolean;
}

export const QuickAddTask: React.FC<QuickAddTaskProps> = ({
  groupId,
  placeholder = '添加任务，按 Enter 快速创建...',
  autoFocus = false
}) => {
  const [title, setTitle] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);
  const [priority, setPriority] = useState<'high' | 'medium' | 'low'>('medium');
  const [dueDate, setDueDate] = useState<string>('');
  const inputRef = useRef<HTMLInputElement>(null);

  const addTask = useTaskStore((state) => state.addTask);

  useEffect(() => {
    if (autoFocus && inputRef.current) {
      inputRef.current.focus();
    }
  }, [autoFocus]);

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!title.trim()) return;

    await addTask({
      title: title.trim(),
      status: 'pending',
      priority,
      groupId: groupId || 'todo',
      dueDate: dueDate ? new Date(dueDate) : undefined,
    });

    setTitle('');
    setPriority('medium');
    setDueDate('');
    setIsExpanded(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
    if (e.key === 'Escape') {
      setTitle('');
      setIsExpanded(false);
    }
  };

  return (
    <div className="p-2 bg-gray-50 rounded-lg">
      <div className="flex items-center gap-2">
        <Plus className="h-4 w-4 text-gray-400 flex-shrink-0" />
        <Input
          ref={inputRef}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsExpanded(true)}
          placeholder={placeholder}
          className="border-0 shadow-none focus-visible:ring-0 px-0 h-7 text-sm bg-transparent placeholder:text-gray-400"
        />
        {title && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => {
              setTitle('');
              setDueDate('');
              setIsExpanded(false);
            }}
            className="h-6 w-6 text-gray-400"
          >
            <X className="h-3.5 w-3.5" />
          </Button>
        )}
      </div>

      {isExpanded && (
        <div className="flex items-center gap-3 mt-2 pt-2 border-t border-gray-200 flex-wrap">
          {/* 优先级选择 */}
          <div className="flex items-center gap-1">
            <span className="text-xs text-gray-400 mr-1">优先级</span>
            <button
              type="button"
              onClick={() => setPriority('high')}
              className={cn(
                "h-6 text-xs px-2.5 rounded font-medium transition-all",
                priority === 'high'
                  ? 'bg-red-500 text-white shadow-sm'
                  : 'bg-white text-red-600 border border-red-200 hover:bg-red-50'
              )}
            >
              高
            </button>
            <button
              type="button"
              onClick={() => setPriority('medium')}
              className={cn(
                "h-6 text-xs px-2.5 rounded font-medium transition-all",
                priority === 'medium'
                  ? 'bg-amber-500 text-white shadow-sm'
                  : 'bg-white text-amber-600 border border-amber-200 hover:bg-amber-50'
              )}
            >
              中
            </button>
            <button
              type="button"
              onClick={() => setPriority('low')}
              className={cn(
                "h-6 text-xs px-2.5 rounded font-medium transition-all",
                priority === 'low'
                  ? 'bg-green-500 text-white shadow-sm'
                  : 'bg-white text-green-600 border border-green-200 hover:bg-green-50'
              )}
            >
              低
            </button>
          </div>

          {/* 日期选择 */}
          <div className="flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5 text-gray-400" />
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="h-6 text-xs border border-gray-200 rounded px-2 bg-white focus:border-blue-500 outline-none"
            />
            {dueDate && (
              <button
                type="button"
                onClick={() => setDueDate('')}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>

          <div className="flex-1" />

          <Button
            type="button"
            size="sm"
            onClick={() => handleSubmit()}
            disabled={!title.trim()}
            className="h-7 bg-blue-500 hover:bg-blue-600 text-xs"
          >
            添加
          </Button>
        </div>
      )}
    </div>
  );
};

function cn(...args: any[]) {
  return args.filter(Boolean).join(' ');
}