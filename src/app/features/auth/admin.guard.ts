import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { MessageService } from '../../services/message.service';
import { AuthService } from './auth.service';

export const ADMIN_ROLE = 'admin';

// Пускает только администратора, остальных возвращает на главную.
// Работает после authGuard: к этому моменту пользователь уже вошёл.
export const adminGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const messageService = inject(MessageService);
  const router = inject(Router);

  if (authService.user?.role === ADMIN_ROLE) {
    return true;
  }

  messageService.showWarn('Этот раздел доступен только администратору');
  return router.parseUrl('/');
};
