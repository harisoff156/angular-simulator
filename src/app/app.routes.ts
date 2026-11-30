import { Routes } from '@angular/router';
import { adminGuard } from './features/auth/admin.guard';
import { authGuard } from './features/auth/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    title: 'Вход · РумТибет',
    loadComponent: () =>
      import('./features/auth/login/login.component').then((m) => m.LoginComponent),
  },
  {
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
        canActivate: [adminGuard],
        canActivateChild: [adminGuard],
        loadChildren: () => import('./users-page/users.routes').then((m) => m.USERS_ROUTES),
      },
      {
        path: 'posts',
        canActivate: [adminGuard],
        canActivateChild: [adminGuard],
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
