export interface ManagerStats {
  totalDeals: number;
  totalAmount: number;
  pendingTasks: number;
  overdueTasks: number;
  upcomingMeetings: number;
}

export interface ManagerDeal {
  id: number;
  name: string;
  amount: number;
  status: string;
  statusClass: string;
  date: string;
}

export interface ManagerTask {
  id: number;
  title: string;
  due: string;
  priority: string;
  status: string;
}

export interface ManagerMeeting {
  id: number;
  title: string;
  date: string;
  time: string;
  type: string;
}