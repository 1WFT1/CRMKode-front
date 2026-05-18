import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';

import { DealService } from '../../../services/deal.service';
import { AuthService } from '../../../services/auth.service';
import { CreateDealRequest } from '../../../models/deal.model';

interface Client {
  id: number;
  fullName: string;
  email: string;
  phone: string;
}

@Component({
  selector: 'app-deal-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './deal-form.component.html',
  styleUrls: ['./deal-form.component.css']
})
export class DealFormComponent implements OnInit {
  // ========== СОСТОЯНИЯ ==========
  isEditMode = false;
  dealId: number | null = null;
  loading = false;
  loadingClients = false;
  errorMessage = '';
  
  // ========== ДАННЫЕ ==========
  clients: Client[] = [];
  
  formData: CreateDealRequest = {
    clientId: 0,
    title: '',
    plannedAmount: undefined,
    managerId: undefined,
    comment: ''
  };

  constructor(
    private dealService: DealService,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  // ========== ЖИЗНЕННЫЙ ЦИКЛ ==========
  ngOnInit() {
    this.setCurrentUserAsManager();
    this.loadClients();
    this.checkEditMode();
  }

  // ========== ИНИЦИАЛИЗАЦИЯ ==========
  setCurrentUserAsManager() {
    const currentUser = this.authService.getUser();
    if (currentUser) {
      this.formData.managerId = currentUser.id;
    }
  }

  checkEditMode() {
    this.route.params.subscribe(params => {
      if (params['id']) {
        this.isEditMode = true;
        this.dealId = +params['id'];
        this.loadDeal();
      }
    });
  }

  // ========== ЗАГРУЗКА ДАННЫХ ==========
  loadClients() {
    this.loadingClients = true;
    this.dealService.getClients().subscribe({
      next: (clients: Client[]) => {
        this.clients = clients;
        this.loadingClients = false;
        console.log('Загружено клиентов:', clients.length);
      },
      error: (err) => {
        console.error('Ошибка загрузки клиентов:', err);
        this.loadingClients = false;
        this.errorMessage = 'Не удалось загрузить список клиентов. Убедитесь, что бэкенд запущен.';
      }
    });
  }

  loadDeal() {
    if (!this.dealId) return;
    
    this.dealService.getDeal(this.dealId).subscribe({
      next: (deal) => {
        this.formData = {
          clientId: deal.clientId,
          title: deal.title,
          plannedAmount: deal.plannedAmount || undefined,
          managerId: deal.managerId,
          comment: deal.comment || undefined
        };
      },
      error: (err) => console.error('Ошибка загрузки сделки:', err)
    });
  }

  // ========== СОЗДАНИЕ ТЕСТОВОГО КЛИЕНТА ==========
  createTestClient() {
    this.dealService.createTestClient().subscribe({
      next: (response) => {
        console.log('Тестовый клиент создан:', response);
        this.loadClients();
        alert('Тестовый клиент создан! Теперь выберите его из списка.');
      },
      error: (err) => {
        console.error('Ошибка создания клиента:', err);
        alert('Не удалось создать клиента. Убедитесь, что бэкенд запущен.');
      }
    });
  }

  // ========== ОТПРАВКА ФОРМЫ ==========
  onSubmit() {
    if (!this.validateForm()) return;

    this.loading = true;
    this.errorMessage = '';

    if (this.isEditMode && this.dealId) {
      this.updateDeal();
    } else {
      this.createDeal();
    }
  }

  validateForm(): boolean {
    if (!this.formData.clientId || this.formData.clientId === 0) {
      this.errorMessage = 'Выберите клиента';
      return false;
    }
    
    if (!this.formData.title) {
      this.errorMessage = 'Введите название сделки';
      return false;
    }
    
    return true;
  }

  createDeal() {
    this.dealService.createDeal(this.formData).subscribe({
      next: (response) => {
        console.log('Сделка создана:', response);
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        console.error('Ошибка:', err);
        this.errorMessage = err.error?.message || 'Ошибка при создании сделки';
        this.loading = false;
      }
    });
  }

  updateDeal() {
    this.dealService.updateDeal(this.dealId!, this.formData).subscribe({
      next: () => {
        this.router.navigate(['/deals', this.dealId]);
      },
      error: (err) => {
        this.errorMessage = err.error?.message || 'Ошибка при обновлении';
        this.loading = false;
      }
    });
  }

  // ========== НАВИГАЦИЯ ==========
  cancel() {
    window.history.back();
  }
}