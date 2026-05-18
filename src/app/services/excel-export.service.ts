import { Injectable } from '@angular/core';
import * as XLSX from 'xlsx';

@Injectable({
  providedIn: 'root'
})
export class ExcelExportService {

  // Экспорт данных в Excel
  exportToExcel(data: any[], fileName: string, sheetName: string = 'Sheet1') {
    if (!data || data.length === 0) {
      console.warn('Нет данных для экспорта');
      return;
    }

    // Создаем рабочий лист
    const worksheet = XLSX.utils.json_to_sheet(data);
    
    // Настройка ширины колонок
    const columnWidths = this.getColumnWidths(data);
    worksheet['!cols'] = columnWidths;
    
    // Создаем рабочую книгу
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
    
    // Сохраняем файл
    XLSX.writeFile(workbook, `${fileName}.xlsx`);
  }

  // Экспорт KPI менеджеров
    exportKpiManagers(managers: any[]) {
    const data = managers.map(m => ({
        'Менеджер': m.name || '—',
        'Сумма закрытых сделок (₽)': m.sum || 0,
        'Конверсия (%)': (m.conv || '0%').replace('%', ''),
        'Всего сделок': m.dealsCount || 0,
        'Закрыто успешно': m.wonDeals || 0
    }));
    this.exportToExcel(data, 'KPI_менеджеров', 'KPI');
    }

  // Экспорт сделок
  exportDeals(deals: any[]) {
    const data = deals.map(d => ({
      'Номер сделки': d.dealNumber,
      'Название': d.title,
      'Клиент': d.clientName,
      'Менеджер': d.managerName,
      'Статус': d.statusName,
      'Плановая сумма (₽)': d.plannedAmount || 0,
      'Итоговая сумма (₽)': d.actualAmount || 0,
      'Создана': new Date(d.createdAt).toLocaleDateString('ru-RU')
    }));
    this.exportToExcel(data, 'Сделки', 'Deals');
  }

  // Экспорт клиентов
  exportClients(clients: any[]) {
    const data = clients.map(c => ({
      'Наименование': c.fullName,
      'Тип': c.type === 'LegalEntity' ? 'Юридическое лицо' : 'Физическое лицо',
      'ИНН': c.inn || '—',
      'КПП': c.kpp || '—',
      'Телефон': c.phone || '—',
      'Email': c.email || '—',
      'Юридический адрес': c.legalAddress || '—',
      'Комментарий': c.comment || '—',
      'Создан': new Date(c.createdAt).toLocaleDateString('ru-RU')
    }));
    this.exportToExcel(data, 'Клиенты', 'Clients');
  }

  // Экспорт статусов
  exportStatuses(statuses: any[]) {
    const data = statuses.map(s => ({
      'Номер': s.orderNumber,
      'Название статуса': s.name,
      'Цвет': s.colorHex,
      'Макс. дней': s.maxDays || 'Без ограничения',
      'Терминальный': s.isTerminal ? 'Да' : 'Нет',
      'Системный': s.isSystem ? 'Да' : 'Нет'
    }));
    this.exportToExcel(data, 'Статусы_сделок', 'Statuses');
  }

  // Экспорт зависших сделок
  exportStalledDeals(deals: any[]) {
    const data = deals.map(d => ({
      'Название сделки': d.name,
      'Клиент': d.clientName,
      'Менеджер': d.manager,
      'Статус': d.status,
      'Дней без изменений': d.days,
      'Проблема': d.issue
    }));
    this.exportToExcel(data, 'Зависшие_сделки', 'Stalled');
  }

  // Автоматическая настройка ширины колонок
  private getColumnWidths(data: any[]): { wch: number }[] {
    if (!data.length) return [];
    
    const widths: number[] = [];
    const headers = Object.keys(data[0]);
    
    headers.forEach((header, idx) => {
      let maxLength = header.length;
      data.forEach(row => {
        const value = row[header]?.toString() || '';
        maxLength = Math.max(maxLength, value.length);
      });
      widths[idx] = Math.min(maxLength, 50); // Максимум 50 символов
    });
    
    return widths.map(w => ({ wch: w + 2 }));
  }
}