import { Lead } from '@/types/lead';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { formatDistanceToNow } from 'date-fns';
import Link from 'next/link';

interface KanbanCardProps {
  lead: Lead;
  isOverlay?: boolean;
}

export function KanbanCard({ lead, isOverlay }: KanbanCardProps) {
  const {
    setNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: lead.id,
    data: {
      type: 'Lead',
      lead,
    },
  });

  const style = {
    transition,
    transform: CSS.Transform.toString(transform),
  };

  if (isDragging && !isOverlay) {
    return (
      <div 
        ref={setNodeRef} 
        style={style} 
        className="h-[120px] bg-[var(--color-surface)] border border-[var(--color-border)] opacity-30 rounded-[10px]" 
      />
    );
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`bg-[var(--color-surface)] border rounded-[10px] p-[16px] flex flex-col gap-3 transition-shadow touch-none ${
        isOverlay 
          ? 'rotate-2 scale-[1.03] border-[var(--color-accent-cyan)] shadow-[0_0_15px_rgba(0,212,255,0.1)] cursor-grabbing' 
          : 'border-[var(--color-border)] cursor-grab hover:border-[var(--color-tertiary-text)]'
      }`}
      {...attributes}
      {...listeners}
    >
      <div className="flex flex-col gap-1">
        <Link 
          href={`/leads/${lead.id}`} 
          className="font-medium text-[14px] text-[var(--color-primary-text)] truncate hover:text-[var(--color-accent-cyan)] focus:outline-none" 
          onPointerDown={e => e.stopPropagation()}
        >
          {lead.name}
        </Link>
        <span className="text-[13px] text-[var(--color-secondary-text)] truncate" title={lead.email}>
          {lead.email}
        </span>
      </div>

      <div className="flex items-center justify-between mt-auto pt-2">
        {lead.source ? (
          <span className="bg-[var(--color-hover)] text-[var(--color-tertiary-text)] text-[11px] px-2 py-0.5 rounded-full capitalize">
            {lead.source}
          </span>
        ) : <span />}
        <span className="text-[12px] text-[var(--color-tertiary-text)]">
          {formatDistanceToNow(new Date(lead.updated_at))} ago
        </span>
      </div>
    </div>
  );
}
