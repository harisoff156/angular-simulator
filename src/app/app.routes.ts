import { Routes } from '@angular/router';
import { authGuard } from './features/auth/auth.guard';

// Каждый роут грузится лениво: код страницы попадает в отдельный chunk
// и скачивается только при переходе на этот адрес.
export const routes: Routes = [
  {
    path: 'login',
    title: 'Вход · РумТибет',
    loadComponent: () =>
      import('./features/auth/login/login.component').then((m) => m.LoginComponent),
  },
  {
    // Все остальные роуты защищены: без входа пускают только на /login.
    path: '',
    canActivate: [authGuard],
    children: [
      {
        path: '',
        pathMatch: 'full',
        title: 'Главная · РумТибет',
        loadComponent: () =>
          import('./home-page/home-page.component').then((m) => m.HomePageComponent),
      },
      {
        path: 'users',
        title: 'Пользователи · РумТибет',
        loadChildren: () => import('./users-page/users.routes').then((m) => m.USERS_ROUTES),
      },
      {
        path: 'posts',
        loadChildren: () => import('./features/posts/posts.routes').then((m) => m.POSTS_ROUTES),
      },
      {
        path: '**',
        title: 'Страница не найдена · РумТибет',
        loadComponent: () =>
          import('./not-found-page/not-found-page.component').then((m) => m.NotFoundPageComponent),
      },
    ],
  },
];
