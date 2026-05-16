import { Lead, LeadStatus } from '@/types/lead';
import { getAvailableTransitions } from '@/lib/transitions';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Trash2, X } from 'lucide-react';
import { useState } from 'react';

interface BulkActionBarProps {
  selectedLeads: Lead[];
  onClearSelection: () => void;
  onBulkDelete: () => void;
  onBulkStatusChange: (status: LeadStatus) => void;
  isUpdating: boolean;
}

export function BulkActionBar({ selectedLeads, onClearSelection, onBulkDelete, onBulkStatusChange, isUpdating }: BulkActionBarProps) {
  const [statusInput, setStatusInput] = useState<string>('');

  if (selectedLeads.length === 0) return null;

  // Compute intersection of valid next statuses across all selected leads
  const intersectionOfValidStatuses = selectedLeads.reduce((acc, lead) => {
    const validForLead = getAvailableTransitions(lead.status);
    return acc.filter(status => validForLead.includes(status));
  }, ['CONTACTED', 'QUALIFIED', 'CONVERTED', 'LOST'] as LeadStatus[]); // Start with all possible targets

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 rounded-full shadow-xl px-6 py-3 flex items-center gap-6 z-50 animate-in slide-in-from-bottom-10 fade-in duration-300">
      <div className="flex items-center gap-3">
        <span className="font-medium text-sm border-r border-zinc-700 dark:border-zinc-300 pr-4">
          {selectedLeads.length} selected
        </span>
        <Button variant="ghost" size="sm" onClick={onClearSelection} className="h-8 text-zinc-300 dark:text-zinc-600 hover:text-white dark:hover:text-black px-2">
          <X className="w-4 h-4 mr-1.5" /> Clear
        </Button>
      </div>

      <div className="flex items-center gap-3 border-l border-zinc-700 dark:border-zinc-300 pl-4">
        {intersectionOfValidStatuses.length > 0 ? (
          <div className="flex items-center gap-2">
            <span className="text-sm text-zinc-300 dark:text-zinc-600">Change status to:</span>
            <Select disabled={isUpdating} value={statusInput} onValueChange={(v) => {
              setStatusInput(v);
              onBulkStatusChange(v as LeadStatus);
              setTimeout(() => setStatusInput(''), 500); // reset after change
            }}>
              <SelectTrigger className="h-8 w-[140px] bg-transparent border-zinc-700 dark:border-zinc-300 text-white dark:text-zinc-900 focus:ring-0 focus:ring-offset-0">
                <SelectValue placeholder="Select..." />
              </SelectTrigger>
              <SelectContent>
                {intersectionOfValidStatuses.map(s => (
                  <SelectItem key={s} value={s}>{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ) : (
          <span className="text-sm text-zinc-400 dark:text-zinc-500 italic max-w-[200px] truncate" title="Selection contains terminal leads — no bulk status change available.">
            No bulk status available
          </span>
        )}

        <div className="w-px h-6 bg-zinc-700 dark:bg-zinc-300 mx-1"></div>

        <Button variant="destructive" size="sm" onClick={onBulkDelete} disabled={isUpdating} className="h-8">
          <Trash2 className="w-4 h-4 mr-1.5" /> Delete
        </Button>
      </div>
    </div>
  );
}
