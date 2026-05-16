import { LeadStatus } from '@/types/lead';

const STATUS_CONFIG: Record<LeadStatus, { label: string; className: string }> = {
  NEW: { label: 'NEW', className: 'bg-[#3B82F6]/10 text-[#3B82F6]' },
  CONTACTED: { label: 'CONTACTED', className: 'bg-[#F59E0B]/10 text-[#F59E0B]' },
  QUALIFIED: { label: 'QUALIFIED', className: 'bg-[#8B5CF6]/10 text-[#8B5CF6]' },
  CONVERTED: { label: 'CONVERTED', className: 'bg-[#10B981]/10 text-[#10B981]' },
  LOST: { label: 'LOST', className: 'bg-[#6B7280]/10 text-[#6B7280]' },
};

export function StatusBadge({ status }: { status: LeadStatus }) {
  const config = STATUS_CONFIG[status];
  return (
    <span className={`inline-flex items-center px-[10px] py-[2px] rounded-full text-[12px] font-medium tracking-[0.02em] ${config.className}`}>
      {config.label}
    </span>
  );
}

