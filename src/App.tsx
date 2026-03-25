import React, { useEffect, useState } from 'react';
import { Sidebar } from './components/Sidebar';
import type { NavPage } from './components/Sidebar';
import { TaskListPage } from './components/TaskListPage';
import { BoardPage } from './components/BoardPage';
import { TimerPage } from './components/TimerPage';
import { useTaskStore, useTimerStore } from './store';
import { initDB } from './lib/db';

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<NavPage>('tasks');

  const loadTasks = useTaskStore((state) => state.loadTasks);
  const loadGroups = useTaskStore((state) => state.loadGroups);
  const loadSessions = useTimerStore((state) => state.loadSessions);
  const tasks = useTaskStore((state) => state.tasks);

  const pendingCount = tasks.filter((t) => t.status === 'pending').length;

  useEffect(() => {
    const init = async () => {
      await initDB();
      await Promise.all([loadTasks(), loadGroups(), loadSessions()]);
    };
    init();
  }, [loadTasks, loadGroups, loadSessions]);

  const handleNavigate = (page: 'timer') => {
    setCurrentPage(page);
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'tasks':
        return <TaskListPage onNavigate={handleNavigate} />;
      case 'board':
        return <BoardPage onNavigate={handleNavigate} />;
      case 'timer':
        return <TimerPage />;
      default:
        return <TaskListPage onNavigate={handleNavigate} />;
    }
  };

  return (
    <div className="h-screen flex bg-gray-100">
      <Sidebar
        currentPage={currentPage}
        onPageChange={setCurrentPage}
        pendingCount={pendingCount}
      />
      <main className="flex-1 overflow-hidden">
        {renderPage()}
      </main>
    </div>
  );
};

export default App;