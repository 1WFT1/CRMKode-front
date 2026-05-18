export interface ServiceItem {
  name: string;
  quantity: number;
  unit: string;
  price: number;
  total: number;
}

export interface GenerateKpRequest {
  dealId: number;
  items: ServiceItem[];
  validUntil?: Date;
  comment?: string;
}

export interface Document {
  id: number;
  type: string;
  dealId: number;
  documentNumber: string;
  createdAt: Date;
  validUntil?: Date;
  currency: string;
  totalAmount: number;
  filePath: string;
  isSent: boolean;
  sentAt?: Date;
  comment?: string;
}