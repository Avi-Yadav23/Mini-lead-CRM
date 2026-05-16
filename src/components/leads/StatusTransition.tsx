'use client';

import { Lead, LeadStatus } from '@/types/lead';
import { getAvailableTransitions, isTerminal } from '@/lib/transitions';
import { useUpdateLead } from '@/hooks/useLeads';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ArrowRight, Lock } from 'lucide-react';
import { useState } from 'react';
import { StatusBadge } from './StatusBadge';

export function StatusTransition({ lead }: { lead: Lead }) {
  const available = getAvailableTransitions(lead.status);
  const terminal = isTerminal(lead.status);
  const { mutate, isPending } = useUpdateLead();
  const [open, setOpen] = useState(false);

  if (terminal) {
    return (
      <div className="flex items-center gap-[6px] text-[var(--color-tertiary-text)] opacity-100">
        <Lock className="w-[12px] h-[12px]" />
        <span className="text-[12px]">Status locked</span>
      </div>
    );
  }

  if (available.length === 0) return null;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger className="flex items-center gap-[6px] text-[12px] text-[var(--color-secondary-text)] hover:text-[var(--color-primary-text)] transition-colors opacity-0 group-hover:opacity-100 focus-visible:opacity-100 disabled:opacity-50" disabled={isPending}>
        Move to <ArrowRight className="w-[12px] h-[12px]" />
      </PopoverTrigger>
      <PopoverContent className="w-auto p-1 bg-[var(--color-elevated)] border-[var(--color-border)] rounded-[8px]" align="start">
        <div className="flex flex-col gap-1">
          {available.map((status) => (
            <button
              key={status}
              onClick={() => {
                mutate({ id: lead.id, updates: { status } });
                setOpen(false);
              }}
              className="flex items-center justify-start w-full px-2 py-1.5 hover:bg-[var(--color-hover)] rounded-[6px] transition-colors text-left"
            >
              <StatusBadge status={status} />
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
