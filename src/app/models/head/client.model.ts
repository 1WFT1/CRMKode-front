export interface Client {
  id: number;
  type: string;
  fullName: string;
  inn: string | null;
  kpp: string | null;
  legalAddress: string | null;
  actualAddress: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  contactPersonsJson: string | null;
  createdAt: Date;
  source: string;
  comment: string | null;
  dealsCount: number;
}

export interface CreateClientRequest {
  type: string; // 0 - LegalEntity, 1 - PhysicalEntity
  fullName: string;
  inn?: string;
  kpp?: string;
  legalAddress?: string;
  actualAddress?: string;
  phone?: string;
  email?: string;
  website?: string;
  contactPersonsJson?: string;
  comment?: string;
}

export interface UpdateClientRequest {
  type: string;
  fullName: string;
  inn?: string;
  kpp?: string;
  legalAddress?: string;
  actualAddress?: string;
  phone?: string;
  email?: string;
  website?: string;
  contactPersonsJson?: string;
  comment?: string;
}