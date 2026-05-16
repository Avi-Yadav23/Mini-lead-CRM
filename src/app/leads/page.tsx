'use client';

import { useState, useMemo, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useLeads, useDeleteLead, useUpdateLead } from '@/hooks/useLeads';
import { useLeadFilters } from '@/hooks/useLeadFilters';
import { useDebounce } from '@/hooks/useDebounce';
import { LeadTable } from '@/components/leads/LeadTable';
import { LeadModal } from '@/components/leads/LeadModal';
import { DeleteConfirmDialog } from '@/components/leads/DeleteConfirmDialog';
import { BulkActionBar } from '@/components/leads/BulkActionBar';
import { Lead, LeadStatus } from '@/types/lead';
import { deleteLead, updateLead } from '@/api/leads';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Plus, Search } from 'lucide-react';
import { toast } from 'sonner';
import { usePathname, useRouter } from 'next/navigation';

const STATUSES: LeadStatus[] = ['NEW', 'CONTACTED', 'QUALIFIED', 'CONVERTED', 'LOST'];
const STATUS_COLORS: Record<LeadStatus, string> = {
  NEW: '#3B82F6',
  CONTACTED: '#F59E0B',
  QUALIFIED: '#8B5CF6',
  CONVERTED: '#10B981',
  LOST: '#6B7280',
};

export default function LeadsPage() {
  const { status, q, sort, order, setFilter, setSort } = useLeadFilters();
  const [searchInput, setSearchInput] = useState(q);
  const debouncedQ = useDebounce(searchInput, 300);
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();

  // Sync debounced search to URL
  useMemo(() => {
    if (debouncedQ !== q) {
      setFilter('q', debouncedQ);
    }
  }, [debouncedQ, q, setFilter]);

  const { data: leads = [], isLoading, error, refetch } = useLeads({ status, q: debouncedQ });

  // Client-side sort applied after fetch
  const sortedLeads = useMemo(() => {
    if (!sort) return leads;
    return [...leads].sort((a, b) => {
      const aVal = String(a[sort as keyof Lead] ?? '');
      const bVal = String(b[sort as keyof Lead] ?? '');
      const cmp = aVal.localeCompare(bVal, undefined, { numeric: true });
      return order === 'desc' ? -cmp : cmp;
    });
  }, [leads, sort, order]);

  const handleSort = (field: string) => {
    if (sort === field) {
      setSort(field, order === 'asc' ? 'desc' : 'asc');
    } else {
      setSort(field, 'asc');
    }
  };

  const isNewRoute = pathname === '/leads/new';
  const [isModalOpen, setIsModalOpen] = useState(isNewRoute);

  useEffect(() => {
    if (isNewRoute) setIsModalOpen(true);
  }, [isNewRoute]);

  const handleCloseModal = () => {
    setIsModalOpen(false);
    if (isNewRoute) router.replace('/leads');
  };

  const [leadToEdit, setLeadToEdit] = useState<Lead | undefined>();
  const [leadToDelete, setLeadToDelete] = useState<Lead | undefined>();
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Bulk operation state
  const [isBulkDeleteOpen, setIsBulkDeleteOpen] = useState(false);
  const [isBulkOperating, setIsBulkOperating] = useState(false);

  const deleteMutation = useDeleteLead();
  const updateMutation = useUpdateLead();

  const handleCreate = () => {
    setLeadToEdit(undefined);
    setIsModalOpen(true);
  };

  const handleEdit = (lead: Lead) => {
    setLeadToEdit(lead);
    setIsModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (leadToDelete) {
      try {
        await deleteMutation.mutateAsync(leadToDelete.id);
        setSelectedIds(prev => {
          const next = new Set(prev);
          next.delete(leadToDelete.id);
          return next;
        });
        setLeadToDelete(undefined);
      } catch (e) {
        // Error handled in hook
      }
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === leads.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(leads.map(l => l.id)));
    }
  };

  // Opens confirmation dialog; actual deletion runs in executeBulkDelete
  const handleBulkDelete = () => {
    setIsBulkDeleteOpen(true);
  };

  const executeBulkDelete = async () => {
    const ids = Array.from(selectedIds);
    setIsBulkOperating(true);

    const results = await Promise.allSettled(ids.map(id => deleteLead(id)));

    queryClient.invalidateQueries({ queryKey: ['leads'] });
    setIsBulkOperating(false);
    setIsBulkDeleteOpen(false);
    setSelectedIds(new Set());

    const succeeded = results.filter(r => r.status === 'fulfilled').length;
    const failed = results
      .map((r, i) => ({ r, id: ids[i] }))
      .filter(({ r }) => r.status === 'rejected');

    if (failed.length === 0) {
      toast.success(`Deleted ${succeeded} lead${succeeded !== 1 ? 's' : ''}`);
    } else {
      const failedNames = failed
        .map(({ id }) => leads.find(l => l.id === id)?.name ?? id)
        .join(', ');
      toast.warning(`Deleted ${succeeded} of ${ids.length} leads`, {
        description: `Failed: ${failedNames}`,
      });
    }
  };

  const handleBulkStatusChange = async (newStatus: LeadStatus) => {
    const ids = Array.from(selectedIds);
    setIsBulkOperating(true);

    const results = await Promise.allSettled(
      ids.map(id => updateLead(id, { status: newStatus }))
    );

    queryClient.invalidateQueries({ queryKey: ['leads'] });
    setIsBulkOperating(false);
    setSelectedIds(new Set());

    const succeeded = results.filter(r => r.status === 'fulfilled').length;
    const failed = results
      .map((r, i) => ({ r, id: ids[i] }))
      .filter(({ r }) => r.status === 'rejected');

    if (failed.length === 0) {
      toast.success(`Updated ${succeeded} lead${succeeded !== 1 ? 's' : ''} to ${newStatus}`);
    } else {
      const failedNames = failed
        .map(({ id }) => leads.find(l => l.id === id)?.name ?? id)
        .join(', ');
      toast.warning(`Updated ${succeeded} of ${ids.length} leads`, {
        description: `Failed: ${failedNames}`,
      });
    }
  };

  return (
    <div className="space-y-[32px]">
      <div className="flex items-center justify-between">
        <h1 className="text-[20px] font-medium text-[var(--color-primary-text)]">Leads</h1>
        <Button onClick={handleCreate} className="gap-2">
          <Plus className="w-4 h-4" /> New Lead
        </Button>
      </div>

      <div className="flex items-center gap-[16px]">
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

      {error ? (
        <div className="flex flex-col items-center justify-center p-12 border-l-4 border-[var(--color-destructive)] bg-[var(--color-surface)] rounded-xl">
          <span className="text-[var(--color-primary-text)] mb-4">Failed to load leads.</span>
          <Button variant="outline" size="sm" onClick={() => refetch()}>Retry</Button>
        </div>
      ) : (
        <LeadTable
          leads={sortedLeads}
          isLoading={isLoading}
          onEdit={handleEdit}
          onDelete={(lead) => setLeadToDelete(lead)}
          selectedIds={selectedIds}
          onToggleSelect={toggleSelect}
          onToggleSelectAll={toggleSelectAll}
          sort={sort}
          order={order}
          onSort={handleSort}
        />
      )}

      <LeadModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        lead={leadToEdit}
      />

      {/* Single-lead delete confirmation */}
      <DeleteConfirmDialog
        isOpen={!!leadToDelete}
        onClose={() => setLeadToDelete(undefined)}
        onConfirm={handleDeleteConfirm}
        title={leadToDelete ? `Delete ${leadToDelete.name}?` : 'Delete?'}
        isDeleting={deleteMutation.isPending}
      />

      {/* Bulk delete confirmation */}
      <DeleteConfirmDialog
        isOpen={isBulkDeleteOpen}
        onClose={() => setIsBulkDeleteOpen(false)}
        onConfirm={executeBulkDelete}
        title={`Delete ${selectedIds.size} lead${selectedIds.size !== 1 ? 's' : ''}?`}
        isDeleting={isBulkOperating}
      />

      <BulkActionBar
        selectedLeads={leads.filter(l => selectedIds.has(l.id))}
        onClearSelection={() => setSelectedIds(new Set())}
        onBulkDelete={handleBulkDelete}
        onBulkStatusChange={handleBulkStatusChange}
        isUpdating={isBulkOperating || deleteMutation.isPending || updateMutation.isPending}
      />
    </div>
  );
}
