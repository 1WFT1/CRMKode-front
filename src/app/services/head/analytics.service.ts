import { Injectable } from '@angular/core';
import { Deal } from '../../models/deal.model';
import { STATUS_ORDER, DEFAULT_STALLED_LIMITS } from '../../components/head-dashboard/constants/status.constants';
import { AnalyticsStats, FunnelStage, ManagerPerformance, ForecastData, StalledDeal } from '../../components/head-dashboard/types/analytics.types';

@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  
  private formatAmount(amount: number | null): string {
    return amount ? new Intl.NumberFormat('ru-RU').format(amount) + ' ₽' : '0 ₽';
  }

  getStats(deals: Deal[]): AnalyticsStats {
    const wonDeals = deals.filter(d => d.statusName === 'Сделка закрыта (успех)');
    const totalRevenue = wonDeals.reduce((s, d) => s + (d.actualAmount || 0), 0);
    const newDeals = deals.filter(d => d.statusName === 'Новый лид').length;
    const conversionRate = newDeals ? Math.round((wonDeals.length / newDeals) * 100) : 0;
    const averageCheck = wonDeals.length ? Math.round(totalRevenue / wonDeals.length) : 0;
    const weekAgo = new Date(new Date().setDate(new Date().getDate() - 7));
    const newLeadsCount = deals.filter(d => d.statusName === 'Новый лид' && new Date(d.createdAt) >= weekAgo).length;

    return {
      totalRevenue,
      totalRevenueFormatted: this.formatAmount(totalRevenue),
      conversionRate,
      averageCheck,
      averageCheckFormatted: this.formatAmount(averageCheck),
      newLeadsCount
    };
  }

  getFunnelData(deals: Deal[]): FunnelStage[] {
    const groups: Record<string, number> = {};
    deals.forEach(d => groups[d.statusName] = (groups[d.statusName] || 0) + 1);
    let lastCount = 0;
    return STATUS_ORDER.map(stage => {
      const count = groups[stage] || 0;
      const conv = lastCount ? ((count / lastCount) * 100).toFixed(0) + '%' : '—';
      lastCount = count || lastCount;
      return { stage, count, conv };
    });
  }

  getManagersPerformance(deals: Deal[]): ManagerPerformance[] {
    const map: Record<number, any> = {};
    deals.forEach(d => {
      if (!map[d.managerId]) map[d.managerId] = { name: d.managerName, wonSum: 0, dealsCount: 0, wonDeals: 0 };
      map[d.managerId].dealsCount++;
      if (d.statusName === 'Сделка закрыта (успех)') {
        map[d.managerId].wonSum += d.actualAmount || 0;
        map[d.managerId].wonDeals++;
      }
    });
    return Object.values(map).map(m => ({
      ...m,
      sumFormatted: this.formatAmount(m.wonSum),
      conv: m.dealsCount ? Math.round((m.wonDeals / m.dealsCount) * 100) + '%' : '0%'
    })).sort((a, b) => b.wonSum - a.wonSum);
  }

  getForecastData(deals: Deal[], kpCoeff: number, negCoeff: number): ForecastData {
    const kpSum = deals.filter(d => d.statusName === 'КП отправлено').reduce((s, d) => s + (d.plannedAmount || 0), 0);
    const negSum = deals.filter(d => d.statusName === 'Переговоры').reduce((s, d) => s + (d.plannedAmount || 0), 0);
    return {
      kpStageSum: kpSum,
      kpStageSumFormatted: this.formatAmount(kpSum),
      negotiationSum: negSum,
      negotiationSumFormatted: this.formatAmount(negSum),
      kpCoeff,
      negotiationCoeff: negCoeff,
      totalForecast: (kpSum * kpCoeff) + (negSum * negCoeff),
      totalForecastFormatted: this.formatAmount((kpSum * kpCoeff) + (negSum * negCoeff))
    };
  }

  getStalledDeals(deals: Deal[], customLimits?: Record<string, number>): StalledDeal[] {
    const limits = customLimits || DEFAULT_STALLED_LIMITS;
    return deals.filter(d => limits[d.statusName] && d.daysInCurrentStatus > limits[d.statusName]).map(d => ({
      id: d.id,
      name: d.title,
      clientName: d.clientName,
      manager: d.managerName,
      status: d.statusName,
      days: d.daysInCurrentStatus,
      issue: `${d.statusName} без изменений ${d.daysInCurrentStatus} дней`
    }));
  }

  filterDeals(deals: Deal[], searchTerm: string): Deal[] {
    if (!searchTerm) return deals;
    const term = searchTerm.toLowerCase();
    return deals.filter(d => 
      d.title.toLowerCase().includes(term) ||
      d.clientName.toLowerCase().includes(term) ||
      d.managerName.toLowerCase().includes(term)
    );
  }
}