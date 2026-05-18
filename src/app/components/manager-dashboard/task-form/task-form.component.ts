import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { TaskService } from '../../../services/task.service';
import { DealService } from '../../../services/deal.service';
import { CreateTaskRequest } from '../../../models/task.model';
import { AuthService } from '../../../services/auth.service';
import { Deal } from '../../../models/deal.model';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './task-form.component.html',
  styleUrls: ['./task-form.component.css']
})
export class TaskFormComponent implements OnInit {
  dealId: number | null = null;
  dealIdFromUrl: number | null = null;
  returnTo: string = 'dashboard';
  isFromDealCard: boolean = false;  // Добавлено: флаг, что пришли с карточки сделки
  deals: Deal[] = [];
  
  formData: CreateTaskRequest = {
    dealId: 0,
    actionType: '',
    description: '',
    dueDate: '',
    priority: 3,
    assignedToUserId: undefined
  };
  
  loading = false;
  loadingDeals = false;
  errorMessage = '';
  currentUser: any;

  constructor(
    private taskService: TaskService,
    private dealService: DealService,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    this.currentUser = this.authService.getUser();
    
    // Читаем параметр returnTo (откуда пришли)
    this.route.queryParams.subscribe(params => {
      this.returnTo = params['returnTo'] || 'dashboard';
      console.log('returnTo =', this.returnTo);
    });
    
    // Получаем dealId из URL если есть
    this.route.params.subscribe(params => {
      if (params['dealId']) {
        this.dealIdFromUrl = +params['dealId'];
        this.dealId = this.dealIdFromUrl;
        // Если есть dealId и returnTo НЕ dashboard, значит пришли с карточки сделки
        this.isFromDealCard = this.returnTo !== 'dashboard';
        console.log('isFromDealCard =', this.isFromDealCard);
      }
    });
    
    // Загружаем сделки
    this.loadDeals();
    
    // Устанавливаем дату по умолчанию (через 3 дня)
    const defaultDate = new Date();
    defaultDate.setDate(defaultDate.getDate() + 3);
    this.formData.dueDate = this.formatDateForInput(defaultDate);
    
    // Устанавливаем текущего пользователя как исполнителя
    if (this.currentUser) {
      this.formData.assignedToUserId = this.currentUser.id;
    }
  }

  loadDeals() {
    this.loadingDeals = true;
    this.dealService.getDeals().subscribe({
      next: (deals) => {
        if (this.currentUser?.role === 'Manager') {
          this.deals = deals.filter(d => d.managerId === this.currentUser.id);
        } else {
          this.deals = deals;
        }
        this.loadingDeals = false;
        
        if (this.dealIdFromUrl && this.deals.find(d => d.id === this.dealIdFromUrl)) {
          this.formData.dealId = this.dealIdFromUrl;
        }
      },
      error: (err) => {
        console.error('Ошибка загрузки сделок:', err);
        this.loadingDeals = false;
        this.errorMessage = 'Не удалось загрузить список сделок';
      }
    });
  }

  formatDateForInput(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  onSubmit() {
    if (!this.formData.dealId || this.formData.dealId === 0) {
      this.errorMessage = 'Выберите сделку';
      return;
    }

    if (!this.formData.actionType || this.formData.actionType === '') {
      this.errorMessage = 'Выберите тип действия';
      return;
    }
    
    if (!this.formData.description) {
      this.errorMessage = 'Введите описание задачи';
      return;
    }
    
    // Проверка даты - нельзя создавать задачу с прошедшей датой
    const selectedDate = new Date(this.formData.dueDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (selectedDate < today) {
      this.errorMessage = 'Нельзя создать задачу с прошедшей датой. Выберите сегодняшнюю или будущую дату.';
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    const requestData = {
      ...this.formData,
      assignedToUserId: this.currentUser?.id
    };

    console.log('Отправка задачи:', requestData);

    this.taskService.createTask(requestData).subscribe({
      next: (response) => {
        console.log('Задача создана:', response);
        
        if (this.returnTo === 'tasks') {
          this.router.navigate(['/dashboard'], { queryParams: { section: 'tasks' } });
        } else if (this.isFromDealCard && this.dealId) {
          this.router.navigate(['/deals', this.dealId]);
        } else {
          this.router.navigate(['/dashboard']);
        }
      },
      error: (err) => {
        console.error('Ошибка:', err);
        this.errorMessage = err.error?.message || 'Ошибка при создании задачи';
        this.loading = false;
      }
    });
  }

  cancel() {
    // Логика возврата при отмене
    if (this.returnTo === 'tasks') {
      this.router.navigate(['/dashboard'], { queryParams: { section: 'tasks' } });
    } else if (this.isFromDealCard && this.dealId) {
      this.router.navigate(['/deals', this.dealId]);
    } else {
      this.router.navigate(['/dashboard']);
    }
  }
}