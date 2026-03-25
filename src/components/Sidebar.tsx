import React from 'react';
import { ListTodo, LayoutGrid, Timer, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

export type NavPage = 'tasks' | 'board' | 'timer' | 'settings';

interface SidebarProps {
  currentPage: NavPage;
  onPageChange: (page: NavPage) => void;
  pendingCount: number;
}

const navItems: { id: NavPage; label: string; icon: React.ElementType; color: string }[] = [
  { id: 'tasks', label: '任务列表', icon: ListTodo, color: '#3b82f6' },
  { id: 'board', label: '看板', icon: LayoutGrid, color: '#8b5cf6' },
  { id: 'timer', label: '番茄计时', icon: Timer, color: '#ef4444' },
];

export const Sidebar: React.FC<SidebarProps> = ({ currentPage, onPageChange, pendingCount }) => {
  return (
    <aside className="w-64 h-screen border-r flex flex-col bg-white border-gray-200">
      {/* Logo */}
      <div className="p-5 border-b border-gray-200">
        <h1 className="text-xl font-bold flex items-center gap-2">
          <span className="text-2xl">🍅</span>
          <span className="text-gray-800">FocusTodo</span>
        </h1>
        <p className="text-sm text-gray-400 mt-1">番茄待办</p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3">
        <ul className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            return (
              <li key={item.id}>
                <button
                  onClick={() => onPageChange(item.id)}
                  className={cn(
                    'w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-left transition-all duration-200',
                    isActive
                      ? 'bg-gray-100'
                      : 'hover:bg-gray-50'
                  )}
                >
                  <Icon
                    className="h-5 w-5 transition-colors"
                    style={{ color: isActive ? item.color : '#9ca3af' }}
                  />
                  <span
                    className="font-medium transition-colors"
                    style={{ color: isActive ? item.color : '#4b5563' }}
                  >
                    {item.label}
                  </span>
                  {item.id === 'tasks' && pendingCount > 0 && !isActive && (
                    <span
                      className="ml-auto text-xs px-2 py-0.5 rounded-full"
                      style={{ backgroundColor: `${item.color}15`, color: item.color }}
                    >
                      {pendingCount}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Stats */}
      <div className="p-3 border-t border-gray-200">
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4">
          <div className="flex items-center gap-2 text-sm">
            <CheckCircle className="h-4 w-4 text-blue-500" />
            <span className="text-gray-500">今日待办</span>
          </div>
          <p className="text-3xl font-bold text-blue-600 mt-1">{pendingCount}</p>
        </div>
      </div>
    </aside>
  );
};