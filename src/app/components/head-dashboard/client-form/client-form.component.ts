import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ClientService } from '../../../services/head/client.service';
import { NotificationService } from '../../../services/notification.service';

@Component({
  selector: 'app-client-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './client-form.component.html',
  styleUrls: ['./client-form.component.css']
})
export class ClientFormComponent implements OnInit, OnChanges {
  @Input() isEditMode: boolean = false;
  @Input() editingClientId: number | null = null;
  @Input() clientForm: any = null;
  
  @Output() close = new EventEmitter<void>();
  @Output() saved = new EventEmitter<void>();
  
  saving: boolean = false;
  error: string = '';
  
  localForm: any = {
    type: 0,
    fullName: '',
    inn: '',
    kpp: '',
    legalAddress: '',
    actualAddress: '',
    phone: '',
    email: '',
    website: '',
    comment: ''
  };

  constructor(
    private clientService: ClientService,
    private notificationService: NotificationService
  ) {}

  ngOnInit() {
    this.initLocalForm();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['clientForm']) {
      this.initLocalForm();
    }
  }

  initLocalForm() {
    if (this.clientForm) {
      this.localForm = {
        type: this.clientForm.type ?? 0,
        fullName: this.clientForm.fullName ?? '',
        inn: this.clientForm.inn ?? '',
        kpp: this.clientForm.kpp ?? '',
        legalAddress: this.clientForm.legalAddress ?? '',
        actualAddress: this.clientForm.actualAddress ?? '',
        phone: this.clientForm.phone ?? '',
        email: this.clientForm.email ?? '',
        website: this.clientForm.website ?? '',
        comment: this.clientForm.comment ?? ''
      };
      console.log('localForm инициализирован:', this.localForm);
    }
  }

  save() {
    if (!this.localForm.fullName?.trim()) {
      this.notificationService.warning('Введите наименование клиента');
      return;
    }

    this.saving = true;
    this.error = '';

    if (this.isEditMode && this.editingClientId) {
      this.clientService.updateClient(this.editingClientId, this.localForm).subscribe({
        next: () => {
          this.saving = false;
          this.notificationService.success('Клиент успешно обновлён');
          this.saved.emit();
          this.close.emit();
        },
        error: (err: any) => {
          this.saving = false;
          const errorMsg = err.error?.message || 'Ошибка при обновлении клиента';
          this.notificationService.error(errorMsg);
          this.error = errorMsg;
        }
      });
    } else {
      this.clientService.createClient(this.localForm).subscribe({
        next: () => {
          this.saving = false;
          this.notificationService.success('Клиент успешно создан');
          this.saved.emit();
          this.close.emit();
        },
        error: (err: any) => {
          this.saving = false;
          const errorMsg = err.error?.message || 'Ошибка при создании клиента';
          this.notificationService.error(errorMsg);
          this.error = errorMsg;
        }
      });
    }
  }

  closeModal() {
    this.close.emit();
  }
}