export interface FollowUpTask {
  id: number;
  dealId: number;
  dealTitle: string;
  clientName: string; 
  actionType: string;
  description: string;
  dueDate: string; 
  priority: string;
  status: string;
  completedAt: string | null;
  createdAt: string;
  createdByUserId: number;
  createdByUserName: string;
  assignedToUserId: number;
  assignedToUserName: string;
  isRecurring: boolean;
  recurringIntervalDays: number | null;
  isOverdue: boolean;
  daysOverdue: number;
}

export interface CreateTaskRequest {
  dealId: number;
  actionType: string;
  description: string;
  dueDate: string;  // Должно быть в формате yyyy-MM-dd
  priority: number; // 0-3
  assignedToUserId?: number;
}

export interface UpdateTaskRequest {
  description: string;
  dueDate: string;
  priority: number;
  assignedToUserId?: number;
}

export interface CompleteTaskRequest {
  comment?: string;
}