import { useState, useMemo } from 'react';
import { Lead, LeadStatus } from '@/types/lead';
import { KanbanColumn } from './KanbanColumn';
import { isValidTransition } from '@/lib/transitions';
import { useUpdateLead } from '@/hooks/useLeads';
import { 
  DndContext, 
  DragOverlay, 
  closestCorners, 
  KeyboardSensor, 
  PointerSensor, 
  useSensor, 
  useSensors,
  DragStartEvent,
  DragEndEvent,
  DragOverEvent
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { toast } from 'sonner';
import { KanbanCard } from './KanbanCard';

const COLUMNS: LeadStatus[] = ['NEW', 'CONTACTED', 'QUALIFIED', 'CONVERTED', 'LOST'];

export function KanbanBoard({ leads, isLoading, error }: { leads: Lead[], isLoading: boolean, error: boolean }) {
  const [activeLead, setActiveLead] = useState<Lead | null>(null);
  const [overStatus, setOverStatus] = useState<LeadStatus | null>(null);
  const updateMutation = useUpdateLead();

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const leadsByStatus = useMemo(() => {
    const grouped = COLUMNS.reduce((acc, status) => {
      acc[status] = [];
      return acc;
    }, {} as Record<LeadStatus, Lead[]>);

    leads.forEach(lead => {
      if (grouped[lead.status]) {
        grouped[lead.status].push(lead);
      }
    });

    return grouped;
  }, [leads]);

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const lead = leads.find(l => l.id === active.id);
    if (lead) setActiveLead(lead);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { over } = event;
    if (!over) {
      setOverStatus(null);
      return;
    }

    if (COLUMNS.includes(over.id as LeadStatus)) {
      setOverStatus(over.id as LeadStatus);
    } else {
      const overLead = leads.find(l => l.id === over.id);
      if (overLead) setOverStatus(overLead.status);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    const currentActiveLead = activeLead;
    setActiveLead(null);
    setOverStatus(null);

    if (!over || !currentActiveLead) return;

    let targetStatus: LeadStatus | undefined;
    if (COLUMNS.includes(over.id as LeadStatus)) {
      targetStatus = over.id as LeadStatus;
    } else {
      const overLead = leads.find(l => l.id === over.id);
      if (overLead) targetStatus = overLead.status;
    }

    if (!targetStatus || targetStatus === currentActiveLead.status) return;

    if (!isValidTransition(currentActiveLead.status, targetStatus)) {
      toast.error(`Invalid transition: ${currentActiveLead.status} cannot move to ${targetStatus}`);
      return;
    }

    // Optimistic update via hook
    updateMutation.mutate({ id: currentActiveLead.id, updates: { status: targetStatus } });
  };

  if (isLoading) {
    return (
      <div className="flex gap-6 h-full overflow-x-auto pb-4">
        {COLUMNS.map(col => (
          <div key={col} className="w-[280px] shrink-0 h-full rounded-[12px] bg-gradient-to-b from-[var(--color-surface)] to-transparent animate-pulse border border-[var(--color-border)]" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-full flex items-center justify-center border rounded-[12px] bg-[rgba(239,68,68,0.1)] text-[var(--color-destructive)] border-[var(--color-destructive)] border-opacity-20">
        Failed to load board. Check API connection.
      </div>
    );
  }

  return (
    <div className="h-full overflow-x-auto pb-4 flex gap-6 mt-4">
      <DndContext 
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        {COLUMNS.map(status => {
          const isOverThisCol = overStatus === status;
          const isValidDrop = activeLead ? isValidTransition(activeLead.status, status) : false;

          return (
            <KanbanColumn 
              key={status} 
              status={status} 
              leads={leadsByStatus[status]} 
              activeCardStatus={isOverThisCol ? (activeLead ? activeLead.status : null) : null}
              isValidDrop={isValidDrop}
            />
          );
        })}

        <DragOverlay>
          {activeLead ? <KanbanCard lead={activeLead} isOverlay /> : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
