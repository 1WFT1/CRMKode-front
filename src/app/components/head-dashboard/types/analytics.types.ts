import { Deal } from '../../../models/deal.model';

export interface FunnelStage {
  stage: string;
  count: number;
  conv: string;
}

export interface ManagerPerformance {
  name: string;
  sumFormatted: string;
  wonSum: number;
  conv: string;
  dealsCount: number;
  wonDeals: number;
}

export interface ForecastData {
  kpStageSum: number;
  kpStageSumFormatted: string;
  negotiationSum: number;
  negotiationSumFormatted: string;
  kpCoeff: number;
  negotiationCoeff: number;
  totalForecast: number;
  totalForecastFormatted: string;
}

export interface StalledDeal {
  id: number;
  name: string;
  clientName: string;
  manager: string;
  status: string;
  days: number;
  issue: string;
}

export interface AnalyticsStats {
  totalRevenue: number;
  totalRevenueFormatted: string;
  conversionRate: number;
  averageCheck: number;
  averageCheckFormatted: string;
  newLeadsCount: number;
}