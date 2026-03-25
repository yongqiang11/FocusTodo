import React, { useState, useEffect } from 'react';
import { FolderPlus, LayoutGrid, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { BoardView } from './BoardView';
import { CalendarView } from './CalendarView';
import { useTaskStore, useTimerStore } from '@/store';

type ViewType = 'board' | 'calendar';

interface BoardPageProps {
  onNavigate?: (page: 'timer') => void;
}

export const BoardPage: React.FC<BoardPageProps> = ({ onNavigate }) => {
  const [viewType, setViewType] = useState<ViewType>('board');
  const [showNewGroupInput, setShowNewGroupInput] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');

  const addGroup = useTaskStore((state) => state.addGroup);
  const loadGroups = useTaskStore((state) => state.loadGroups);
  const selectedTaskId = useTimerStore((state) => state.selectedTaskId);
  const setSelectedTaskId = useTimerStore((state) => state.setSelectedTaskId);
  const tasks = useTaskStore((state) => state.tasks);

  useEffect(() => {
    loadGroups();
  }, [loadGroups]);

  const handleSelectTask = (taskId: string) => {
    const task = tasks.find((t) => t.id === taskId);
    if (task && task.status === 'pending') {
      setSelectedTaskId(selectedTaskId === taskId ? null : taskId);
      onNavigate?.('timer');
    }
  };

  const handleAddGroup = () => {
    if (newGroupName.trim()) {
      addGroup(newGroupName.trim(), '#6366f1');
      setNewGroupName('');
      setShowNewGroupInput(false);
    }
  };

  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* Header */}
      <header className="px-6 py-4 border-b bg-white border-gray-200 flex-shrink-0">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-800">
              {viewType === 'board' ? '看板' : '日历'}
            </h1>
            <p className="text-sm text-gray-400 mt-0.5">
              {viewType === 'board' ? '拖拽任务卡片进行管理' : '按时间查看任务'}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* 视图切换 */}
            <div className="flex items-center bg-gray-100 rounded-lg p-0.5">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setViewType('board')}
                className={cn(
                  'h-8 text-xs rounded-md font-medium transition-all',
                  viewType === 'board'
                    ? 'bg-white text-gray-800 shadow-sm'
                    : 'text-gray-600 hover:bg-gray-50'
                )}
              >
                <LayoutGrid className="h-4 w-4 mr-1.5" />
                看板
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setViewType('calendar')}
                className={cn(
                  'h-8 text-xs rounded-md font-medium transition-all',
                  viewType === 'calendar'
                    ? 'bg-white text-gray-800 shadow-sm'
                    : 'text-gray-600 hover:bg-gray-50'
                )}
              >
                <Calendar className="h-4 w-4 mr-1.5" />
                日历
              </Button>
            </div>

            {/* 添加分组按钮 - 仅在看板视图显示 */}
            {viewType === 'board' && (
              showNewGroupInput ? (
                <div className="flex items-center gap-2">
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
                    className="w-40 h-8 border-gray-200 focus:border-blue-500"
                  />
                  <Button size="sm" onClick={handleAddGroup} disabled={!newGroupName.trim()} className="bg-blue-500 hover:bg-blue-600 h-8">
                    添加
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setShowNewGroupInput(false);
                      setNewGroupName('');
                    }}
                    className="h-8 text-gray-600"
                  >
                    取消
                  </Button>
                </div>
              ) : (
                <Button variant="outline" size="sm" onClick={() => setShowNewGroupInput(true)} className="border-gray-200 text-gray-700 h-8">
                  <FolderPlus className="h-4 w-4 mr-1.5" />
                  添加分组
                </Button>
              )
            )}
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        {viewType === 'board' ? (
          <BoardView onSelectTask={handleSelectTask} selectedTaskId={selectedTaskId} />
        ) : (
          <CalendarView onSelectTask={handleSelectTask} selectedTaskId={selectedTaskId} />
        )}
      </div>
    </div>
  );
};

function cn(...args: any[]) {
  return args.filter(Boolean).join(' ');
}