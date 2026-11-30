import { HttpContextToken, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { finalize } from 'rxjs';
import { LoaderService } from '../services/loader.service';

// Если запросу нужен свой индикатор (например, skeleton), глобальный лоадер отключаем.
export const SKIP_LOADER = new HttpContextToken<boolean>(() => false);

// Показывает глобальный лоадер на время любого HTTP-запроса.
export const loaderInterceptor: HttpInterceptorFn = (req, next) => {
  if (req.context.get(SKIP_LOADER)) {
    return next(req);
  }

  const loaderService = inject(LoaderService);
  loaderService.showLoader();
  return next(req).pipe(finalize(() => loaderService.hideLoader()));
};
