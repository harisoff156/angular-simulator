import { Routes } from '@angular/router';

// Каждый роут грузится лениво: код страницы попадает в отдельный chunk
// и скачивается только при переходе на этот адрес.
export const routes: Routes = [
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
];
