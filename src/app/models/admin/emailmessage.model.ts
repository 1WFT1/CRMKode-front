export interface EmailMessage {
  id: number;
  messageId: string;
  dealId?: number;
  clientId?: number;
  clientName: string;
  direction: string;
  fromAddress: string;
  toAddress: string;
  subject?: string;
  bodyPlainText?: string;
  sentAt: Date;
  processingStatus: string;
}