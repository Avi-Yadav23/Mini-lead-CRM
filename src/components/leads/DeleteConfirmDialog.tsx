import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Trash2, Loader2 } from 'lucide-react';


interface DeleteConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  isDeleting: boolean;
}

export function DeleteConfirmDialog({ isOpen, onClose, onConfirm, title, isDeleting }: DeleteConfirmDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && !isDeleting && onClose()}>
      <DialogContent className="max-w-[400px] bg-[var(--color-elevated)] border-[var(--color-border)] rounded-[16px] p-0 shadow-none [&>button]:hidden">
        <div className="p-[24px]">
          <div className="flex flex-col items-center text-center">
            <div className="w-[48px] h-[48px] rounded-full bg-[rgba(239,68,68,0.1)] flex items-center justify-center mb-4">
              <Trash2 className="w-[20px] h-[20px] text-[var(--color-destructive)]" />
            </div>
            <DialogHeader className="m-0 p-0 text-center">
              <DialogTitle className="text-[16px] font-medium text-[var(--color-primary-text)] m-0">
                {title}
              </DialogTitle>
              <DialogDescription className="text-[14px] text-[var(--color-secondary-text)] mt-2">
                This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
          </div>
          <div className="flex items-center justify-center gap-3 mt-8">
            <Button variant="ghost" onClick={onClose} disabled={isDeleting} className="w-full">
              Cancel
            </Button>
            <Button variant="destructive" onClick={onConfirm} disabled={isDeleting} className="w-full">
              {isDeleting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Delete'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
