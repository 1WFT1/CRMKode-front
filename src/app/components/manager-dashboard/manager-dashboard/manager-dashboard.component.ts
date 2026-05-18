import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { DealService } from '../../../services/deal.service';
import { TaskService } from '../../../services/task.service';
import { MeetingService } from '../../../services/meeting.service';
import { Deal } from '../../../models/deal.model';
import { FollowUpTask } from '../../../models/task.model';
import { Meeting } from '../../../models/meeting.model';
import { NotificationService } from '../../../services/notification.service';
import { ModalService } from '../../../services/modal.service';

@Component({
  selector: 'app-manager-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './manager-dashboard.component.html',
  styleUrls: ['./manager-dashboard.component.css']
})
export class ManagerDashboardComponent implements OnInit, OnDestroy {
  currentUser: any;
  currentDateTime: string = '';
  currentSection: 'dashboard' | 'calendar' | 'tasks' | 'deals' = 'dashboard';
  editingTaskId: number | null = null;
  editTaskDescription: string = '';
  editTaskDueDate: string = '';
  editTaskPriority: number = 1;
  
  // Данные из БД
  deals: Deal[] = [];
  allTasks: FollowUpTask[] = [];
  allMeetings: Meeting[] = [];
  
  // Вычисляемые свойства
  get pendingTasks(): FollowUpTask[] {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    return this.allTasks
      .filter(t => {
        const taskDate = new Date(t.dueDate);
        taskDate.setHours(0, 0, 0, 0);
        return t.status !== 'Completed' && taskDate >= today;
      })
      .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()); // Сортируем по сроку
  }

  get overdueTasks(): FollowUpTask[] {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    return this.allTasks.filter(t => {
      const taskDate = new Date(t.dueDate);
      taskDate.setHours(0, 0, 0, 0);
      return t.status !== 'Completed' && taskDate < today;
    }).map(task => {
      const dueDate = new Date(task.dueDate);
      dueDate.setHours(0, 0, 0, 0);
      const todayDate = new Date();
      todayDate.setHours(0, 0, 0, 0);
      const diffTime = todayDate.getTime() - dueDate.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      return { ...task, daysOverdue: diffDays > 0 ? diffDays : 0 };
    });
  }

  get pendingTasksCount(): number {
    return this.pendingTasks.length;
  }

  get hasOverdueTasks(): boolean {
    return this.overdueTasks.length > 0;
  }
  
  get totalAmount(): number {
    return this.deals.reduce((sum, d) => sum + (d.plannedAmount || 0), 0);
  }
  
  get recentDeals(): Deal[] {
    return this.deals.slice(0, 5);
  }
  
  get recentTasks(): FollowUpTask[] {
    return this.allTasks.filter(t => t.status !== 'Completed').slice(0, 5);
  }

  get completedTasks(): FollowUpTask[] {
    return this.allTasks
      .filter(t => t.status === 'Completed')
      .sort((a, b) => {
        const dateA = a.completedAt ? new Date(a.completedAt).getTime() : 0;
        const dateB = b.completedAt ? new Date(b.completedAt).getTime() : 0;
        return dateB - dateA;
      })
      .slice(0, 5);
  }
  
  get upcomingMeetings(): Meeting[] {
    const now = new Date();
    return this.allMeetings
      .filter(m => new Date(m.startTime) >= now)
      .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())
      .slice(0, 5);
  }
  
  // Для страницы сделок
  searchDealTerm: string = '';
  statusFilter: string = 'all';
  
  get filteredDeals(): Deal[] {
    return this.deals.filter(deal => {
      const matchSearch = this.searchDealTerm === '' || 
        deal.title.toLowerCase().includes(this.searchDealTerm.toLowerCase()) ||
        deal.clientName.toLowerCase().includes(this.searchDealTerm.toLowerCase());
      const matchStatus = this.statusFilter === 'all' || deal.statusName === this.statusFilter;
      return matchSearch && matchStatus;
    });
  }
  
  // Календарь
  weekDays: string[] = ['ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ', 'ВС'];
  monthDays: number[] = [];
  currentMonth: number = new Date().getMonth();
  currentYear: number = new Date().getFullYear();
  todayDate: number = new Date().getDate();
  
  // Данные для календаря
  calendarData: Map<number, { hasTasks: boolean; hasMeetings: boolean; taskCount: number; meetingCount: number }> = new Map();
  
  private intervalId: any;

  constructor(
    private authService: AuthService,
    private dealService: DealService,
    private taskService: TaskService,
    private meetingService: MeetingService,
    private router: Router,
    private route: ActivatedRoute,
    private notificationService: NotificationService,
    private modalService: ModalService
  ) {}

  ngOnInit() {
    this.currentUser = this.authService.getUser();

    this.route.queryParams.subscribe(params => {
      const section = params['section'];
      const validSections = ['dashboard', 'calendar', 'tasks', 'deals'];
      
      if (section && validSections.includes(section)) {
        this.currentSection = section;
      } else {
        this.currentSection = 'dashboard';
      }
      
      if (this.currentSection === 'calendar') {
        this.loadData();
      }
    });

    this.initCalendar();
    this.loadData();
    this.startDateTimeUpdate();
  }

  ngOnDestroy() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
  }

  initCalendar() {
    const daysInMonth = new Date(this.currentYear, this.currentMonth + 1, 0).getDate();
    for (let i = 1; i <= daysInMonth; i++) {
      this.monthDays.push(i);
    }
  }

  loadData() {
    this.dealService.getDeals().subscribe({
      next: (deals) => {
        if (this.currentUser?.role === 'Manager') {
          this.deals = deals.filter(d => d.managerId === this.currentUser.id);
        } else {
          this.deals = deals;
        }
        this.updateCalendarData();
      },
      error: (err) => console.error('Ошибка загрузки сделок:', err)
    });

    this.taskService.getMyTasks().subscribe({
      next: (tasks) => {
        this.allTasks = tasks;
        this.updateCalendarData();
      },
      error: (err) => console.error('Ошибка загрузки задач:', err)
    });

    this.meetingService.getMyMeetings().subscribe({
      next: (meetings) => {
        this.allMeetings = meetings;
        this.updateCalendarData();
      },
      error: (err) => console.error('Ошибка загрузки встреч:', err)
    });
  }

  updateCalendarData() {
    this.calendarData.clear();
    
    const currentMonth = this.currentMonth;
    const currentYear = this.currentYear;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Добавляем невыполненные и непросроченные задачи
    this.allTasks
      .filter(t => {
        const taskDate = new Date(t.dueDate);
        taskDate.setHours(0, 0, 0, 0);
        return t.status !== 'Completed' && taskDate >= today;
      })
      .forEach(task => {
        if (task.dueDate) {
          const taskDate = new Date(task.dueDate);
          if (taskDate.getMonth() === currentMonth && taskDate.getFullYear() === currentYear) {
            const day = taskDate.getDate();
            
            if (!this.calendarData.has(day)) {
              this.calendarData.set(day, { hasTasks: false, hasMeetings: false, taskCount: 0, meetingCount: 0 });
            }
            
            const data = this.calendarData.get(day)!;
            data.hasTasks = true;
            data.taskCount++;
          }
        }
      });
    
    // Добавляем встречи
    this.allMeetings.forEach(meeting => {
      if (meeting.startTime) {
        const meetingDate = new Date(meeting.startTime);
        if (meetingDate.getMonth() === currentMonth && meetingDate.getFullYear() === currentYear) {
          const day = meetingDate.getDate();
          
          if (!this.calendarData.has(day)) {
            this.calendarData.set(day, { hasTasks: false, hasMeetings: false, taskCount: 0, meetingCount: 0 });
          }
          
          const data = this.calendarData.get(day)!;
          data.hasMeetings = true;
          data.meetingCount++;
        }
      }
    });
  }

  getDayClass(day: number): string {
    let classes = 'cal-day';
    
    if (this.isToday(day)) {
      classes += ' today';
    }
    
    const data = this.calendarData.get(day);
    if (data) {
      if (data.hasTasks && data.hasMeetings) {
        classes += ' has-both';
      } else if (data.hasTasks) {
        classes += ' has-tasks';
      } else if (data.hasMeetings) {
        classes += ' has-meetings';
      }
    }
    
    return classes;
  }

  getDayTooltip(day: number): string {
    const data = this.calendarData.get(day);
    if (!data) return '';
    
    const parts: string[] = [];
    if (data.hasTasks) parts.push(`📋 Задач: ${data.taskCount}`);
    if (data.hasMeetings) parts.push(`🤝 Встреч: ${data.meetingCount}`);
    
    return parts.join(' | ');
  }

  formatMeetingDate(date: Date): string {
    const d = new Date(date);
    return `${d.toLocaleDateString('ru-RU')} в ${d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}`;
  }

  getMeetingTypeIcon(type: string): string {
    switch(type) {
      case 'Offline': return '🏢';
      case 'Online': return '💻';
      case 'Call': return '📞';
      default: return '📅';
    }
  }

  startDateTimeUpdate() {
    this.updateDateTime();
    this.intervalId = setInterval(() => this.updateDateTime(), 1000);
  }

  updateDateTime() {
    const now = new Date();
    const options: Intl.DateTimeFormatOptions = { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric',
      hour: '2-digit', 
      minute: '2-digit', 
      second: '2-digit' 
    };
    this.currentDateTime = now.toLocaleDateString('ru-RU', options);
  }

  setSection(section: 'dashboard' | 'calendar' | 'tasks' | 'deals') {
    this.currentSection = section;
    this.router.navigate(['/dashboard'], { 
      queryParams: { section: section },
      replaceUrl: true 
    });
    if (section === 'calendar') {
      this.loadData();
    }
  }

  getInitials(): string {
    if (!this.currentUser) return 'U';
    return this.currentUser.fullName?.charAt(0) || 'U';
  }

  getStatusClass(statusName: string): string {
    const statusMap: { [key: string]: string } = {
      'Новый лид': 'status-new',
      'В работе': 'status-work',
      'КП отправлено': 'status-work',
      'Переговоры': 'status-work',
      'Счёт выставлен': 'status-work',
      'Сделка закрыта (успех)': 'status-success',
      'Сделка закрыта (проигрыш)': 'status-lost'
    };
    return statusMap[statusName] || 'status-default';
  }

  getPriorityClass(priority: string): string {
    switch(priority) {
      case 'Critical': return 'priority-critical';
      case 'High': return 'priority-high';
      case 'Medium': return 'priority-medium';
      default: return 'priority-low';
    }
  }

  formatAmount(amount: number | null): string {
    if (!amount) return '0 ₽';
    return new Intl.NumberFormat('ru-RU').format(amount) + ' ₽';
  }

  createDeal() {
    this.router.navigate(['/deals/new']);
  }

  createTask() {
    if (this.deals.length > 0) {
      this.router.navigate(['/tasks/new', this.deals[0].id], { 
        queryParams: { returnTo: this.currentSection }
      });
    } else {
      this.notificationService.warning('Сначала создайте сделку');
    }
  }

  createMeeting() {
    if (this.deals.length > 0) {
      this.router.navigate(['/meetings/new', this.deals[0].id], { 
        queryParams: { returnTo: this.currentSection === 'calendar' ? 'calendar' : this.currentSection }
      });
    } else {
      this.notificationService.warning('Сначала создайте сделку');
    }
  }

  openDeal(dealId: number) {
    this.router.navigate(['/deals', dealId]);
  }

  completeTask(taskId: number) {
    console.log('Выполнение задачи, ID:', taskId);
    
    // Находим задачу, чтобы проверить её свойства
    const task = this.allTasks.find(t => t.id === taskId);
    console.log('Задача:', { 
      id: task?.id, 
      isRecurring: task?.isRecurring, 
      interval: task?.recurringIntervalDays 
    });
    
    this.taskService.completeTask(taskId, {}).subscribe({
      next: (response) => {
        console.log('Ответ сервера:', response);
        console.log('Задача выполнена, ID:', taskId);
        this.loadData();
      },
      error: (err) => {
        console.error('Ошибка при выполнении задачи:', err);
        this.notificationService.error('Не удалось выполнить задачу');
      }
    });
  }

  getPriorityValue(priority: string): number {
    const map: { [key: string]: number } = {
      'Low': 0,
      'Medium': 1,
      'High': 2,
      'Critical': 3
    };
    return map[priority] ?? 1;
  }

  logout(): void {
    localStorage.clear();
    sessionStorage.clear();
    window.location.href = '/login';
  }

  isToday(day: number): boolean {
    const now = new Date();
    return day === now.getDate() && 
           this.currentMonth === now.getMonth() && 
           this.currentYear === now.getFullYear();
  }

  getPriorityName(priority: string): string {
    const priorityMap: { [key: string]: string } = {
      'Critical': 'Критический',
      'High': 'Высокий',
      'Medium': 'Средний',
      'Low': 'Низкий'
    };
    return priorityMap[priority] || priority;
  }

  editMeeting(meetingId: number) {
    this.router.navigate(['/meetings/edit', meetingId], { 
      queryParams: { returnTo: 'calendar' }
    });
  }

  async deleteMeeting(meetingId: number) {
    const confirmed = await this.modalService.confirm({
      title: 'Удаление встречи',
      message: 'Вы уверены, что хотите отменить эту встречу?',
      confirmText: 'Удалить',
      cancelText: 'Отмена',
      type: 'danger'
    });
    
    if (confirmed) {
      this.meetingService.deleteMeeting(meetingId).subscribe({
        next: () => {
          this.loadData();
          this.notificationService.success('Встреча удалена');
        },
        error: (err) => console.error('Ошибка удаления:', err)
      });
    }
  }

  startEditTask(task: FollowUpTask) {
    this.editingTaskId = task.id;
    this.editTaskDescription = task.description;
    this.editTaskDueDate = new Date(task.dueDate).toISOString().split('T')[0];
    this.editTaskPriority = this.getPriorityValue(task.priority);
  }

  cancelEditTask() {
    this.editingTaskId = null;
    this.editTaskDescription = '';
    this.editTaskDueDate = '';
    this.editTaskPriority = 1;
  }

  saveEditTask(taskId: number) {
    if (!this.editTaskDescription.trim()) {
      this.notificationService.warning('Введите описание задачи');
      return;
    }

    const updateRequest = {
      description: this.editTaskDescription,
      dueDate: this.editTaskDueDate,
      priority: this.editTaskPriority,
      assignedToUserId: this.currentUser?.id
    };

    this.taskService.updateTask(taskId, updateRequest).subscribe({
      next: () => {
        this.cancelEditTask();
        this.loadData();
      },
      error: (err) => {
        console.error('Ошибка:', err);
        this.notificationService.error('Не удалось обновить задачу');
      }
    });
  }
}