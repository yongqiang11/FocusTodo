import React from 'react';
import {
  DndContext,
  DragOverlay,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import type { DragEndEvent, DragStartEvent } from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { useTaskStore } from '@/store';
import type { Task } from '@/types';
import { BoardColumn } from './BoardColumn';
import { TaskCard } from './TaskCard';

interface BoardViewProps {
  onSelectTask?: (taskId: string) => void;
  selectedTaskId?: string | null;
}

export const BoardView: React.FC<BoardViewProps> = ({ onSelectTask, selectedTaskId }) => {
  const groups = useTaskStore((state) => state.groups);
  const tasks = useTaskStore((state) => state.tasks);
  const moveTask = useTaskStore((state) => state.moveTask);

  const [activeTask, setActiveTask] = React.useState<Task | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const task = tasks.find((t) => t.id === active.id);
    if (task) {
      setActiveTask(task);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);

    if (!over) return;

    const taskId = active.id as string;
    const overId = over.id as string;

    // Check if dropped on a column (group)
    const targetGroup = groups.find((g) => g.id === overId);
    if (targetGroup) {
      moveTask(taskId, targetGroup.id);
      return;
    }

    // Check if dropped on another task
    const targetTask = tasks.find((t) => t.id === overId);
    if (targetTask && targetTask.groupId) {
      moveTask(taskId, targetTask.groupId);
    }
  };

  const getTasksByGroup = (groupId: string) => {
    return tasks.filter((task) => task.groupId === groupId);
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-4 h-full overflow-x-auto p-4 items-stretch">
        {groups.map((group) => (
          <BoardColumn
            key={group.id}
            group={group}
            tasks={getTasksByGroup(group.id)}
            onSelectTask={onSelectTask}
            selectedTaskId={selectedTaskId}
          />
        ))}
      </div>
      <DragOverlay>
        {activeTask ? (
          <div className="rotate-3 opacity-90">
            <TaskCard task={activeTask} isDragging />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
};