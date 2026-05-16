'use client';

import { useLeads } from '@/hooks/useLeads';
import { useLeadFilters } from '@/hooks/useLeadFilters';
import { useDebounce } from '@/hooks/useDebounce';
import { KanbanBoard } from '@/components/board/KanbanBoard';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import { useState, useMemo } from 'react';
import { LeadStatus } from '@/types/lead';

const STATUSES: LeadStatus[] = ['NEW', 'CONTACTED', 'QUALIFIED', 'CONVERTED', 'LOST'];
const STATUS_COLORS: Record<LeadStatus, string> = {
  NEW: '#3B82F6',
  CONTACTED: '#F59E0B',
  QUALIFIED: '#8B5CF6',
  CONVERTED: '#10B981',
  LOST: '#6B7280',
};

export default function BoardPage() {
  const { status, q, setFilter } = useLeadFilters();
  const [searchInput, setSearchInput] = useState(q);
  const debouncedQ = useDebounce(searchInput, 300);

  useMemo(() => {
    if (debouncedQ !== q) setFilter('q', debouncedQ);
  }, [debouncedQ, q, setFilter]);

  const { data: leads = [], isLoading, error } = useLeads({ status, q: debouncedQ });

  return (
    <div className="space-y-[32px] h-[calc(100vh-64px)] flex flex-col">
      <div className="flex items-center justify-between shrink-0">
        <h1 className="text-[20px] font-medium text-[var(--color-primary-text)]">Board</h1>
      </div>

      <div className="flex items-center gap-[16px] shrink-0">
        <div className="relative w-[300px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-tertiary-text)]" />
          <Input 
            placeholder="Search by name or email…" 
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="pl-[36px] h-[36px] w-full bg-[var(--color-surface)] border-[var(--color-border)] focus:border-[var(--color-accent-cyan)] focus:ring-0 placeholder:text-[var(--color-tertiary-text)] shadow-none text-[14px]"
          />
        </div>
        
        <div className="flex items-center gap-1">
          <button 
            onClick={() => setFilter('status', '')}
            className={`px-3 py-[6px] rounded-full text-[12px] font-medium tracking-[0.02em] transition-colors ${!status ? 'bg-[var(--color-hover)] text-[var(--color-primary-text)]' : 'text-[var(--color-tertiary-text)] hover:text-[var(--color-secondary-text)] hover:bg-[var(--color-hover)]'}`}
          >
            ALL
          </button>
          {STATUSES.map(s => {
            const isActive = status === s;
            const color = STATUS_COLORS[s];
            return (
              <button 
                key={s}
                onClick={() => setFilter('status', isActive ? '' : s)}
                className={`px-3 py-[6px] rounded-full text-[12px] font-medium tracking-[0.02em] transition-colors`}
                style={{
                  backgroundColor: isActive ? `${color}1A` : 'transparent',
                  color: isActive ? color : 'var(--color-tertiary-text)'
                }}
              >
                {s}
              </button>
            )
          })}
        </div>
      </div>

      <div className="flex-1 min-h-0">
        <KanbanBoard leads={leads} isLoading={isLoading} error={!!error} />
      </div>
    </div>
  );
}
