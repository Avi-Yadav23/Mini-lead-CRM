import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Lead } from '@/types/lead';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';

const leadSchema = z.object({
  name: z.string().min(2, 'Name is required (at least 2 characters)'),
  email: z.string().email('Valid email is required'),
  phone: z.string().optional(),
  source: z.string().optional(),
});

type LeadFormData = z.infer<typeof leadSchema>;

interface LeadFormProps {
  initialData?: Lead;
  onSubmit: (data: LeadFormData) => Promise<void>;
  isSubmitting: boolean;
  onCancel: () => void;
}

export function LeadForm({ initialData, onSubmit, isSubmitting, onCancel }: LeadFormProps) {
  const { register, handleSubmit, formState: { errors } } = useForm<LeadFormData>({
    resolver: zodResolver(leadSchema),
    defaultValues: {
      name: initialData?.name || '',
      email: initialData?.email || '',
      phone: initialData?.phone || '',
      source: initialData?.source || '',
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-[20px]">
      <div className="space-y-[16px]">
        <div className="space-y-[6px]">
          <label htmlFor="name" className="block text-[11px] font-normal uppercase tracking-[0.08em] text-[var(--color-secondary-text)]">
            Name
          </label>
          <input
            {...register('name')}
            id="name"
            className={`w-full h-[40px] px-[12px] bg-[var(--color-surface)] border ${errors.name ? 'border-[var(--color-destructive)] focus:ring-[var(--color-destructive)]/10' : 'border-[var(--color-border)] focus:border-[var(--color-accent-cyan)] focus:ring-[3px] focus:ring-[rgba(0,212,255,0.1)]'} rounded-[8px] text-[14px] text-[var(--color-primary-text)] outline-none transition-all placeholder:text-[var(--color-tertiary-text)]`}
            placeholder="John Doe"
            disabled={isSubmitting}
          />
          {errors.name && <p className="text-[12px] text-[var(--color-destructive)]">{errors.name.message}</p>}
        </div>

        <div className="space-y-[6px]">
          <label htmlFor="email" className="block text-[11px] font-normal uppercase tracking-[0.08em] text-[var(--color-secondary-text)]">
            Email
          </label>
          <input
            {...register('email')}
            id="email"
            type="email"
            className={`w-full h-[40px] px-[12px] bg-[var(--color-surface)] border ${errors.email ? 'border-[var(--color-destructive)] focus:ring-[var(--color-destructive)]/10' : 'border-[var(--color-border)] focus:border-[var(--color-accent-cyan)] focus:ring-[3px] focus:ring-[rgba(0,212,255,0.1)]'} rounded-[8px] text-[14px] text-[var(--color-primary-text)] outline-none transition-all placeholder:text-[var(--color-tertiary-text)]`}
            placeholder="john@example.com"
            disabled={isSubmitting}
          />
          {errors.email && <p className="text-[12px] text-[var(--color-destructive)]">{errors.email.message}</p>}
        </div>

        <div className="space-y-[6px]">
          <label htmlFor="phone" className="block text-[11px] font-normal uppercase tracking-[0.08em] text-[var(--color-secondary-text)]">
            Phone (Optional)
          </label>
          <input
            {...register('phone')}
            id="phone"
            className="w-full h-[40px] px-[12px] bg-[var(--color-surface)] border border-[var(--color-border)] focus:border-[var(--color-accent-cyan)] focus:ring-[3px] focus:ring-[rgba(0,212,255,0.1)] rounded-[8px] text-[14px] text-[var(--color-primary-text)] outline-none transition-all placeholder:text-[var(--color-tertiary-text)]"
            placeholder="+1 (555) 000-0000"
            disabled={isSubmitting}
          />
        </div>

        <div className="space-y-[6px]">
          <label htmlFor="source" className="block text-[11px] font-normal uppercase tracking-[0.08em] text-[var(--color-secondary-text)]">
            Source (Optional)
          </label>
          <select
            {...register('source')}
            id="source"
            className="w-full h-[40px] px-[12px] bg-[var(--color-surface)] border border-[var(--color-border)] focus:border-[var(--color-accent-cyan)] focus:ring-[3px] focus:ring-[rgba(0,212,255,0.1)] rounded-[8px] text-[14px] text-[var(--color-primary-text)] outline-none transition-all"
            disabled={isSubmitting}
          >
            <option value="">Select source...</option>
            <option value="website">Website</option>
            <option value="referral">Referral</option>
            <option value="cold_outreach">Cold Outreach</option>
            <option value="conference">Conference</option>
          </select>
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 pt-4 border-t border-[var(--color-border)]">
        <Button 
          type="button" 
          variant="ghost" 
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button 
          type="submit" 
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            'Save Lead'
          )}
        </Button>
      </div>
    </form>
  );
}
