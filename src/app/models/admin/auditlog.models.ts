export interface AuditLog {
  id: number;
  createdAt: Date;
  userId: number;
  userName: string;
  userEmail: string;
  ipAddress: string;
  actionType: string;
  objectId?: number;
  objectType?: string;
  description: string;
  isSuccess: boolean;
  errorMessage?: string;
}