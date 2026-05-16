import { Lead, LeadStatus } from '@/types/lead';

const API_BASE = 'http://localhost:3001';

export async function getLeads(params?: { status?: string, q?: string }): Promise<Lead[]> {
  const url = new URL(`${API_BASE}/leads`);
  if (params?.status) {
    // json-server allows multiple values via multiple query params e.g. status=NEW&status=CONTACTED
    // we'll handle comma separated values from the UI
    const statuses = params.status.split(',').filter(Boolean);
    statuses.forEach(s => url.searchParams.append('status', s));
  }
  if (params?.q) {
    url.searchParams.set('q', params.q);
  }

  const res = await fetch(url.toString());
  if (!res.ok) throw new Error('Failed to fetch leads');
  return res.json();
}

export async function getLead(id: string): Promise<Lead> {
  const res = await fetch(`${API_BASE}/leads/${id}`);
  if (!res.ok) throw new Error('Failed to fetch lead');
  return res.json();
}

export async function createLead(lead: Omit<Lead, 'id' | 'created_at' | 'updated_at' | 'status'>): Promise<Lead> {
  const now = new Date().toISOString();
  const payload: Omit<Lead, 'id'> = {
    ...lead,
    status: 'NEW',
    created_at: now,
    updated_at: now,
  };

  const res = await fetch(`${API_BASE}/leads`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Failed to create lead');
  return res.json();
}

export async function updateLead(id: string, updates: Partial<Lead>): Promise<Lead> {
  const payload = {
    ...updates,
    updated_at: new Date().toISOString(),
  };

  const res = await fetch(`${API_BASE}/leads/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Failed to update lead');
  return res.json();
}

export async function deleteLead(id: string): Promise<void> {
  const res = await fetch(`${API_BASE}/leads/${id}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error('Failed to delete lead');
}
