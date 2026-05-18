export interface Deal {
  id: number;
  dealNumber: string;
  title: string;
  clientId: number;
  clientName: string;
  managerId: number;
  managerName: string;
  statusId: number;
  statusName: string;
  statusColor: string;
  createdAt: Date;
  updatedAt: Date;
  plannedAmount: number | null;
  actualAmount: number | null;
  currency: string;
  source: string;
  closedAt: Date | null;
  lossReason: string | null;
  comment: string | null;
  daysInCurrentStatus: number;
}

export interface CreateDealRequest {
  clientId: number;
  title: string;
  plannedAmount?: number;
  managerId?: number;
  comment?: string;
}

export interface UpdateDealRequest {
  title?: string;
  plannedAmount?: number;
  managerId?: number;
  comment?: string;
  actualAmount?: number; 
}

export interface ChangeStatusRequest {
  newStatusId: number;
  actualAmount?: number;
  lossReason?: string;
  comment?: string;
}

export interface DealStatusHistory {
  id: number;
  dealId: number;
  oldStatusName: string | null;
  newStatusName: string;
  changedByUserName: string;
  changedAt: Date;
  comment: string | null;
}