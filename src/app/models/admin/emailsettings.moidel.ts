export interface EmailSettings {
  imapServer: string;
  imapPort: number;
  smtpServer: string;
  smtpPort: number;
  email: string;
  password?: string;
  checkIntervalMinutes: number;
  leadDistributionRule: number;
}