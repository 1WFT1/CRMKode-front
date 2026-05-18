import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { ManagerDashboardComponent } from './components/manager-dashboard/manager-dashboard/manager-dashboard.component';
import { HeadDashboardComponent } from './components/head-dashboard/head-dashboard/head-dashboard.component';
import { AdminDashboardComponent } from './components/admin-dashboard/admin-dashboard.component';
import { DealFormComponent } from './components/manager-dashboard/deal-form/deal-form.component';
import { DealDetailComponent } from './components/manager-dashboard/deal-detail/deal-detail.component';
import { TaskFormComponent } from './components/manager-dashboard/task-form/task-form.component';
import { MeetingFormComponent } from './components/manager-dashboard/meeting-form/meeting-form.component';
import { AuthGuard } from './guards/auth.guard';
import { RoleGuard } from './guards/role.guard';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  
  // Маршруты для Менеджера
  { 
    path: 'dashboard', 
    component: ManagerDashboardComponent, 
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['Manager', 'HeadOfSales', 'Admin'] }
  },
  
  // Маршруты для Руководителя
  { 
    path: 'head-dashboard', 
    component: HeadDashboardComponent, 
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['HeadOfSales', 'Admin'] }
  },
  
  // Маршруты для Администратора
  { 
    path: 'admin-dashboard', 
    component: AdminDashboardComponent, 
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['Admin'] }
  },
  
  // Сделки (доступны всем)
  { path: 'deals/new', component: DealFormComponent, canActivate: [AuthGuard] },
  { path: 'deals/:id', component: DealDetailComponent, canActivate: [AuthGuard] },
  { path: 'deals/:id/edit', component: DealFormComponent, canActivate: [AuthGuard] },
  
  // Задачи
  { path: 'tasks/new/:dealId', component: TaskFormComponent, canActivate: [AuthGuard] },
  
  // Встречи
  { path: 'meetings/new/:dealId', component: MeetingFormComponent, canActivate: [AuthGuard] },
  { path: 'meetings/edit/:id', component: MeetingFormComponent, canActivate: [AuthGuard] },
  
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
  { path: '**', redirectTo: '/dashboard' }
];