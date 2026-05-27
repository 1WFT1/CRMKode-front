import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';

import { DealService } from '../../../services/deal.service';
import { TaskService } from '../../../services/task.service';
import { MeetingService } from '../../../services/meeting.service';
import { DocumentService } from '../../../services/document.service';
import { UserService  } from '../../../services/user.service';
import { NotificationService } from '../../../services/notification.service';
import { StatusService } from '../../../services/status.service';
import { AuthService } from '../../../services/auth.service';
import { ModalService } from '../../../services/modal.service';

import { Deal, DealStatusHistory, ChangeStatusRequest, UpdateDealRequest } from '../../../models/deal.model';
import { FollowUpTask } from '../../../models/task.model';
import { Meeting } from '../../../models/meeting.model';
import { KpModalComponent } from '../kp-modal/kp-modal.component';

interface TimelineEvent {
  date: Date;
  type: 'status' | 'task' | 'meeting' | 'comment';
  data: any;
  icon: string;
  title: string;
}

@Component({
  selector: 'app-deal-detail',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './deal-detail.component.html',
  styleUrls: ['./deal-detail.component.css']
})
export class DealDetailComponent implements OnInit {
  // ========== ДАННЫЕ ==========
  deal: Deal | null = null;
  statusHistory: DealStatusHistory[] = [];
  tasks: FollowUpTask[] = [];
  meetings: Meeting[] = [];
  timelineEvents: TimelineEvent[] = [];
  availableStatuses: any[] = [];
  isEditingManager: boolean = false;
  selectedManagerId: number = 0;
  managersList: any[] = [];
  canEditManager: boolean = false;
    
  // ========== СОСТОЯНИЯ UI ==========
  loading = true;
  isEditingComment = false;
  isEditingActualAmount = false;
  showStatusDropdown = false;
  editCommentText = '';
  editActualAmountValue: number | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private dealService: DealService,
    private taskService: TaskService,
    private meetingService: MeetingService,
    private dialog: MatDialog,
    private userService: UserService,
    private notificationService: NotificationService,
    private statusService: StatusService,
    private authService: AuthService,
    private documentService: DocumentService
  ) {}

  // ========== ЖИЗНЕННЫЙ ЦИКЛ ==========
  ngOnInit() {
    const id = this.route.snapshot.params['id'];
    if (id) {
      this.loadDeal(+id);
    }
    this.loadStatuses();
    this.loadManagersList();
    
    // Проверяем права
    const userRole = this.authService.getRole();
    this.canEditManager = userRole === 'Admin' || userRole === 'HeadOfSales';
  }

  // ========== ЗАГРУЗКА ДАННЫХ ==========
  loadDeal(id: number) {
    this.loading = true;
    
    this.dealService.getDeal(id).subscribe({
      next: (deal) => {
        this.deal = deal;
        this.loadStatusHistory(id);
        this.loadTasks(id);
        this.loadMeetings(id);
        this.loading = false;
      },
      error: (err) => {
        console.error('Ошибка загрузки сделки:', err);
        this.loading = false;
      }
    });
  }

  loadStatusHistory(dealId: number) {
    this.dealService.getStatusHistory(dealId).subscribe({
      next: (history) => {
        this.statusHistory = history;
        this.updateTimeline();
      },
      error: (err) => console.error('Ошибка загрузки истории:', err)
    });
  }

  loadTasks(dealId: number) {
    this.taskService.getDealTasks(dealId).subscribe({
      next: (tasks) => {
        this.tasks = tasks;
        this.updateTimeline();
      },
      error: (err) => console.error('Ошибка загрузки задач:', err)
    });
  }

  loadMeetings(dealId: number) {
    this.meetingService.getDealMeetings(dealId).subscribe({
      next: (meetings) => {
        this.meetings = meetings;
        this.updateTimeline();
      },
      error: (err) => console.error('Ошибка загрузки встреч:', err)
    });
  }

  loadStatuses() {
    this.statusService.getStatuses().subscribe({
      next: (statuses) => {
        this.availableStatuses = statuses.map(s => ({
          id: s.id,
          name: s.name,
          orderNumber: s.orderNumber,
          colorHex: s.colorHex,
          maxDays: s.maxDays,
          isTerminal: s.isTerminal
        }));
        console.log('Загружены статусы из БД:', this.availableStatuses);
      },
      error: (err) => {
        console.error('Ошибка загрузки статусов:', err);
      }
    });
  }

  // ========== ВРЕМЕННАЯ ШКАЛА ==========
  updateTimeline() {
    const events: TimelineEvent[] = [];
    
    this.statusHistory.forEach(status => {
      events.push({
        date: new Date(status.changedAt),
        type: 'status',
        data: status,
        icon: 'fas fa-exchange-alt',
        title: 'Изменение статуса'
      });
    });
    
    this.tasks.forEach(task => {
      events.push({
        date: new Date(task.createdAt),
        type: 'task',
        data: task,
        icon: 'fas fa-tasks',
        title: 'Создана follow-up задача'
      });
    });
    
    this.meetings.forEach(meeting => {
      events.push({
        date: new Date(meeting.startTime),
        type: 'meeting',
        data: meeting,
        icon: 'fas fa-calendar-check',
        title: 'Встреча'
      });
    });
    
    this.timelineEvents = events.sort((a, b) => a.date.getTime() - b.date.getTime());
  }

  // ========== ВСПОМОГАТЕЛЬНЫЕ МЕТОДЫ ==========
  getStatusClass(statusName: string): string {
    const map: Record<string, string> = {
      'Новый лид': 'status-new',
      'В работе': 'status-work',
      'КП отправлено': 'status-work',
      'Переговоры': 'status-work',
      'Счёт выставлен': 'status-work',
      'Сделка закрыта (успех)': 'status-success',
      'Сделка закрыта (проигрыш)': 'status-lost'
    };
    return map[statusName] || 'status-default';
  }

  getPriorityClass(priority: string): string {
    const map: Record<string, string> = {
      'Critical': 'priority-critical',
      'High': 'priority-high',
      'Medium': 'priority-medium',
      'Low': 'priority-low'
    };
    return map[priority] || 'priority-medium';
  }

  getPriorityName(priority: string): string {
    const map: Record<string, string> = {
      'Critical': 'Критический',
      'High': 'Высокий',
      'Medium': 'Средний',
      'Low': 'Низкий'
    };
    return map[priority] || priority;
  }

  getStatusName(status: string): string {
    const map: Record<string, string> = {
      'Pending': 'В работе',
      'Completed': 'Сделано',
      'Overdue': 'Просрочено',
      'Canceled': 'Отменена'
    };
    return map[status] || status;
  }

  getStatusColor(statusName: string): string {
    const colors: Record<string, string> = {
      'Новый лид': '#FF6B6B',
      'В работе': '#4ECDC4',
      'КП отправлено': '#45B7D1',
      'Переговоры': '#96CEB4',
      'Счёт выставлен': '#FFEAA7',
      'Сделка закрыта (успех)': '#55EFC4',
      'Сделка закрыта (проигрыш)': '#FF7675'
    };
    return colors[statusName] || '#B2BEC3';
  }

  formatAmount(amount: number | null): string {
    if (!amount) return '—';
    return new Intl.NumberFormat('ru-RU').format(amount) + ' ₽';
  }

  // ========== РАБОТА С КОММЕНТАРИЯМИ ==========
  startEditComment() {
    this.editCommentText = this.deal?.comment || '';
    this.isEditingComment = true;
  }

  cancelEditComment() {
    this.isEditingComment = false;
    this.editCommentText = '';
  }

  saveComment() {
    if (!this.deal) return;

    const updateRequest: UpdateDealRequest = {
      title: this.deal.title,
      plannedAmount: this.deal.plannedAmount === null ? undefined : this.deal.plannedAmount,
      managerId: this.deal.managerId,
      comment: this.editCommentText.trim()
    };
    
    this.dealService.updateDeal(this.deal.id, updateRequest).subscribe({
      next: () => {
        if (this.deal) {
          const oldComment = this.deal.comment;
          this.deal.comment = this.editCommentText.trim();
          
          this.timelineEvents.push({
            date: new Date(),
            type: 'comment',
            data: {
              oldComment: oldComment || '(пусто)',
              newComment: this.editCommentText.trim() || '(удалён)',
              changedBy: this.deal?.managerName || 'Менеджер'
            },
            icon: this.editCommentText.trim() ? 'fas fa-comment' : 'fas fa-comment-slash',
            title: this.editCommentText.trim() ? 'Изменение комментария' : 'Удаление комментария'
          });
          this.timelineEvents.sort((a, b) => a.date.getTime() - b.date.getTime());
        }
        this.isEditingComment = false;
        this.editCommentText = '';
        this.notificationService.success('Комментарий сохранён');
      },
      error: (err) => {
        console.error(err);
         this.notificationService.error('Ошибка при сохранении комментария');
      }
    });
  }

  // ========== ИТОГОВАЯ СУММА ==========
  startEditActualAmount() {
    this.editActualAmountValue = this.deal?.actualAmount || null;
    this.isEditingActualAmount = true;
  }

  cancelEditActualAmount() {
    this.isEditingActualAmount = false;
    this.editActualAmountValue = null;
  }

  saveActualAmount() {
    if (!this.deal || this.editActualAmountValue === undefined) {
      this.cancelEditActualAmount();
      return;
    }

    const updateRequest: UpdateDealRequest = {
      title: this.deal.title,
      plannedAmount: this.deal.plannedAmount === null ? undefined : this.deal.plannedAmount,
      managerId: this.deal.managerId,
      comment: this.deal.comment || undefined,
      actualAmount: this.editActualAmountValue || 0
    };

    console.log('Отправка updateRequest:', updateRequest); 
    
    this.dealService.updateDeal(this.deal.id, updateRequest).subscribe({
      next: () => {
        if (this.deal) {
          this.deal.actualAmount = this.editActualAmountValue;
        }
        this.isEditingActualAmount = false;
        this.editActualAmountValue = null;
        this.notificationService.info('Итоговая сумма сохранена');
      },
      error: (err) => {
        console.error(err);
        this.notificationService.error('Ошибка при сохранении итоговой суммы');
      }
    });
  }

  // ========== СТАТУСЫ ==========
  toggleStatusDropdown(event: MouseEvent) {
    event.stopPropagation();
    this.showStatusDropdown = !this.showStatusDropdown;
    
    if (this.showStatusDropdown) {
      setTimeout(() => {
        document.addEventListener('click', this.closeDropdown.bind(this));
      }, 0);
    }
  }

  closeDropdown() {
    this.showStatusDropdown = false;
    document.removeEventListener('click', this.closeDropdown.bind(this));
  }

  selectStatus(status: any) {
    if (status.id === this.deal?.statusId) {
      this.closeDropdown();
      return;
    }
    
    const request: ChangeStatusRequest = {
      newStatusId: status.id,
      comment: undefined
    };
    
    // Пробуем изменить статус
    this.dealService.changeStatus(this.deal!.id, request).subscribe({
      next: () => {
        // Успех - обновляем данные
        this.loadDeal(this.deal!.id);
        this.closeDropdown();
        
        // Показываем успех
        this.notificationService.success(`Статус изменён на "${status.name}"`);
        
        // Дополнительные информационные сообщения ТОЛЬКО после успеха
        if (status.id === 6) {
          this.notificationService.info('Не забудьте указать итоговую сумму сделки');
        } else if (status.id === 7) {
          this.notificationService.info('Укажите причину проигрыша в комментарии');
        }
      },
      error: (err) => {
        console.error(err);
        // Только ошибка, без лишних сообщений
        this.notificationService.error(`${err.error?.message || 'Недопустимый переход статуса'}`);
        this.closeDropdown();
      }
    });
  }

  // ========== МЕНЕДЖЕР ==========
  loadManagersList() {
    console.log('Загрузка менеджеров...');
    this.userService.getManagers().subscribe({
      next: (users) => {
        this.managersList = users.map(u => ({
          id: u.id,
          name: u.name
        }));
        console.log('Загружены менеджеры:', this.managersList);
      },
      error: (err) => {
        console.error('Ошибка загрузки менеджеров:', err);
      }
    });
  }
  // Начать редактирование менеджера
  startEditManager() {
    this.selectedManagerId = this.deal?.managerId || 0;
    this.isEditingManager = true;
  }

  // Отменить редактирование
  cancelManagerEdit() {
    this.isEditingManager = false;
    this.selectedManagerId = 0;
  }

  // Сохранить изменения менеджера
  saveManagerChange() {
    if (!this.selectedManagerId || this.selectedManagerId === this.deal?.managerId) {
      this.isEditingManager = false;
      return;
    }

    // Передаём ТОЛЬКО managerId, остальные поля не трогаем
    const updateData = {
      managerId: this.selectedManagerId
    };

    this.dealService.updateDeal(this.deal!.id, updateData).subscribe({
      next: () => {
        this.notificationService.success('Ответственный менеджер изменён');
        this.isEditingManager = false;
        this.loadDeal(this.deal!.id);
      },
      error: (err) => {
        this.notificationService.error(err.error?.message || 'Ошибка при изменении');
      }
    });
  }

  // ========== ДЕЙСТВИЯ ==========
  generateKp() {
    const dialogRef = this.dialog.open(KpModalComponent, {
      data: { dealId: this.deal?.id },
      panelClass: 'kp-modal-panel'
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && this.deal) {
        const request = {
          dealId: this.deal.id,
          items: result.items,
          validUntil: result.validUntil ? new Date(result.validUntil) : undefined,
          comment: result.comment
        };
        
        this.documentService.generateKp(request).subscribe({
          next: (response) => {
            this.notificationService.success(`Коммерческое предложение сформировано!\nНомер: ${response.documentNumber}\nСумма: ${response.totalAmount} ₽`);
            this.loadDeal(this.deal!.id);
          },
          error: (err) => {
            console.error(err);
            this.notificationService.error('Ошибка при формировании КП');
          }
        });
      }
    });
  }

  

  scheduleMeeting() {
    if (this.deal) {
      this.router.navigate(['/meetings/new', this.deal.id], { 
        queryParams: { returnTo: 'deal', dealId: this.deal.id }
      });
    }
  }

  backToList() {
    // Проверяем роль пользователя
    const user = this.authService.getUser();
    
    if (user?.role === 'HeadOfSales') {
      this.router.navigate(['/head-dashboard'], { queryParams: { section: 'all-deals' } });
    } else if (user?.role === 'Admin') {
      this.router.navigate(['/admin-dashboard'], { queryParams: { section: 'all-deals' } });
    } else {
      this.router.navigate(['/dashboard'], { queryParams: { section: 'deals' } });
    }
  }
}