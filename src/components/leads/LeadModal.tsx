import { Lead } from '@/types/lead';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogClose } from '@/components/ui/dialog';
import { LeadForm } from './LeadForm';
import { X } from 'lucide-react';
import { useCreateLead, useUpdateLead } from '@/hooks/useLeads';

interface LeadModalProps {
  isOpen: boolean;
  onClose: () => void;
  lead?: Lead;
}

export function LeadModal({ isOpen, onClose, lead }: LeadModalProps) {
  const isEditing = !!lead;
  const createMutation = useCreateLead();
  const updateMutation = useUpdateLead();

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  const handleSubmit = async (data: any) => {
    try {
      if (isEditing && lead) {
        await updateMutation.mutateAsync({ id: lead.id, updates: data });
      } else {
        await createMutation.mutateAsync(data);
      }
      onClose();
    } catch (err) {
      // Form component handles displaying errors if passed, or we can handle it
    }
  };
  
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && !isSubmitting && onClose()}>
      <DialogContent className="max-w-[480px] bg-[var(--color-elevated)] border-[var(--color-border)] rounded-[16px] p-0 gap-0 shadow-none [&>button]:hidden">
        <DialogHeader className="flex flex-row items-center justify-between px-[24px] py-[20px] border-b border-[var(--color-border)] m-0">
          <DialogTitle className="text-[16px] font-medium text-[var(--color-primary-text)] m-0">
            {isEditing ? 'Edit Lead' : 'New Lead'}
          </DialogTitle>
          <DialogClose className="text-[var(--color-tertiary-text)] hover:text-[var(--color-primary-text)] transition-colors focus:outline-none rounded-sm opacity-100 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground m-0 p-0">
            <X className="w-5 h-5" />
            <span className="sr-only">Close</span>
          </DialogClose>
        </DialogHeader>
        <DialogDescription className="sr-only">
          {isEditing ? 'Make changes to this lead' : 'Add a new lead to the CRM'}
        </DialogDescription>
        <div className="p-[24px]">
          <LeadForm initialData={lead} onSubmit={handleSubmit} isSubmitting={isSubmitting} onCancel={onClose} />
        </div>
      </DialogContent>
    </Dialog>
  );
}
