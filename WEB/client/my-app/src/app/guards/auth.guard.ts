import { Injectable, inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const AuthGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isLoggedIn()) {
    router.navigate(['']); // Nếu đã đăng nhập, chuyển hướng về trang chính
    return false;
  }
  return true; // Nếu chưa đăng nhập, cho phép truy cập
};

export const AuthGuardLogged: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Nếu chưa đăng nhập, chuyển hướng về trang đăng nhập
  if (!authService.isLoggedIn()) {
    router.navigate(['login']);
    return false;
  }
  return true;
};
