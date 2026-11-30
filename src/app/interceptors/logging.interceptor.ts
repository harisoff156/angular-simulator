import { HttpErrorResponse, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { tap } from 'rxjs';

export const loggingInterceptor: HttpInterceptorFn = (req, next) => {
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
