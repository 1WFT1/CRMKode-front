import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div style="padding: 40px; max-width: 800px; margin: 0 auto;">
      <h1>Настройки системы</h1>
      <p>Настройки почтового парсера, статусов, пользователей</p>
      <button (click)="goBack()" class="btn-sm">Назад</button>
    </div>
  `
})
export class SettingsComponent {
  constructor(private router: Router) {}
  goBack() { this.router.navigate(['/head-dashboard']); }
}