import { HttpErrorResponse, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { tap } from 'rxjs';
import { APP_CONFIG } from '../config/app-config';

export const loggingInterceptor: HttpInterceptorFn = (req, next) => {
  if (!inject(APP_CONFIG).enableLogs) {
    return next(req);
  }

  const startTime = performance.now();

  const getDuration = (): number => Math.round(performance.now() - startTime);

  return next(req).pipe(
    tap({
      next: (event) => {
        if (event instanceof HttpResponse) {
          console.log(
            `[HTTP] ${ req.method } ${ req.urlWithParams } → ${ event.status } за ${ getDuration() } мс`,
          );
        }
      },
      error: (error: unknown) => {
        const status = error instanceof HttpErrorResponse ? error.status : 'неизвестно';
        console.error(
          `[HTTP] ${ req.method } ${ req.urlWithParams } → ошибка (статус ${ status }) за ${ getDuration() } мс`,
        );
      },
    }),
  );
};
