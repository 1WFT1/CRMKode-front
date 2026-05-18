import { Component, OnInit, OnDestroy, HostListener  } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute  } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { DealService } from '../../../services/deal.service';
import { ClientService } from '../../../services/head/client.service';
import { SettingsService } from '../../../services/head/settings.service';
import { AnalyticsService } from '../../../services/head/analytics.service';
import { ExcelExportService } from '../../../services/excel-export.service';
import { ModalService } from '../../../services/modal.service';
import { NotificationService } from '../../../services/notification.service';
import { ClientFormComponent } from '../../../components/head-dashboard/client-form/client-form.component';
import { StatusModalComponent } from '../../status-modal/status-modal.component';
import { Deal } from '../../../models/deal.model';
import { Client } from '../../../models/head/client.model';
import { DEFAULT_FORECAST_SETTINGS, DEFAULT_STALLED_SETTINGS, DEFAULT_STATUS } from '../../../components/head-dashboard/constants/settings.constants';
import { STATUS_COLORS } from '../../../components/head-dashboard/constants/status.constants';

@Component({
  selector: 'app-head-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, ClientFormComponent, StatusModalComponent],
  templateUrl: './head-dashboard.component.html',
  styleUrls: ['./head-dashboard.component.css']
})
export class HeadDashboardComponent implements OnInit, OnDestroy {
  
  currentUser: any;
  currentDateTime: string = '';
  currentSection: string = 'analytics';
  allDeals: Deal[] = [];
  searchTerm: string = '';
  private intervalId: any;

  // Клиенты
  clients: Client[] = [];
  filteredClients: Client[] = [];
  loadingClients: boolean = false;
  clientSearchTerm: string = '';
  clientTypeFilter: string = 'all';
  showClientModal: boolean = false;
  isEditMode: boolean = false;
  editingClientId: number | null = null;
  clientFormData: any = { type: 0, fullName: '', inn: '', kpp: '', legalAddress: '', actualAddress: '', phone: '', email: '', comment: '' };

  // Настройки
  settingsTab: string = 'statuses';
  savingSettings: boolean = false;
  statuses: any[] = [];
  loadingStatuses: boolean = false;
  showStatusModal: boolean = false;
  isEditStatusMode: boolean = false;
  editingStatusId: number | null = null;
  statusForm = { ...DEFAULT_STATUS };
  forecastSettings = { ...DEFAULT_FORECAST_SETTINGS };
  stalledSettings = { ...DEFAULT_STALLED_SETTINGS };

  constructor(
    private auth: AuthService,
    private dealService: DealService,
    private clientService: ClientService,
    private settings: SettingsService,
    public analytics: AnalyticsService,
    private modal: ModalService,
    private notify: NotificationService,
    private excelExport: ExcelExportService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    this.currentUser = this.auth.getUser();
    this.loadDeals();
    this.startDateTimeUpdate();
    // Читаем секцию из URL
    this.route.queryParams.subscribe(params => {
      const section = params['section'];
      if (section) {
        this.currentSection = section;
        // Загружаем данные в зависимости от секции
        if (section === 'clients') {
          this.loadClients();
        }
        if (section === 'settings') {
          this.loadStatuses();
          this.loadForecastSettings();
          this.loadStalledSettings();
        }
      }
    });
  }

  ngOnDestroy() { if (this.intervalId) clearInterval(this.intervalId); }

  truncateText(text: string, maxLength: number): string {
    if (!text) return '';
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
  }

  // ========== ЗАГРУЗКА ==========
  loadDeals() {
    this.dealService.getDeals().subscribe({
      next: (d) => this.allDeals = d,
      error: () => this.notify.error('Не удалось загрузить сделки')
    });
  }

  loadClients() {
    this.loadingClients = true;
    this.clientService.getClients().subscribe({
      next: (c) => { this.clients = c; this.filterClients(); this.loadingClients = false; },
      error: () => { this.notify.error('Не удалось загрузить клиентов'); this.loadingClients = false; }
    });
  }

  loadStatuses() {
    this.loadingStatuses = true;
    this.settings.getStatuses().subscribe({
      next: (s) => { this.statuses = s.sort((a, b) => a.orderNumber - b.orderNumber); this.loadingStatuses = false; },
      error: () => { this.notify.error('Не удалось загрузить статусы'); this.loadingStatuses = false; }
    });
  }

  loadForecastSettings() { this.settings.getForecastSettings().subscribe({ next: (s) => this.forecastSettings = s }); }
  loadStalledSettings() { this.settings.getStalledSettings().subscribe({ next: (s) => this.stalledSettings = s }); }

  startDateTimeUpdate() {
    this.updateDateTime();
    this.intervalId = setInterval(() => this.updateDateTime(), 1000);
  }

  updateDateTime() {
    this.currentDateTime = new Date().toLocaleDateString('ru-RU', { 
      year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' 
    });
  }

  // Экспорт KPI менеджеров
  exportKpiToExcel() {
    const data = this.managersPerformance.map(m => ({
      name: m.name,
      wonSum: m.wonSum, 
      conv: m.conv,
      dealsCount: m.dealsCount,
      wonDeals: m.wonDeals
    }));
    this.excelExport.exportKpiManagers(data);
    this.notify.success('KPI менеджеров экспортирован');
  }

  // Экспорт всех сделок
  exportAllDealsToExcel() {
    this.excelExport.exportDeals(this.allDeals);
    this.notify.success('Сделки экспортированы');
  }

  // Экспорт клиентов
  exportClientsToExcel() {
    this.excelExport.exportClients(this.clients);
    this.notify.success('Клиенты экспортированы');
  }

  // Экспорт статусов
  exportStatusesToExcel() {
    this.excelExport.exportStatuses(this.statuses);
    this.notify.success('Статусы экспортированы');
  }

  // Экспорт зависших сделок
  exportStalledToExcel() {
    this.excelExport.exportStalledDeals(this.stalledDeals);
    this.notify.success('Зависшие сделки экспортированы');
  }

  deleteDeal(event: Event, dealId: number, dealTitle: string) {
    event.stopPropagation();
    
    this.modal.confirm({
      title: 'Удаление сделки',
      message: `Удалить сделку "${dealTitle}"?`,
      confirmText: 'Удалить',
      cancelText: 'Отмена',
      type: 'danger'
    }).then((confirmed: boolean) => {
      if (confirmed) {
        this.dealService.deleteDeal(dealId).subscribe({
          next: () => {
            this.notify.success('Сделка удалена');
            this.loadDeals();
          },
          error: (err: any) => {
            this.notify.error(err.error?.message || 'Не удалось удалить сделку');
          }
        });
      }
    });
  }

  // ========== КЛИЕНТЫ ==========
  filterClients() {
    this.filteredClients = this.clients.filter(c => {
      const matchSearch = !this.clientSearchTerm || 
        c.fullName.toLowerCase().includes(this.clientSearchTerm.toLowerCase()) ||
        (c.email?.toLowerCase().includes(this.clientSearchTerm.toLowerCase())) ||
        (c.phone?.includes(this.clientSearchTerm));
      const matchType = this.clientTypeFilter === 'all' || 
        (this.clientTypeFilter === 'legal' && c.type === 'LegalEntity') ||
        (this.clientTypeFilter === 'physical' && c.type === 'PhysicalEntity');
      return matchSearch && matchType;
    });
  }

  openClientModal() { this.isEditMode = false; this.resetClientForm(); this.showClientModal = true; }
  
  editClient(c: Client) {
    this.isEditMode = true;
    this.editingClientId = c.id;
    this.clientFormData = {
      type: c.type === 'LegalEntity' ? 0 : 1,
      fullName: c.fullName || '', inn: c.inn || '', kpp: c.kpp || '',
      legalAddress: c.legalAddress || '', actualAddress: c.actualAddress || '',
      phone: c.phone || '', email: c.email || '', comment: c.comment || ''
    };
    this.showClientModal = true;
  }

  isDropdownOpen: boolean = false;
  selectedTypeLabel: string = 'Все типы';

  toggleDropdown(event: Event) {
    event.stopPropagation(); 
    this.isDropdownOpen = !this.isDropdownOpen;
  }

  selectType(type: string) {
    this.clientTypeFilter = type;
    this.filterClients();
    this.isDropdownOpen = true;
    
    switch(type) {
      case 'all': this.selectedTypeLabel = 'Все типы'; break;
      case 'legal': this.selectedTypeLabel = 'Юридические лица'; break;
      case 'physical': this.selectedTypeLabel = 'Физические лица'; break;
    }
  }

  // Закрыть при клике вне
  @HostListener('document:click', ['$event'])
  onDocumentClick() {
    this.isDropdownOpen = false;
  }

  resetClientForm() { this.clientFormData = { type: 0, fullName: '', inn: '', kpp: '', legalAddress: '', actualAddress: '', phone: '', email: '', comment: '' }; this.editingClientId = null; }
  closeClientModal() { this.showClientModal = false; }
  onClientSaved() { this.loadClients(); this.closeClientModal(); }

  viewClientDeals(clientId: number) {
    this.currentSection = 'all-deals';
    // TODO: добавить фильтр по клиенту
  }

  deleteClient(id: number, name: string) {
    this.modal.confirm({ title: 'Удаление клиента', message: `Удалить "${name}"?`, confirmText: 'Удалить', type: 'danger' })
      .then(confirmed => confirmed && this.clientService.deleteClient(id).subscribe({
        next: () => { this.loadClients(); this.notify.success('Клиент удалён'); },
        error: () => this.notify.error('Не удалось удалить клиента')
      }));
  }

  // ========== СТАТУСЫ ==========
  openCreateStatusModal() {
    this.isEditStatusMode = false;
    this.statusForm = { ...DEFAULT_STATUS, orderNumber: this.statuses.length + 1 };
    this.showStatusModal = true;
  }

  editStatus(s: any) {
    this.isEditStatusMode = true;
    this.editingStatusId = s.id;
    this.statusForm = { name: s.name, orderNumber: s.orderNumber, colorHex: s.colorHex, maxDays: s.maxDays, isTerminal: s.isTerminal };
    this.showStatusModal = true;
  }

  closeStatusModal() { this.showStatusModal = false; }

  saveStatus() {
    if (!this.statusForm.name.trim()) return this.notify.warning('Введите название статуса');
    this.savingSettings = true;
    const req = this.isEditStatusMode ? this.settings.updateStatus(this.editingStatusId!, this.statusForm) : this.settings.createStatus(this.statusForm);
    req.subscribe({
      next: () => { this.savingSettings = false; this.closeStatusModal(); this.loadStatuses(); this.notify.success(this.isEditStatusMode ? 'Статус обновлён' : 'Статус создан'); },
      error: (e) => { this.savingSettings = false; this.notify.error(e.error?.message || 'Ошибка'); }
    });
  }

  deleteStatus(id: number, name: string) {
    this.modal.confirm({ title: 'Удаление статуса', message: `Удалить статус "${name}"?`, confirmText: 'Удалить', type: 'danger' })
      .then(confirmed => confirmed && this.settings.deleteStatus(id).subscribe({
        next: () => { this.loadStatuses(); this.notify.success('Статус удалён'); },
        error: () => this.notify.error('Не удалось удалить статус')
      }));
  }

  // ========== НАСТРОЙКИ ==========
  saveForecastSettings() {
    this.savingSettings = true;
    this.settings.updateForecastSettings(this.forecastSettings).subscribe({
      next: () => { this.savingSettings = false; this.notify.success('Настройки прогноза сохранены'); },
      error: () => { this.savingSettings = false; this.notify.error('Ошибка сохранения'); }
    });
  }

  saveStalledSettings() {
    this.savingSettings = true;
    this.settings.updateStalledSettings(this.stalledSettings).subscribe({
      next: () => { this.savingSettings = false; this.notify.success('Настройки зависших сделок сохранены'); },
      error: () => { this.savingSettings = false; this.notify.error('Ошибка сохранения'); }
    });
  }

  // ========== НАВИГАЦИЯ ==========
  setSection(section: string) {
    this.currentSection = section;
    if (section === 'analytics') {
    }
    if (section === 'clients') {
      this.loadClients();
    }
    if (section === 'all-deals') {
      // Убедитесь, что сделки загружены
      if (this.allDeals.length === 0) {
        this.loadDeals();
      }
    }
    if (section === 'settings') {
      this.loadStatuses();
      this.loadForecastSettings();
      this.loadStalledSettings();
    }
  }
  openDeal(dealId: number) {
    this.router.navigate(['/deals', dealId], { 
      queryParams: { returnTo: 'head-dashboard', section: 'all-deals' }
    });
  }
  
  getInitials() { return this.currentUser?.fullName?.charAt(0) || 'U'; }
  formatAmount(a: number | null) { return a ? new Intl.NumberFormat('ru-RU').format(a) + ' ₽' : '0 ₽'; }
  getTypeLabel(t: string) { return t === 'LegalEntity' ? 'Юр. лицо' : t === 'PhysicalEntity' ? 'Физ. лицо' : 'Неизвестно'; }
  getStatusClass(n: string) { return STATUS_COLORS[n] || 'status-default'; }
  
  exportToExcel() { this.notify.info('Экспорт в Excel будет реализован в следующей версии'); }

  logout() { localStorage.clear(); sessionStorage.clear(); window.location.href = '/login'; }

  // ========== ВЫЧИСЛЯЕМЫЕ СВОЙСТВА ==========
  get totalRevenueFormatted() { return this.analytics.getStats(this.allDeals).totalRevenueFormatted; }
  get conversionRate() { return this.analytics.getStats(this.allDeals).conversionRate; }
  get averageCheckFormatted() { return this.analytics.getStats(this.allDeals).averageCheckFormatted; }
  get newLeadsCount() { return this.analytics.getStats(this.allDeals).newLeadsCount; }
  get funnelData() { return this.analytics.getFunnelData(this.allDeals); }
  get managersPerformance() { return this.analytics.getManagersPerformance(this.allDeals); }
  get forecastData() { return this.analytics.getForecastData(this.allDeals, this.forecastSettings.kpCoefficient, this.forecastSettings.negotiationCoefficient); }
  get stalledDeals() { return this.analytics.getStalledDeals(this.allDeals, { 'Новый лид': this.stalledSettings.newLeadMaxDays, 'В работе': this.stalledSettings.inWorkMaxDays, 'КП отправлено': this.stalledSettings.kpSentMaxDays, 'Переговоры': this.stalledSettings.negotiationsMaxDays, 'Счёт выставлен': this.stalledSettings.invoiceSentMaxDays }); }
  get filteredDeals() { return this.analytics.filterDeals(this.allDeals, this.searchTerm); }
}