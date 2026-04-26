import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { cn } from '@/lib/utils';
import { GripVertical } from 'lucide-react';

interface SortableCurriculumItemProps {
  id: string | number;
  children: React.ReactNode;
  className?: string;
  isDragging?: boolean;
}

export const SortableCurriculumItem = ({ id, children, className, isDragging }: SortableCurriculumItemProps) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging: isSorting,
  } = useSortable({ id });

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "relative group",
        isSorting && "opacity-30 z-50",
        isDragging && "opacity-100",
        className
      )}
    >
      <div 
        {...attributes} 
        {...listeners}
        className="absolute left-[-28px] top-1/2 -translate-y-1/2 p-2 text-slate-300 hover:text-slate-600 dark:hover:text-slate-100 cursor-grab active:cursor-grabbing opacity-0 group-hover:opacity-100 transition-all z-20"
      >
        <GripVertical size={20} />
      </div>
      {children}
    </div>
  );
};
