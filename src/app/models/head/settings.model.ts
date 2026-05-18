export interface StatusSettings {
  id: number;
  name: string;
  orderNumber: number;
  colorHex: string;
  maxDays: number | null;
  isTerminal: boolean;
  isSystem: boolean;
}

export interface ForecastSettings {
  kpCoefficient: number;
  negotiationCoefficient: number;
}

export interface StalledSettings {
  newLeadMaxDays: number;
  inWorkMaxDays: number;
  kpSentMaxDays: number;
  negotiationsMaxDays: number;
  invoiceSentMaxDays: number;
}

export interface SettingsData {
  statuses: StatusSettings[];
  forecast: ForecastSettings;
  stalled: StalledSettings;
}