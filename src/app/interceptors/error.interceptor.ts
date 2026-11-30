import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { MessageService } from '../services/message.service';

// Показывает пользователю серверные ошибки (5xx) в одном месте.
// Ошибку отдаём дальше, чтобы код, который сделал запрос, мог на неё отреагировать.
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const messageService = inject(MessageService);

  return next(req).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse && error.status >= 500) {
        messageService.showError(`Ошибка сервера (${error.status}). Попробуйте повторить позже.`);
      }
      return throwError(() => error);
    }),
  );
};
