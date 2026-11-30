import { HttpErrorResponse, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { AUTH_API_URL, AuthService } from './auth.service';

const API_HOST = 'https://dummyjson.com';

// Токен отправляем только на наш API, чужие сайты его не получат.
const addToken = (req: HttpRequest<unknown>, token: string | null): HttpRequest<unknown> => {
  if (!token || !req.url.startsWith(API_HOST)) {
    return req;
  }
  return req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
};

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);

  // Логин и обновление токена идут без заголовка, иначе возможен бесконечный цикл.
  if (req.url === `${AUTH_API_URL}/login` || req.url === `${AUTH_API_URL}/refresh`) {
    return next(req);
  }

  return next(addToken(req, authService.accessToken)).pipe(
    catchError((error: unknown) => {
      const isUnauthorized = error instanceof HttpErrorResponse && error.status === 401;
      if (!isUnauthorized || !authService.refreshToken) {
        return throwError(() => error);
      }

      // 401: пробуем обновить токен и повторить исходный запрос.
      return authService.refreshAccessToken().pipe(
        catchError((refreshError: unknown) => {
          // Обновить не удалось: выходим из аккаунта и отправляем на /login.
          authService.logout();
          return throwError(() => refreshError);
        }),
        switchMap((newToken) => next(addToken(req, newToken))),
      );
    }),
  );
};
