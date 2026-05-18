import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class RoleGuard implements CanActivate {
  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {
    const expectedRoles = route.data['roles'] as string[];
    const userRole = this.authService.getRole();
    const user = this.authService.getUser();
    
    console.log('RoleGuard - expected roles:', expectedRoles);
    console.log('RoleGuard - user role:', userRole);
    console.log('RoleGuard - full user:', user);
    
    if (!userRole) {
      this.router.navigate(['/login']);
      return false;
    }
    
    // Проверяем, есть ли роль пользователя в разрешённых
    if (expectedRoles && expectedRoles.includes(userRole)) {
      // Перенаправляем на соответствующий дашборд в зависимости от роли
      if (route.routeConfig?.path === 'dashboard') {
        if (userRole === 'HeadOfSales') {
          this.router.navigate(['/head-dashboard']);
          return false;
        } else if (userRole === 'Admin') {
          this.router.navigate(['/admin-dashboard']);
          return false;
        }
      }
      return true;
    }
    
    // Если роль не подходит, перенаправляем на соответствующий дашборд
    if (userRole === 'HeadOfSales') {
      this.router.navigate(['/head-dashboard']);
    } else if (userRole === 'Admin') {
      this.router.navigate(['/admin-dashboard']);
    } else {
      this.router.navigate(['/dashboard']);
    }
    
    return false;
  }
}