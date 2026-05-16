import { Lead, LeadStatus } from '@/types/lead';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { KanbanCard } from './KanbanCard';
import { isTerminal } from '@/lib/transitions';
import { Lock } from 'lucide-react';

const STATUS_COLORS: Record<LeadStatus, string> = {
  NEW: '#3B82F6',
  CONTACTED: '#F59E0B',
  QUALIFIED: '#8B5CF6',
  CONVERTED: '#10B981',
  LOST: '#6B7280',
};

interface KanbanColumnProps {
  status: LeadStatus;
  leads: Lead[];
  activeCardStatus?: LeadStatus | null;
  isValidDrop?: boolean;
}

export function KanbanColumn({ status, leads, activeCardStatus, isValidDrop }: KanbanColumnProps) {
  const terminal = isTerminal(status);
  
  const { setNodeRef, isOver } = useDroppable({
    id: status,
    data: {
      type: 'Column',
      status,
    },
    disabled: terminal,
  });

  const leadIds = leads.map(l => l.id);

  let borderClass = 'border-transparent';
  let bgClass = 'bg-transparent';

  if (isOver && !terminal && activeCardStatus) {
    if (isValidDrop) {
      borderClass = 'border-[var(--color-accent-cyan)]';
      bgClass = 'bg-[rgba(0,212,255,0.04)]';
    } else {
      borderClass = 'border-[var(--color-destructive)]';
      bgClass = 'bg-[rgba(239,68,68,0.04)]';
    }
  }

  return (
    <div className={`flex flex-col w-[280px] shrink-0 h-full max-h-full rounded-[12px] border transition-colors ${borderClass} ${bgClass}`}>
      <div className={`p-4 flex items-center justify-between mb-2 ${terminal ? 'opacity-50' : ''}`}>
        <div className="flex items-center gap-2">
          {terminal && <Lock className="w-[12px] h-[12px] text-[var(--color-tertiary-text)]" />}
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: STATUS_COLORS[status] }} />
            <span className="text-[11px] uppercase tracking-[0.08em] font-medium" style={{ color: STATUS_COLORS[status] }}>{status}</span>
          </div>
        </div>
        <span className="text-[12px] text-[var(--color-tertiary-text)] font-medium tabular-nums">{leads.length}</span>
      </div>

      <div 
        ref={setNodeRef}
        className="flex-1 overflow-y-auto flex flex-col gap-3 pb-4 px-2"
      >
        <SortableContext items={leadIds} strategy={verticalListSortingStrategy}>
          {leads.map(lead => (
            <KanbanCard key={lead.id} lead={lead} />
          ))}
        </SortableContext>
        
        {leads.length === 0 && !terminal && (
          <div className="h-[100px] flex items-center justify-center border border-dashed border-[var(--color-border)] rounded-[10px]">
          </div>
        )}
      </div>
    </div>
  );
}
