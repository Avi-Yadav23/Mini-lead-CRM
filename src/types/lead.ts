export type LeadStatus = 'NEW' | 'CONTACTED' | 'QUALIFIED' | 'CONVERTED' | 'LOST';

export interface Lead {
  id: string;               // UUID — auto-generated on create
  name: string;             // required
  email: string;            // required, valid email format
  phone?: string;           // optional
  status: LeadStatus;       // starts as 'NEW' on creation
  source?: string;          // e.g. "website", "referral", "campaign"
  created_at: string;       // ISO timestamp — auto-set on creation
  updated_at: string;       // ISO timestamp — auto-set on every mutation
}
