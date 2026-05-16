import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getLeads, getLead, createLead, updateLead, deleteLead } from '@/api/leads';
import { Lead } from '@/types/lead';
import { toast } from 'sonner';

export function useLeads(filters: { status?: string; q?: string }) {
  return useQuery({
    queryKey: ['leads', filters],
    queryFn: () => getLeads(filters),
  });
}

export function useLead(id: string) {
  return useQuery({
    queryKey: ['leads', id],
    queryFn: () => getLead(id),
    enabled: !!id,
  });
}

export function useCreateLead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createLead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leads'] });
      toast.success('Lead created successfully');
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : 'Failed to create lead');
    },
  });
}

export function useUpdateLead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<Lead> }) => updateLead(id, updates),
    onMutate: async ({ id, updates }) => {
      await queryClient.cancelQueries({ queryKey: ['leads'] });
      const previousLeads = queryClient.getQueryData<Lead[]>(['leads']);
      
      // Optimistic update for all leads
      queryClient.setQueriesData({ queryKey: ['leads'] }, (old: any) => {
        if (!Array.isArray(old)) return old;
        return old.map(lead => lead.id === id ? { ...lead, ...updates } : lead);
      });

      return { previousLeads };
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['leads'] });
    },
    onError: (error, variables, context) => {
      if (context?.previousLeads) {
        queryClient.setQueriesData({ queryKey: ['leads'] }, context.previousLeads);
      }
      toast.error(error instanceof Error ? error.message : 'Failed to update lead');
    },
  });
}

export function useDeleteLead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteLead,
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ['leads'] });
      const previousLeads = queryClient.getQueryData<Lead[]>(['leads']);
      
      // Optimistic update
      queryClient.setQueriesData({ queryKey: ['leads'] }, (old: any) => {
        if (!Array.isArray(old)) return old;
        return old.filter(lead => lead.id !== id);
      });

      return { previousLeads };
    },
    onSuccess: () => {
      toast.success('Lead deleted');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['leads'] });
    },
    onError: (error, variables, context) => {
      if (context?.previousLeads) {
        queryClient.setQueriesData({ queryKey: ['leads'] }, context.previousLeads);
      }
      toast.error(error instanceof Error ? error.message : 'Failed to delete lead');
    },
  });
}
