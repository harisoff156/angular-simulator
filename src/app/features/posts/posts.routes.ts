import { Routes } from '@angular/router';
import { DialogService } from 'primeng/dynamicdialog';
import { postResolver } from './post.resolver';
import { PostService } from './post.service';

export const POSTS_ROUTES: Routes = [
  {
    path: '',
    providers: [DialogService, PostService],
    children: [
      {
        path: '',
        title: 'Посты · РумТибет',
        loadComponent: () => import('./posts.component').then((m) => m.PostsComponent),
      },
      {
        path: 'create',
        title: 'Новый пост · РумТибет',
        loadComponent: () =>
          import('./post-create/post-create.component').then((m) => m.PostCreateComponent),
      },
      {
        path: ':id',
        title: 'Пост · РумТибет',
        resolve: { post: postResolver },
        loadComponent: () =>
          import('./post-detail/post-detail.component').then((m) => m.PostDetailComponent),
      },
    ],
  },
];
