'use client';

import { useVirtualizer } from '@tanstack/react-virtual';
import { useRef } from 'react';
import { Lead } from '@/types/lead';
import { formatDistanceToNow } from 'date-fns';
import { StatusBadge } from './StatusBadge';
import { StatusTransition } from './StatusTransition';
import { Checkbox } from '@/components/ui/checkbox';
import { Eye, Edit2, Trash2, LayoutGrid, ChevronUp, ChevronDown } from 'lucide-react';
import Link from 'next/link';

interface LeadTableProps {
  leads: Lead[];
  isLoading: boolean;
  onEdit: (lead: Lead) => void;
  onDelete: (lead: Lead) => void;
  selectedIds: Set<string>;
  onToggleSelect: (id: string) => void;
  onToggleSelectAll: () => void;
  sort: string;
  order: 'asc' | 'desc';
  onSort: (field: string) => void;
}

function SortIcon({ field, sort, order }: { field: string; sort: string; order: 'asc' | 'desc' }) {
  if (sort !== field) return <ChevronUp className="w-3 h-3 opacity-0 group-hover/th:opacity-30 transition-opacity" />;
  return order === 'asc'
    ? <ChevronUp className="w-3 h-3 text-[var(--color-accent-cyan)]" />
    : <ChevronDown className="w-3 h-3 text-[var(--color-accent-cyan)]" />;
}

export function LeadTable({ leads, isLoading, onEdit, onDelete, selectedIds, onToggleSelect, onToggleSelectAll, sort, order, onSort }: LeadTableProps) {
  const parentRef = useRef<HTMLDivElement>(null);

  const rowVirtualizer = useVirtualizer({
    count: leads.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 52, // exactly 52px row height per spec
    overscan: 5,
  });

  const isAllSelected = leads.length > 0 && selectedIds.size === leads.length;
  const isIndeterminate = selectedIds.size > 0 && selectedIds.size < leads.length;

  if (isLoading) {
    return (
      <div className="h-[600px] flex flex-col gap-[2px]">
        {/* Header skeleton */}
        <div className="h-[40px] border-b border-[var(--color-border)] mb-2" />
        {Array.from({ length: 10 }).map((_, i) => (
          <div key={i} className="h-[52px] bg-gradient-to-r from-[#1C1C1F] to-[#232326] rounded-md animate-pulse shrink-0"></div>
        ))}
      </div>
    );
  }

  if (leads.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[400px] text-center w-full">
        <LayoutGrid className="w-8 h-8 text-[var(--color-tertiary-text)] mb-4 stroke-1" />
        <h3 className="text-[16px] text-[var(--color-primary-text)] font-medium mb-1">No leads yet</h3>
        <p className="text-[14px] text-[var(--color-secondary-text)]">
          Add your first lead to start tracking your pipeline.
        </p>
      </div>
    );
  }

  return (
    <div className="relative w-full">
      <div ref={parentRef} className="h-[600px] overflow-auto">
        <table className="w-full text-left whitespace-nowrap table-fixed">
          <thead className="sticky top-0 z-10 bg-[var(--color-background)]">
            <tr>
              <th className="w-12 border-b border-[var(--color-border)]">
                <div className="flex justify-center h-[40px] items-center">
                  <Checkbox 
                    checked={isAllSelected ? true : isIndeterminate ? 'indeterminate' : false} 
                    onCheckedChange={onToggleSelectAll}
                    aria-label="Select all"
                    className="border-[var(--color-tertiary-text)] data-[state=checked]:bg-[var(--color-accent-cyan)] data-[state=checked]:border-[var(--color-accent-cyan)]"
                  />
                </div>
              </th>
              <th className="group/th w-[200px] px-4 h-[40px] align-middle border-b border-[var(--color-border)] cursor-pointer select-none" onClick={() => onSort('name')}>
                <button className="flex items-center gap-1 text-[11px] font-normal uppercase tracking-[0.08em] text-[var(--color-tertiary-text)] hover:text-[var(--color-secondary-text)] transition-colors">
                  Name <SortIcon field="name" sort={sort} order={order} />
                </button>
              </th>
              <th className="group/th w-[200px] px-4 h-[40px] align-middle border-b border-[var(--color-border)] cursor-pointer select-none" onClick={() => onSort('email')}>
                <button className="flex items-center gap-1 text-[11px] font-normal uppercase tracking-[0.08em] text-[var(--color-tertiary-text)] hover:text-[var(--color-secondary-text)] transition-colors">
                  Email <SortIcon field="email" sort={sort} order={order} />
                </button>
              </th>
              <th className="group/th w-[160px] px-4 h-[40px] align-middle border-b border-[var(--color-border)] cursor-pointer select-none" onClick={() => onSort('status')}>
                <button className="flex items-center gap-1 text-[11px] font-normal uppercase tracking-[0.08em] text-[var(--color-tertiary-text)] hover:text-[var(--color-secondary-text)] transition-colors">
                  Status <SortIcon field="status" sort={sort} order={order} />
                </button>
              </th>
              <th className="w-[120px] px-4 h-[40px] align-middle text-[11px] font-normal uppercase tracking-[0.08em] text-[var(--color-tertiary-text)] border-b border-[var(--color-border)]">Source</th>
              <th className="group/th w-[140px] px-4 h-[40px] align-middle border-b border-[var(--color-border)] cursor-pointer select-none" onClick={() => onSort('updated_at')}>
                <button className="flex items-center gap-1 text-[11px] font-normal uppercase tracking-[0.08em] text-[var(--color-tertiary-text)] hover:text-[var(--color-secondary-text)] transition-colors">
                  Last Updated <SortIcon field="updated_at" sort={sort} order={order} />
                </button>
              </th>
              <th className="w-[160px] px-4 h-[40px] align-middle text-[11px] font-normal uppercase tracking-[0.08em] text-[var(--color-tertiary-text)] border-b border-[var(--color-border)]">Transition</th>
              <th className="w-[120px] px-4 h-[40px] align-middle text-[11px] font-normal uppercase tracking-[0.08em] text-[var(--color-tertiary-text)] border-b border-[var(--color-border)] text-right">Actions</th>
            </tr>
          </thead>
          <tbody style={{ height: `${rowVirtualizer.getTotalSize()}px`, position: 'relative', display: 'block' }}>
            {rowVirtualizer.getVirtualItems().map((virtualRow) => {
              const lead = leads[virtualRow.index];
              const isSelected = selectedIds.has(lead.id);

              return (
                <tr
                  key={lead.id}
                  className={`absolute w-full flex items-center transition-colors group h-[52px] ${isSelected ? 'bg-[rgba(0,212,255,0.04)]' : 'hover:bg-[#0F0F11]'}`}
                  style={{
                    transform: `translateY(${virtualRow.start}px)`,
                  }}
                >
                  <td className="w-12 shrink-0 flex justify-center">
                    <Checkbox 
                      checked={isSelected} 
                      onCheckedChange={() => onToggleSelect(lead.id)}
                      className="border-[var(--color-tertiary-text)] data-[state=checked]:bg-[var(--color-accent-cyan)] data-[state=checked]:border-[var(--color-accent-cyan)]"
                    />
                  </td>
                  <td className="w-[200px] shrink-0 px-4 overflow-hidden text-ellipsis text-[var(--color-primary-text)] font-medium text-[14px]">
                    <Link href={`/leads/${lead.id}`} className="hover:text-[var(--color-accent-cyan)] transition-colors block truncate">
                      {lead.name}
                    </Link>
                  </td>
                  <td className="w-[200px] shrink-0 px-4 overflow-hidden text-ellipsis text-[13px] text-[var(--color-secondary-text)] truncate">
                    {lead.email}
                  </td>
                  <td className="w-[160px] shrink-0 px-4 flex items-center">
                    <StatusBadge status={lead.status} />
                  </td>
                  <td className="w-[120px] shrink-0 px-4 text-[13px] text-[var(--color-secondary-text)] capitalize truncate">
                    {lead.source || '—'}
                  </td>
                  <td className="w-[140px] shrink-0 px-4 text-[13px] text-[var(--color-secondary-text)]">
                    {formatDistanceToNow(new Date(lead.updated_at))} ago
                  </td>
                  <td className="w-[160px] shrink-0 px-4 flex items-center">
                    <StatusTransition lead={lead} />
                  </td>
                  <td className="w-[120px] shrink-0 px-4 flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity focus-within:opacity-100">
                    <Link href={`/leads/${lead.id}`} className="text-[var(--color-tertiary-text)] hover:text-[var(--color-primary-text)] transition-colors focus:outline-none">
                      <Eye className="w-4 h-4" />
                    </Link>
                    <button onClick={() => onEdit(lead)} className="text-[var(--color-tertiary-text)] hover:text-[var(--color-primary-text)] transition-colors focus:outline-none">
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button onClick={() => onDelete(lead)} className="text-[var(--color-tertiary-text)] hover:text-[var(--color-primary-text)] transition-colors focus:outline-none">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
