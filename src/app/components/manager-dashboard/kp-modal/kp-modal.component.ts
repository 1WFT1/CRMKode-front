import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ServiceItem } from '../../../models/document.model';

@Component({
  selector: 'app-kp-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="kp-modal-overlay" (click)="onOverlayClick($event)">
      <div class="kp-modal">
        <div class="kp-modal-header">
          <h3><i class="fas fa-file-invoice"></i> Коммерческое предложение</h3>
          <button class="close-btn" (click)="close()"><i class="fas fa-times"></i></button>
        </div>
        
        <div class="kp-modal-body">
          <div class="form-group">
            <label>Срок действия</label>
            <input type="date" [(ngModel)]="validUntil" class="form-control">
          </div>
          
          <div class="form-group">
            <label>Услуги / Товары</label>
            <div class="items-table">
              <table>
                <thead>
                  <tr>
                    <th>Наименование</th>
                    <th>Кол-во</th>
                    <th>Ед.</th>
                    <th>Цена</th>
                    <th>Сумма</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let item of items; let i = index">
                    <td><input type="text" [(ngModel)]="item.name" placeholder="Наименование"></td>
                    <td><input type="number" [(ngModel)]="item.quantity" (change)="calculateTotal(item)"></td>
                    <td>
                      <select [(ngModel)]="item.unit">
                        <option value="шт">шт</option>
                        <option value="час">час</option>
                        <option value="мес">мес</option>
                        <option value="компл">компл</option>
                      </select>
                    </td>
                    <td><input type="number" [(ngModel)]="item.price" (change)="calculateTotal(item)"></td>
                    <td class="total-cell">{{ item.total | number:'1.0-0' }} ₽</td>
                    <td><button class="btn-icon" (click)="removeItem(i)"><i class="fas fa-trash"></i></button></td>
                  </tr>
                </tbody>
                <tfoot>
                  <tr>
                    <td colspan="6">
                      <button class="btn-add-item" (click)="addItem()">
                        <i class="fas fa-plus"></i> Добавить позицию
                      </button>
                    </td>
                  </tr>
                  <tr class="total-row">
                    <td colspan="4"><strong>Итого:</strong></td>
                    <td colspan="2"><strong>{{ getTotalSum() | number:'1.0-0' }} ₽</strong></td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
          
          <div class="form-group">
            <label>Комментарий к КП</label>
            <textarea [(ngModel)]="comment" rows="2" class="form-control" 
              placeholder="Дополнительная информация..."></textarea>
          </div>
        </div>
        
        <div class="kp-modal-footer">
          <button class="btn-secondary" (click)="close()">Отмена</button>
          <button class="btn-primary" (click)="generate()" [disabled]="items.length === 0 || !hasValidItems()">
            <i class="fas fa-file-pdf"></i> Сформировать PDF
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .kp-modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0,0,0,0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 2000;
    }
    .kp-modal {
      background: white;
      border-radius: 24px;
      width: 90%;
      max-width: 900px;
      max-height: 85vh;
      display: flex;
      flex-direction: column;
      box-shadow: 0 20px 40px rgba(0,0,0,0.2);
    }
    .kp-modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px 24px;
      border-bottom: 1px solid #e2e8f0;
    }
    .kp-modal-header h3 {
      margin: 0;
      font-size: 20px;
      color: #1e293b;
    }
    .close-btn {
      background: none;
      border: none;
      font-size: 18px;
      cursor: pointer;
      color: #94a3b8;
    }
    .kp-modal-body {
      flex: 1;
      padding: 24px;
      overflow-y: auto;
    }
    .form-group {
      margin-bottom: 20px;
    }
    .form-group label {
      display: block;
      margin-bottom: 8px;
      font-weight: 500;
      color: #334155;
    }
    .form-control {
      width: 100%;
      padding: 10px 12px;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      font-size: 14px;
    }
    .items-table {
      overflow-x: auto;
    }
    table {
      width: 100%;
      border-collapse: collapse;
    }
    th, td {
      padding: 10px;
      text-align: left;
      border-bottom: 1px solid #e2e8f0;
    }
    th {
      background: #f8fafc;
      font-weight: 600;
    }
    input, select {
      width: 100%;
      padding: 6px 8px;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
    }
    .total-cell {
      font-weight: 600;
      color: #2c7da0;
    }
    .btn-icon {
      background: none;
      border: none;
      cursor: pointer;
      color: #ef4444;
    }
    .btn-add-item {
      background: none;
      border: 1px dashed #2c7da0;
      padding: 8px 16px;
      border-radius: 30px;
      color: #2c7da0;
      cursor: pointer;
    }
    .total-row {
      background: #f8fafc;
      font-weight: bold;
    }
    .kp-modal-footer {
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      padding: 20px 24px;
      border-top: 1px solid #e2e8f0;
    }
    .btn-secondary {
      padding: 10px 20px;
      background: white;
      border: 1px solid #cbd5e1;
      border-radius: 30px;
      cursor: pointer;
    }
    .btn-primary {
      padding: 10px 24px;
      background: #1e4a6e;
      color: white;
      border: none;
      border-radius: 30px;
      cursor: pointer;
    }
  `]
})
export class KpModalComponent {
  items: ServiceItem[] = [];
  validUntil: string = '';
  comment: string = '';

  constructor(
    public dialogRef: MatDialogRef<KpModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { dealId: number }
  ) {
    this.addItem();
    // Срок действия по умолчанию через 30 дней
    const date = new Date();
    date.setDate(date.getDate() + 30);
    this.validUntil = date.toISOString().split('T')[0];
  }

  addItem() {
    this.items.push({
      name: '',
      quantity: 1,
      unit: 'шт',
      price: 0,
      total: 0
    });
  }

  removeItem(index: number) {
    this.items.splice(index, 1);
  }

  calculateTotal(item: ServiceItem) {
    item.total = item.quantity * item.price;
  }

  getTotalSum(): number {
    return this.items.reduce((sum, item) => sum + item.total, 0);
  }

  hasValidItems(): boolean {
    return this.items.some(item => item.name && item.price > 0);
  }

  generate() {
    const result = {
      items: this.items.filter(item => item.name && item.price > 0),
      validUntil: this.validUntil,
      comment: this.comment
    };
    this.dialogRef.close(result);
  }

  close() {
    this.dialogRef.close(null);
  }

  onOverlayClick(event: MouseEvent) {
    if ((event.target as HTMLElement).classList.contains('kp-modal-overlay')) {
      this.close();
    }
  }
}