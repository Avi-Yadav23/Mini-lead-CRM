'use client';

import { useLead } from '@/hooks/useLeads';
import { LeadModal } from '@/components/leads/LeadModal';
import { StatusBadge } from '@/components/leads/StatusBadge';
import { StatusTransition } from '@/components/leads/StatusTransition';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Edit2, Mail, Phone, Calendar, Globe } from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter, usePathname } from 'next/navigation';
import { format } from 'date-fns';

export default function LeadDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const pathname = usePathname();
  const router = useRouter();
  
  const { data: lead, isLoading, error } = useLead(id);

  const isEdit = pathname.endsWith('/edit');

  const closeEditModal = () => {
    router.replace(`/leads/${id}`);
  };

  if (isLoading) {
    return (
      <div className="space-y-[24px] max-w-[800px] mx-auto mt-8">
        <div className="h-[36px] w-[100px] bg-gradient-to-r from-[#1C1C1F] to-[#232326] rounded-md animate-pulse" />
        <div className="bg-[var(--color-surface)] rounded-[12px] border border-[var(--color-border)] p-[32px] space-y-[32px] animate-pulse">
          <div className="flex items-center gap-[16px]">
            <div className="w-[64px] h-[64px] rounded-full bg-[#1C1C1F]" />
            <div className="space-y-[8px]">
              <div className="h-[24px] w-[200px] bg-[#1C1C1F] rounded" />
              <div className="h-[16px] w-[120px] bg-[#1C1C1F] rounded" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !lead) {
    return (
      <div className="text-center py-20 flex flex-col items-center">
        <h2 className="text-[16px] font-medium mb-4 text-[var(--color-primary-text)]">Lead not found</h2>
        <Button asChild><Link href="/leads">Back to Leads</Link></Button>
      </div>
    );
  }

  return (
    <div className="max-w-[800px] mx-auto mt-[16px] space-y-[24px]">
      <div className="flex items-center gap-[8px]">
        <Link href="/leads" className="flex items-center gap-[6px] text-[13px] text-[var(--color-secondary-text)] hover:text-[var(--color-primary-text)] transition-colors group">
          <ArrowLeft className="w-[14px] h-[14px] group-hover:-translate-x-0.5 transition-transform" />
          Back to leads
        </Link>
      </div>

      <div className="bg-[var(--color-surface)] rounded-[12px] border border-[var(--color-border)] overflow-hidden">
        <div className="border-b border-[var(--color-border)] p-[32px] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-[24px]">
          <div className="flex items-center gap-[20px]">
            <div className="w-[64px] h-[64px] rounded-full bg-[rgba(0,212,255,0.08)] border border-[rgba(0,212,255,0.2)] flex items-center justify-center text-[24px] font-bold text-[var(--color-accent-cyan)] shadow-inner">
              {lead.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-[24px] font-medium text-[var(--color-primary-text)] mb-[4px]">{lead.name}</h1>
              <div className="flex items-center gap-[12px] mt-[8px]">
                <StatusBadge status={lead.status} />
                <span className="text-[13px] text-[var(--color-tertiary-text)] flex items-center gap-[6px]">
                  <Calendar className="w-[12px] h-[12px]" />
                  Added {format(new Date(lead.created_at), 'MMM d, yyyy')}
                </span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-[16px] w-full sm:w-auto">
            <StatusTransition lead={lead} />
            <div className="w-[1px] h-[24px] bg-[var(--color-border)]" />
            <Button variant="outline" asChild className="gap-[6px] shrink-0">
              <Link href={`/leads/${lead.id}/edit`}>
                <Edit2 className="w-[14px] h-[14px]" />
                Edit
              </Link>
            </Button>
          </div>
        </div>

        <div className="p-[32px]">
          <h3 className="text-[11px] font-normal text-[var(--color-tertiary-text)] uppercase tracking-[0.08em] mb-[24px]">Contact Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-[48px] gap-y-[32px]">
            <div className="space-y-[8px]">
              <div className="flex items-center gap-[8px] text-[13px] text-[var(--color-secondary-text)]">
                <Mail className="w-[14px] h-[14px]" /> Email Address
              </div>
              <p className="text-[var(--color-primary-text)] text-[14px]">{lead.email}</p>
            </div>
            
            <div className="space-y-[8px]">
              <div className="flex items-center gap-[8px] text-[13px] text-[var(--color-secondary-text)]">
                <Phone className="w-[14px] h-[14px]" /> Phone Number
              </div>
              <p className="text-[var(--color-primary-text)] text-[14px]">{lead.phone || '—'}</p>
            </div>
            
            <div className="space-y-[8px]">
              <div className="flex items-center gap-[8px] text-[13px] text-[var(--color-secondary-text)]">
                <Globe className="w-[14px] h-[14px]" /> Source
              </div>
              <p className="text-[var(--color-primary-text)] text-[14px] capitalize">{lead.source || '—'}</p>
            </div>

            <div className="space-y-[8px]">
              <div className="flex items-center gap-[8px] text-[13px] text-[var(--color-secondary-text)]">
                <Calendar className="w-[14px] h-[14px]" /> Last Updated
              </div>
              <p className="text-[var(--color-primary-text)] text-[14px]">{format(new Date(lead.updated_at), 'PPp')}</p>
            </div>
          </div>
        </div>
      </div>

      <LeadModal 
        isOpen={isEdit}
        onClose={closeEditModal}
        lead={lead}
      />
    </div>
  );
}
