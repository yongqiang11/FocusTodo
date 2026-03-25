import React from 'react';
import { Coffee, CheckCircle, Target } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Timer } from './Timer';
import { useTimerStore, useTaskStore } from '@/store';
import { cn } from '@/lib/utils';

export const TimerPage: React.FC = () => {
  const tasks = useTaskStore((state) => state.tasks);
  const selectedTaskId = useTimerStore((state) => state.selectedTaskId);
  const setSelectedTaskId = useTimerStore((state) => state.setSelectedTaskId);

  const selectedTask = tasks.find((t) => t.id === selectedTaskId);
  const pendingTasks = tasks.filter((t) => t.status === 'pending');

  const todayStats = tasks.reduce(
    (acc, task) => {
      if (task.status === 'completed') {
        acc.completedToday++;
      }
      acc.totalPomodoros += task.pomodoroCount;
      acc.totalMinutes += task.totalFocusTime;
      return acc;
    },
    { completedToday: 0, totalPomodoros: 0, totalMinutes: 0 }
  );

  return (
    <div className="h-full flex flex-col bg-gray-50">
      <header className="px-6 py-4 border-b bg-white border-gray-200 flex-shrink-0">
        <h1 className="text-xl font-bold text-gray-800">番茄计时</h1>
        <p className="text-sm text-gray-400 mt-0.5">
          专注工作，高效完成任务
        </p>
      </header>

      <div className="flex-1 overflow-auto px-8 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="flex flex-col items-center mb-12">
            {/* Task Selector */}
            <div className="mb-6 w-full max-w-md">
              <div className="flex items-center gap-2 mb-2">
                <Target className="h-4 w-4 text-gray-400" />
                <span className="text-sm text-gray-500">选择任务（可选）</span>
              </div>
              <select
                value={selectedTaskId || ''}
                onChange={(e) => setSelectedTaskId(e.target.value || null)}
                className="w-full h-10 text-sm border border-gray-200 rounded-lg px-3 bg-white focus:border-blue-500 outline-none"
              >
                <option value="">无关联任务</option>
                {pendingTasks.map((task) => (
                  <option key={task.id} value={task.id}>
                    {task.title}
                  </option>
                ))}
              </select>
            </div>

            {selectedTask && (
              <div className="mb-4 text-center">
                <p className="text-sm text-gray-400">当前任务</p>
                <p className="text-lg font-medium mt-1 text-gray-800">{selectedTask.title}</p>
              </div>
            )}

            <Timer showFullCard />
          </div>

          <div className="grid grid-cols-3 gap-6">
            <Card className="border-0 shadow-sm hover:shadow-md transition-shadow bg-white">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 rounded-full bg-green-50 flex items-center justify-center mx-auto mb-3">
                  <CheckCircle className="h-6 w-6 text-green-500" />
                </div>
                <p className="text-3xl font-bold text-gray-800">{todayStats.completedToday}</p>
                <p className="text-sm text-gray-400 mt-1">已完成任务</p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-sm hover:shadow-md transition-shadow bg-white">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-3">
                  <span className="text-2xl">🍅</span>
                </div>
                <p className="text-3xl font-bold text-gray-800">{todayStats.totalPomodoros}</p>
                <p className="text-sm text-gray-400 mt-1">番茄数</p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-sm hover:shadow-md transition-shadow bg-white">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center mx-auto mb-3">
                  <Coffee className="h-6 w-6 text-blue-500" />
                </div>
                <p className="text-3xl font-bold text-gray-800">{todayStats.totalMinutes}</p>
                <p className="text-sm text-gray-400 mt-1">专注分钟</p>
              </CardContent>
            </Card>
          </div>

          {tasks.filter((t) => t.pomodoroCount > 0).length > 0 && (
            <div className="mt-8">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">今日专注</h2>
              <div className="space-y-2">
                {tasks
                  .filter((t) => t.pomodoroCount > 0)
                  .slice(0, 5)
                  .map((task) => (
                    <div
                      key={task.id}
                      className="flex items-center justify-between p-4 bg-white rounded-xl border-0 shadow-sm hover:shadow-md transition-shadow"
                    >
                      <span className={cn(task.status === 'completed' && 'line-through text-gray-400', 'text-gray-700')}>
                        {task.title}
                      </span>
                      <div className="flex items-center gap-3 text-sm text-gray-400">
                        <span>🍅 {task.pomodoroCount}</span>
                        <span>{task.totalFocusTime} 分钟</span>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};