import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTaskStore } from '@/store';
import { cn } from '@/lib/utils';

type ViewMode = 'day' | 'month' | 'year';

interface CalendarViewProps {
  onSelectTask?: (taskId: string) => void;
  selectedTaskId?: string | null;
}

export const CalendarView: React.FC<CalendarViewProps> = ({ onSelectTask }) => {
  const tasks = useTaskStore((state) => state.tasks);
  const [viewMode, setViewMode] = useState<ViewMode>('day');
  const [currentDate, setCurrentDate] = useState(new Date());

  // 获取指定日期的任务（包括创建日期和截止日期）
  const getTasksForDate = (date: Date) => {
    const dateStr = date.toDateString();
    return tasks.filter((task) => {
      // 截止日期匹配
      if (task.dueDate && new Date(task.dueDate).toDateString() === dateStr) {
        return true;
      }
      // 创建日期匹配
      if (new Date(task.createdAt).toDateString() === dateStr) {
        return true;
      }
      return false;
    });
  };

  // 获取指定年份的任务
  const getTasksForYear = (year: number) => {
    return tasks.filter((task) => {
      // 截止日期在当年
      if (task.dueDate && new Date(task.dueDate).getFullYear() === year) {
        return true;
      }
      // 创建日期在当年
      if (new Date(task.createdAt).getFullYear() === year) {
        return true;
      }
      return false;
    });
  };

  const navigatePrev = () => {
    const newDate = new Date(currentDate);
    if (viewMode === 'day') {
      newDate.setDate(newDate.getDate() - 1);
    } else if (viewMode === 'month') {
      newDate.setMonth(newDate.getMonth() - 1);
    } else {
      newDate.setFullYear(newDate.getFullYear() - 1);
    }
    setCurrentDate(newDate);
  };

  const navigateNext = () => {
    const newDate = new Date(currentDate);
    if (viewMode === 'day') {
      newDate.setDate(newDate.getDate() + 1);
    } else if (viewMode === 'month') {
      newDate.setMonth(newDate.getMonth() + 1);
    } else {
      newDate.setFullYear(newDate.getFullYear() + 1);
    }
    setCurrentDate(newDate);
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const getTitle = () => {
    if (viewMode === 'day') {
      return currentDate.toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        weekday: 'long',
      });
    } else if (viewMode === 'month') {
      return currentDate.toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: 'long',
      });
    } else {
      return `${currentDate.getFullYear()}年`;
    }
  };

  const renderDayView = () => {
    const dayTasks = getTasksForDate(currentDate);

    return (
      <div className="flex-1 overflow-auto p-4">
        {dayTasks.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            当天没有任务
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {dayTasks.map((task) => (
              <div
                key={task.id}
                onClick={() => onSelectTask?.(task.id)}
                className={cn(
                  'p-4 bg-white rounded-lg shadow-sm cursor-pointer hover:shadow-md transition-shadow border-l-4',
                  task.priority === 'high' ? 'border-l-red-500' :
                  task.priority === 'medium' ? 'border-l-amber-500' : 'border-l-green-500',
                  task.status === 'completed' && 'opacity-50'
                )}
              >
                <div className="flex items-start gap-2 mb-2">
                  <span className={cn(
                    'text-xs px-1.5 py-0.5 rounded flex-shrink-0',
                    task.priority === 'high' ? 'bg-red-100 text-red-600' :
                    task.priority === 'medium' ? 'bg-amber-100 text-amber-600' : 'bg-green-100 text-green-600'
                  )}>
                    {task.priority === 'high' ? '高' : task.priority === 'medium' ? '中' : '低'}
                  </span>
                  <span className={cn('font-medium flex-1', task.status === 'completed' && 'line-through')}>
                    {task.title}
                  </span>
                </div>
                {task.description && (
                  <p className="text-sm text-gray-500 line-clamp-2 mb-2">{task.description}</p>
                )}
                <div className="flex items-center gap-2 text-xs text-gray-400">
                  {task.pomodoroCount > 0 && (
                    <span>🍅 {task.pomodoroCount}</span>
                  )}
                  {task.dueDate && (
                    <span>📅 {new Date(task.dueDate).toLocaleDateString('zh-CN')}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  const renderMonthView = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startPadding = firstDay.getDay();
    const daysInMonth = lastDay.getDate();

    const days = [];
    for (let i = 0; i < startPadding; i++) {
      days.push(null);
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }

    const weekDays = ['日', '一', '二', '三', '四', '五', '六'];

    return (
      <div className="flex-1 overflow-auto p-4">
        <div className="grid grid-cols-7 gap-1 mb-2">
          {weekDays.map((day) => (
            <div key={day} className="text-center text-sm text-gray-500 py-2 font-medium">
              {day}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {days.map((date, index) => {
            if (!date) {
              return <div key={`empty-${index}`} className="h-28 bg-gray-50 rounded" />;
            }

            const dateTasks = getTasksForDate(date);
            const isToday = date.toDateString() === new Date().toDateString();

            return (
              <div
                key={date.getTime()}
                onClick={() => {
                  setCurrentDate(date);
                  setViewMode('day');
                }}
                className={cn(
                  'h-28 p-2 border rounded cursor-pointer hover:bg-gray-50 transition-colors bg-white',
                  isToday && 'bg-blue-50 border-blue-300'
                )}
              >
                <div className={cn(
                  'text-sm font-semibold mb-1',
                  isToday && 'text-blue-600'
                )}>
                  {date.getDate()}
                </div>
                <div className="space-y-1 overflow-hidden">
                  {dateTasks.slice(0, 2).map((task) => (
                    <div
                      key={task.id}
                      className={cn(
                        'text-xs px-1.5 py-0.5 rounded truncate block',
                        task.priority === 'high' ? 'bg-red-100 text-red-700' :
                        task.priority === 'medium' ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'
                      )}
                    >
                      {task.title}
                    </div>
                  ))}
                  {dateTasks.length > 2 && (
                    <div className="text-xs text-gray-500 px-1.5">
                      +{dateTasks.length - 2} 更多
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderYearView = () => {
    const year = currentDate.getFullYear();
    const yearTasks = getTasksForYear(year);
    const months = Array.from({ length: 12 }, (_, i) => i);

    return (
      <div className="flex-1 overflow-auto p-4">
        <div className="grid grid-cols-3 md:grid-cols-4 gap-4">
          {months.map((month) => {
            const monthTasks = yearTasks.filter((task) => {
              if (task.dueDate) {
                const d = new Date(task.dueDate);
                if (d.getMonth() === month) return true;
              }
              const created = new Date(task.createdAt);
              return created.getMonth() === month;
            });
            const monthName = new Date(year, month).toLocaleDateString('zh-CN', { month: 'long' });
            const isCurrentMonth = new Date().getFullYear() === year && new Date().getMonth() === month;

            return (
              <div
                key={month}
                onClick={() => {
                  setCurrentDate(new Date(year, month, 1));
                  setViewMode('month');
                }}
                className={cn(
                  'p-5 bg-white rounded-lg shadow-sm cursor-pointer hover:shadow-md transition-shadow',
                  isCurrentMonth && 'ring-2 ring-blue-500'
                )}
              >
                <div className="text-center">
                  <div className={cn(
                    'text-lg font-semibold mb-3',
                    isCurrentMonth && 'text-blue-600'
                  )}>
                    {monthName}
                  </div>
                  <div className="text-4xl font-bold text-gray-800">
                    {monthTasks.length}
                  </div>
                  <div className="text-sm text-gray-400 mt-1">任务</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* Header */}
      <div className="px-4 py-3 bg-white border-b border-gray-200 flex-shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={navigatePrev}>
              <ChevronLeft className="h-5 w-5" />
            </Button>
            <h2 className="text-lg font-semibold min-w-[200px] text-center">{getTitle()}</h2>
            <Button variant="ghost" size="icon" onClick={navigateNext}>
              <ChevronRight className="h-5 w-5" />
            </Button>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={goToToday}>
              今天
            </Button>
            <div className="flex items-center bg-gray-100 rounded-lg p-0.5">
              {(['day', 'month', 'year'] as const).map((mode) => (
                <Button
                  key={mode}
                  variant="ghost"
                  size="sm"
                  onClick={() => setViewMode(mode)}
                  className={cn(
                    'h-7 text-xs rounded-md font-medium transition-all',
                    viewMode === mode
                      ? 'bg-white text-gray-800 shadow-sm'
                      : 'text-gray-600 hover:bg-gray-50'
                  )}
                >
                  {mode === 'day' ? '日' : mode === 'month' ? '月' : '年'}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      {viewMode === 'day' && renderDayView()}
      {viewMode === 'month' && renderMonthView()}
      {viewMode === 'year' && renderYearView()}
    </div>
  );
};