import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Plus, Trash2 } from 'lucide-react';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { QuickAddTask } from './QuickAddTask';
import { SortableTaskCard } from './SortableTaskCard';
import type { TaskGroup, Task } from '@/types';
import { useTaskStore } from '@/store';
import { cn } from '@/lib/utils';

interface BoardColumnProps {
  group: TaskGroup;
  tasks: Task[];
  onSelectTask?: (taskId: string) => void;
  selectedTaskId?: string | null;
}

export const BoardColumn: React.FC<BoardColumnProps> = ({
  group,
  tasks,
  onSelectTask,
  selectedTaskId,
}) => {
  const [showAddTask, setShowAddTask] = React.useState(false);
  const deleteGroup = useTaskStore((state) => state.deleteGroup);

  const { setNodeRef, isOver } = useDroppable({
    id: group.id,
  });

  const isDefaultGroup = ['todo', 'in-progress', 'done'].includes(group.id);

  return (
    <Card
      ref={setNodeRef}
      className={cn(
        'w-80 min-w-[280px] flex-shrink-0 flex flex-col bg-gray-100 border-0 shadow-sm',
        isOver && 'ring-2 ring-blue-500'
      )}
    >
      <CardHeader className="p-3 pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: group.color }}
            />
            <span className="font-semibold text-gray-700 text-sm">{group.name}</span>
            <span className="text-xs text-gray-400 bg-white px-1.5 py-0.5 rounded-full font-medium">
              {tasks.length}
            </span>
          </div>
          <div className="flex items-center gap-0.5">
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-gray-400 hover:text-gray-600"
              onClick={() => setShowAddTask(!showAddTask)}
            >
              <Plus className="h-4 w-4" />
            </Button>
            {!isDefaultGroup && (
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-gray-400 hover:text-red-500 hover:bg-red-50"
                onClick={() => {
                  if (window.confirm(`确定要删除分组 "${group.name}" 吗？`)) {
                    deleteGroup(group.id);
                  }
                }}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-2 pt-1 flex-1 overflow-auto">
        {showAddTask && (
          <div className="mb-2">
            <QuickAddTask groupId={group.id} autoFocus />
          </div>
        )}

        <SortableContext
          items={tasks.map((t) => t.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-2">
            {tasks.map((task) => (
              <SortableTaskCard
                key={task.id}
                task={task}
                onSelect={onSelectTask}
                isSelected={selectedTaskId === task.id}
              />
            ))}
          </div>
        </SortableContext>

        {tasks.length === 0 && !showAddTask && (
          <div className="text-center py-6 text-gray-400 text-sm">
            暂无任务
          </div>
        )}
      </CardContent>
    </Card>
  );
};