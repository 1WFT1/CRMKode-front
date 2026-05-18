import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AdminService } from '../../services/admin/admin.service';
import { AuthService } from '../../services/auth.service';
import { NotificationService } from '../../services/notification.service';
import { ModalService } from '../../services/modal.service';
import { User } from '../../models/admin/user.models';
import { AuditLog } from '../../models/admin/auditlog.models';
import { EmailSettings } from '../../models/admin/emailsettings.moidel';
import { EmailMessage } from '../../models/admin/emailmessage.model';
import { ExcelExportService } from '../../services/excel-export.service';
import { StatusModalComponent } from '../../components/status-modal/status-modal.component';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, StatusModalComponent],
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.css']
})
export class AdminDashboardComponent implements OnInit, OnDestroy {
  Math = Math;
  currentUser: any;
  currentDateTime: string = '';
  currentSection: string = 'users';
  
  // ========== ПОЛЬЗОВАТЕЛИ ==========
  users: User[] = [];
  loadingUsers: boolean = false;
  showUserModal: boolean = false;
  isEditUserMode: boolean = false;
  editingUserId: number | null = null;
  userForm: any = {
    lastName: '',
    firstName: '',
    middleName: '',
    email: '',
    password: '',
    role: 0
  };
  savingUser: boolean = false;

  // ========== ЖУРНАЛ АУДИТА ==========
  auditLogs: AuditLog[] = [];
  loadingAudit: boolean = false;
  auditFilters = {
    dateFrom: '',
    dateTo: '',
    userId: '',
    actionType: '',
    page: 1,
    pageSize: 50
  };
  totalAuditCount: number = 0;
  actionTypes: { value: number; name: string }[] = [];

  // ========== ПОЧТОВЫЙ ПАРСЕР ==========
  emailSettings: EmailSettings = {
    imapServer: '',
    imapPort: 993,
    smtpServer: '',
    smtpPort: 587,
    email: '',
    password: '',
    checkIntervalMinutes: 5,
    leadDistributionRule: 0
  };
  unprocessedEmails: EmailMessage[] = [];
  loadingEmails: boolean = false;
  testingConnection: boolean = false;
  savingSettings: boolean = false;

  // ========== СТАТУСЫ ==========
  statuses: any[] = [];
  loadingStatuses: boolean = false;
  showStatusModal: boolean = false;
  isEditStatusMode: boolean = false;
  editingStatusId: number | null = null;
  statusForm: any = {
    name: '',
    orderNumber: 1,
    colorHex: '#808080',
    maxDays: null,
    isTerminal: false
  };

  private intervalId: any;

  constructor(
    private adminService: AdminService,
    private authService: AuthService,
    private notificationService: NotificationService,
    private modalService: ModalService,
    private excelExport: ExcelExportService,
    private router: Router
  ) {}

  ngOnInit() {
    this.currentUser = this.authService.getUser();
    this.startDateTimeUpdate();
    this.loadUsers();
    this.loadAuditLogs();
    this.loadEmailSettings();
    this.loadUnprocessedEmails();
    this.loadStatuses();
    this.loadActionTypes();
  }

  ngOnDestroy() {
    if (this.intervalId) clearInterval(this.intervalId);
  }

  startDateTimeUpdate() {
    this.updateDateTime();
    this.intervalId = setInterval(() => this.updateDateTime(), 1000);
  }

  updateDateTime() {
    const now = new Date();
    this.currentDateTime = now.toLocaleDateString('ru-RU', {
      year: 'numeric', month: 'long', day: 'numeric',
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    });
  }

  setSection(section: string) {
    this.currentSection = section;
    if (section === 'users') this.loadUsers();
    if (section === 'audit') this.loadAuditLogs();
    if (section === 'mail-parser') {
      // Принудительно загружаем настройки при каждом открытии
      this.loadEmailSettings();
      this.loadUnprocessedEmails();
    }
    if (section === 'statuses') this.loadStatuses();
  }

  getInitials(): string {
    return this.currentUser?.fullName?.charAt(0) || 'A';
  }

  logout() {
    localStorage.clear();
    sessionStorage.clear();
    window.location.href = '/login';
  }

  loadActionTypes() {
    this.adminService.getDistinctActionTypes().subscribe({
      next: (types) => {
        console.log('Загруженные типы:', types); // ← Посмотрите в консоль
        this.actionTypes = types;
      },
      error: (err) => {
        console.error('Ошибка:', err);
        // Fallback если сервер не отвечает
        this.actionTypes = [
          { value: 5, name: 'ChangeDealStatus' }
        ];
      }
    });
  }

  // ========== ПОЛЬЗОВАТЕЛИ ==========
  loadUsers() {
    this.loadingUsers = true;
    this.adminService.getUsers().subscribe({
      next: (users) => {
        this.users = users;
        this.loadingUsers = false;
      },
      error: () => {
        this.notificationService.error('Не удалось загрузить пользователей');
        this.loadingUsers = false;
      }
    });
  }

  openUserModal() {
    this.isEditUserMode = false;
    this.editingUserId = null;
    this.userForm = { 
      lastName: '', 
      firstName: '', 
      middleName: '', 
      email: '', 
      password: '', 
      role: 0,
      isActive: true  // По умолчанию активен
    };
    this.showUserModal = true;
  }

  editUser(user: User) {
    this.isEditUserMode = true;
    this.editingUserId = user.id;
    this.userForm = {
      lastName: user.lastName,
      firstName: user.firstName,
      middleName: user.middleName || '',
      email: user.email,
      password: '',
      role: user.role === 'Admin' ? 2 : user.role === 'HeadOfSales' ? 1 : 0,
      isActive: user.isActive  // Добавьте эту строку
    };
    this.showUserModal = true;
  }

  closeUserModal() {
    this.showUserModal = false;
  }

  saveUser() {
    console.log('Сохранение пользователя:', this.userForm);
    
    // Проверка обязательных полей
    if (!this.userForm.lastName?.trim()) {
      this.notificationService.warning('Введите фамилию');
      return;
    }
    
    if (!this.userForm.firstName?.trim()) {
      this.notificationService.warning('Введите имя');
      return;
    }
    
    if (!this.userForm.email?.trim()) {
      this.notificationService.warning('Введите email');
      return;
    }
    

    this.savingUser = true;

    if (this.isEditUserMode && this.editingUserId) {
      // Обновление пользователя (пароль не отправляем)
      const updateData = {
        lastName: this.userForm.lastName,
        firstName: this.userForm.firstName,
        middleName: this.userForm.middleName || '',
        role: this.userForm.role,
        isActive: this.userForm.isActive !== undefined ? this.userForm.isActive : true
      };
      
      this.adminService.updateUser(this.editingUserId, updateData).subscribe({
        next: () => {
          this.notificationService.success('Пользователь обновлён');
          this.closeUserModal();
          this.loadUsers();
          this.savingUser = false;
        },
        error: (err) => {
          console.error('Ошибка:', err);
          this.notificationService.error(err.error?.message || 'Ошибка при обновлении');
          this.savingUser = false;
        }
      });
    } else {
      // Создание нового пользователя
      const createData = {
        lastName: this.userForm.lastName,
        firstName: this.userForm.firstName,
        middleName: this.userForm.middleName || '',
        email: this.userForm.email,
        password: this.userForm.password,
        role: this.userForm.role
      };
      
      this.adminService.createUser(createData).subscribe({
        next: (response) => {
          this.notificationService.success('Пользователь создан');
          if (response.temporaryPassword) {
            this.notificationService.info(`Временный пароль: ${response.temporaryPassword}`);
          }
          this.closeUserModal();
          this.loadUsers();
          this.savingUser = false;
        },
        error: (err) => {
          console.error('Ошибка:', err);
          this.notificationService.error(err.error?.message || 'Ошибка при создании');
          this.savingUser = false;
        }
      });
    }
  }

  resetPassword(userId: number, userName: string) {    
    this.modalService.confirm({
      title: 'Сброс пароля',
      message: `Сбросить пароль для пользователя "${userName}"?`,
      confirmText: 'Сбросить',
      type: 'warning'
    }).then((confirmed) => {
      if (confirmed) {
        this.adminService.resetPassword(userId).subscribe({
          next: (response) => {
            this.notificationService.success(response.message || 'Пароль сброшен');
          },
          error: (err) => {
            this.notificationService.error(err.error?.message || 'Ошибка при сбросе пароля');
          }
        });
      }
    });
  }

  // ========== ЖУРНАЛ АУДИТА ==========
  loadAuditLogs() {
    this.loadingAudit = true;
    
    this.adminService.getAuditLogs(
      this.auditFilters.page,
      this.auditFilters.pageSize,
      this.auditFilters.dateFrom,
      this.auditFilters.dateTo,
      this.auditFilters.userId,
      this.auditFilters.actionType
    ).subscribe({
      next: (logs) => {
        this.auditLogs = logs;
        console.log('Загружены логи:', logs[0]);
        this.loadingAudit = false;
      },
      error: (err) => {
        console.error('Ошибка:', err);
        this.loadingAudit = false;
      }
    });
  }
  isDateValid(): boolean {
    if (this.auditFilters.dateFrom && this.auditFilters.dateTo) {
      const from = new Date(this.auditFilters.dateFrom);
      const to = new Date(this.auditFilters.dateTo);
      if (to < from) {
        this.notificationService.warning('Дата "до" не может быть меньше даты "от"');
        return false;
      }
    }
    return true;
  }

  applyAuditFilters() {
    if (!this.isDateValid()) {
      return;
    }
    this.auditFilters.page = 1;
    this.loadAuditLogs();
  }

  getActionTypeValue(typeName: string): number {
    const actionTypeMap: Record<string, number> = {
      'Login': 0,
      'Logout': 1,
      'CreateDeal': 2,
      'EditDeal': 3,
      'DeleteDeal': 4,
      'ChangeDealStatus': 5,
      'CreateMeeting': 6,
      'CreateTask': 7,
      'CompleteTask': 8,
      'GenerateDocument': 9,
      'SendEmail': 10,
      'ExportReport': 11,
      'ChangeSettings': 12,
      'CreateUser': 13,
      'EditUser': 14,
      'BlockUser': 15
    };
    return actionTypeMap[typeName] ?? -1;
  }

  resetAuditFilters() {
    this.auditFilters = { dateFrom: '', dateTo: '', userId: '', actionType: '', page: 1, pageSize: 50 };
    this.loadAuditLogs();
  }

  exportAuditLogs() {
    if (!this.auditLogs || this.auditLogs.length === 0) {
      this.notificationService.warning('Нет данных для экспорта');
      return;
    }
    
    const data = this.auditLogs.map(log => ({
      'Дата и время': new Date(log.createdAt).toLocaleString('ru-RU'),
      'Пользователь': log.userName,
      'Email': log.userEmail,
      'Действие': this.getActionTypeLabel(log.actionType),
      'Описание': log.description,
      'IP-адрес': log.ipAddress,
      'Статус': log.isSuccess ? 'Успех' : 'Ошибка',
      'ID объекта': log.objectId || '—'
    }));
    
    this.excelExport.exportToExcel(data, `audit_log_${new Date().toISOString().slice(0, 19)}`, 'AuditLog');
    this.notificationService.success('Экспорт выполнен');
  }
  previousPage() {
    if (this.auditFilters.page > 1) {
      this.auditFilters.page--;
      this.loadAuditLogs();
    }
  }

  nextPage() {
    this.auditFilters.page++;
    this.loadAuditLogs();
  }

  getActionTypeLabel(actionType: string | number): string {
  const labels: Record<number, string> = {
      0: 'Вход в систему',
      1: 'Выход из системы',
      2: 'Создание сделки',
      3: 'Редактирование сделки',
      4: 'Удаление сделки',
      5: 'Изменение статуса',
      6: 'Создание встречи',
      7: 'Создание задачи',
      8: 'Выполнение задачи',
      9: 'Генерация документа',
      10: 'Отправка письма',
      11: 'Экспорт отчёта',
      12: 'Изменение настроек',
      13: 'Создание пользователя',
      14: 'Редактирование пользователя',
      15: 'Блокировка пользователя'
    };
    
    const stringToNumber: Record<string, number> = {
      'Login': 0,
      'Logout': 1,
      'CreateDeal': 2,
      'EditDeal': 3,
      'DeleteDeal': 4,
      'ChangeDealStatus': 5,
      'CreateMeeting': 6,
      'CreateTask': 7,
      'CompleteTask': 8,
      'GenerateDocument': 9,
      'SendEmail': 10,
      'ExportReport': 11,
      'ChangeSettings': 12,
      'CreateUser': 13,
      'EditUser': 14,
      'BlockUser': 15
    };
    
    if (typeof actionType === 'string') {
      const num = stringToNumber[actionType];
      if (num !== undefined) {
        return labels[num];
      }
      return actionType;
    }
    
    return labels[actionType] || actionType.toString();
  }

  // ========== ПОЧТОВЫЙ ПАРСЕР ==========
  loadEmailSettings() {
    console.log('Загрузка настроек почты...');
    this.adminService.getEmailSettings().subscribe({
      next: (settings) => {
        console.log('Получены настройки:', settings);
        // Явно обновляем объект
        this.emailSettings = {
          imapServer: settings.imapServer,
          imapPort: settings.imapPort,
          smtpServer: settings.smtpServer,
          smtpPort: settings.smtpPort,
          email: settings.email,
          password: this.emailSettings.password || '',
          checkIntervalMinutes: settings.checkIntervalMinutes,
          leadDistributionRule: settings.leadDistributionRule
        };
        console.log('После обновления emailSettings.email:', this.emailSettings.email);
      },
      error: (err) => {
        console.error('Ошибка загрузки:', err);
        this.notificationService.error('Не удалось загрузить настройки почты');
      }
    });
  }

  saveEmailSettings() {
    this.savingSettings = true;
    this.adminService.updateEmailSettings(this.emailSettings).subscribe({
      next: () => {
        this.notificationService.success('Настройки почты сохранены');
        this.savingSettings = false;
      },
      error: () => {
        this.notificationService.error('Ошибка при сохраненloadEmailSettingsии');
        this.savingSettings = false;
      }
    });
  }

  testEmailConnection() {
    this.testingConnection = true;
    
    const testData = {
      imapServer: this.emailSettings.imapServer,
      imapPort: this.emailSettings.imapPort,
      email: this.emailSettings.email,
      password: this.emailSettings.password
    };
    
    this.adminService.testEmailConnection(testData).subscribe({
      next: (response: any) => {
        this.notificationService.success(response.message || 'Подключение успешно');
        this.testingConnection = false;
      },
      error: (error: any) => {
        this.notificationService.error(error.error?.message || 'Ошибка подключения');
        this.testingConnection = false;
      }
    });
  }

  loadUnprocessedEmails() {
    this.loadingEmails = true;
    this.adminService.getUnprocessedEmails().subscribe({
      next: (emails) => {
        this.unprocessedEmails = emails;
        this.loadingEmails = false;
      },
      error: () => {
        this.notificationService.error('Не удалось загрузить письма');
        this.loadingEmails = false;
      }
    });
  }

  processEmail(emailId: number) {
    this.adminService.processEmailManually(emailId).subscribe({
      next: () => {
        this.notificationService.success('Письмо обработано');
        this.loadUnprocessedEmails();
      },
      error: () => this.notificationService.error('Ошибка при обработке')
    });
  }

  deleteEmail(emailId: number) {
    this.modalService.confirm({
      title: 'Удаление письма',
      message: 'Удалить это письмо?',
      confirmText: 'Удалить',
      type: 'danger'
    }).then(confirmed => {
      if (confirmed) {
        this.adminService.deleteEmail(emailId).subscribe({
          next: () => {
            this.notificationService.success('Письмо удалено');
            this.loadUnprocessedEmails();
          },
          error: () => this.notificationService.error('Ошибка при удалении')
        });
      }
    });
  }

  // ========== СТАТУСЫ ==========
  loadStatuses() {
    this.loadingStatuses = true;
    this.adminService.getStatuses().subscribe({
      next: (statuses) => {
        this.statuses = statuses;
        this.loadingStatuses = false;
      },
      error: () => {
        this.notificationService.error('Не удалось загрузить статусы');
        this.loadingStatuses = false;
      }
    });
  }

  openCreateStatusModal() {
    this.isEditStatusMode = false;
    this.editingStatusId = null;
    this.statusForm = {
      name: '',
      orderNumber: this.statuses.length + 1,
      colorHex: '#808080',
      maxDays: null,
      isTerminal: false
    };
    this.showStatusModal = true;
  }

  editStatus(status: any) {
    this.isEditStatusMode = true;
    this.editingStatusId = status.id;
    this.statusForm = {
      name: status.name,
      orderNumber: status.orderNumber,
      colorHex: status.colorHex,
      maxDays: status.maxDays,
      isTerminal: status.isTerminal
    };
    this.showStatusModal = true;
  }

  closeStatusModal() {
    this.showStatusModal = false;
  }

  saveStatus() {
    if (!this.statusForm.name.trim()) {
      this.notificationService.warning('Введите название статуса');
      return;
    }

    if (this.isEditStatusMode && this.editingStatusId) {
      this.adminService.updateStatus(this.editingStatusId, this.statusForm).subscribe({
        next: () => {
          this.notificationService.success('Статус обновлён');
          this.closeStatusModal();
          this.loadStatuses();
        },
        error: () => this.notificationService.error('Ошибка при обновлении')
      });
    } else {
      this.adminService.createStatus(this.statusForm).subscribe({
        next: () => {
          this.notificationService.success('Статус создан');
          this.closeStatusModal();
          this.loadStatuses();
        },
        error: () => this.notificationService.error('Ошибка при создании')
      });
    }
  }

  deleteStatus(id: number, name: string) {
    this.modalService.confirm({
      title: 'Удаление статуса',
      message: `Удалить статус "${name}"?`,
      confirmText: 'Удалить',
      type: 'danger'
    }).then(confirmed => {
      if (confirmed) {
        this.adminService.deleteStatus(id).subscribe({
          next: () => {
            this.loadStatuses();
            this.notificationService.success('Статус удалён');
          },
          error: (err: any) => {
            this.notificationService.error(err.error?.message || 'Не удалось удалить статус');
          }
        });
      }
    });
  }
}