import { LeadStatus } from '@/types/lead';

export const NEXT_STATUSES: Record<LeadStatus, LeadStatus[]> = {
  NEW: ['CONTACTED', 'LOST'],
  CONTACTED: ['QUALIFIED', 'LOST'],
  QUALIFIED: ['CONVERTED', 'LOST'],
  CONVERTED: [],
  LOST: [],
};

export const isValidTransition = (current: LeadStatus, target: LeadStatus): boolean => {
  return NEXT_STATUSES[current].includes(target);
};

export const getAvailableTransitions = (current: LeadStatus): LeadStatus[] => {
  return NEXT_STATUSES[current];
};

export const isTerminal = (status: LeadStatus): boolean => {
  return NEXT_STATUSES[status].length === 0;
};
