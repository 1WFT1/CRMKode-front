export interface Meeting {
  id: number;
  dealId: number;
  dealTitle: string;
  clientName: string;
  title: string;
  type: string;
  startTime: Date;
  endTime: Date;
  location?: string;
  videoLink?: string;
  status: string;
  outcome?: string;
  comment?: string;
  reminderMinutes: number[]; 
  organizerId: number;
  organizerName: string;
  participants: Participant[];
}

export interface Participant {
  userId: number;
  userName: string;
  isConfirmed: boolean;
  confirmedAt?: Date;
}

export interface CreateMeetingRequest {
  dealId: number;
  title: string;
  type: number;
  startTime: string;
  endTime: string;
  location?: string;
  videoLink?: string;
  participantIds: number[];
  reminderMinutes: number[];
  comment?: string;
  outcome?: string; 
}

export interface UpdateMeetingRequest {
  dealId: number; 
  title: string;
  type: number;
  startTime: string;
  endTime: string;
  location?: string;
  videoLink?: string;
  participantIds: number[];
  reminderMinutes: number[]; 
  comment?: string;
  outcome?: string; 
}

export interface MeetingOutcomeRequest {
  outcome: string;
  followUpTasks?: string[];
}

export interface ConfirmMeetingRequest {
  isConfirmed: boolean;
}