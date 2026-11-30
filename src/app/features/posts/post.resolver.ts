import { inject } from '@angular/core';
import { RedirectCommand, ResolveFn, Router } from '@angular/router';
import { catchError, of } from 'rxjs';
import { IPost } from './models/post';
import { PostApiService } from './post-api.service';
import { PostService } from './post.service';

// Загружает пост до открытия /posts/:id. Если не вышло — возвращает на список.
export const postResolver: ResolveFn<IPost | RedirectCommand> = (route) => {
  const postApi = inject(PostApiService);
  const postService = inject(PostService);
  const router = inject(Router);
  const id = Number(route.paramMap.get('id'));

  return postApi.getPost(id).pipe(
    catchError((error: unknown) => {
      postService.showRequestError(error, 'Не удалось загрузить пост');
      return of(new RedirectCommand(router.parseUrl('/posts')));
    }),
  );
};
