import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { TaskCard } from './TaskCard';
import type { Task } from '@/types';

interface SortableTaskCardProps {
  task: Task;
  onSelect?: (taskId: string) => void;
  isSelected?: boolean;
}

export const SortableTaskCard: React.FC<SortableTaskCardProps> = ({
  task,
  onSelect,
  isSelected,
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
    >
      <TaskCard
        task={task}
        onSelect={onSelect}
        isSelected={isSelected}
      />
    </div>
  );
};