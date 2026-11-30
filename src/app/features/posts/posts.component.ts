import { Component, DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { MenuItem } from 'primeng/api';
import { Button } from 'primeng/button';
import { ContextMenu } from 'primeng/contextmenu';
import { Skeleton } from 'primeng/skeleton';
import { TableLazyLoadEvent, TableModule } from 'primeng/table';
import { Tag } from 'primeng/tag';
import { IPost } from './models/post';
import { PostApiService } from './post-api.service';
import { PostService } from './post.service';

@Component({
  selector: 'app-posts',
  imports: [TableModule, ContextMenu, Skeleton, Tag, Button, RouterLink],
  templateUrl: './posts.component.html',
  styleUrl: './posts.component.scss',
})
export class PostsComponent {
  // Состояние пагинации хранится в компоненте.
  protected first = 0;
  protected rows = 10;
  protected totalRecords = 0;
  protected readonly rowsPerPageOptions = [10, 20, 50];

  protected loading = true;
  // Что показывает таблица: пустые заглушки во время загрузки или посты.
  protected tableRows: IPost[] = this.createPlaceholders();
  protected selectedPost: IPost | null = null;

  protected readonly menuItems: MenuItem[] = [
    { label: 'Просмотр', icon: 'pi pi-eye', command: () => this.viewSelectedPost() },
    { label: 'Редактировать', icon: 'pi pi-pencil', command: () => this.editSelectedPost() },
    { label: 'Удалить', icon: 'pi pi-trash', command: () => this.deleteSelectedPost() },
  ];

  constructor(
    private readonly postApi: PostApiService,
    private readonly postService: PostService,
    private readonly router: Router,
    private readonly destroyRef: DestroyRef,
  ) {}

  // Таблица вызывает метод при первом показе и при каждой смене страницы или размера.
  protected loadPosts(event: TableLazyLoadEvent): void {
    this.first = event.first ?? 0;
    this.rows = event.rows ?? this.rows;
    this.loading = true;
    this.tableRows = this.createPlaceholders();

    this.postApi
      .getPosts(this.rows, this.first)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          this.tableRows = response.posts;
          this.totalRecords = response.total;
          this.loading = false;
        },
        error: (error: unknown) => {
          this.tableRows = [];
          this.loading = false;
          this.postService.showRequestError(error, 'Не удалось загрузить список постов');
        },
      });
  }

  protected openPost(post: IPost): void {
    this.router.navigate(['/posts', post.id]);
  }

  private viewSelectedPost(): void {
    if (this.selectedPost) {
      this.openPost(this.selectedPost);
    }
  }

  private editSelectedPost(): void {
    const post = this.selectedPost;
    if (!post) {
      return;
    }

    this.postService
      .openEditDialog(post)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((updatedPost) => {
        if (updatedPost) {
          this.replacePost(updatedPost);
          this.postService.showSuccess('Пост обновлён');
        }
      });
  }

  private deleteSelectedPost(): void {
    const post = this.selectedPost;
    if (!post) {
      return;
    }

    this.postApi
      .deletePost(post.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          // Сервер не хранит изменения, поэтому убираем строку из списка сами.
          this.tableRows = this.tableRows.filter((row) => row.id !== post.id);
          this.totalRecords = Math.max(0, this.totalRecords - 1);
          this.postService.showSuccess('Пост удалён');
        },
        error: (error: unknown) =>
          this.postService.showRequestError(error, 'Не удалось удалить пост'),
      });
  }

  private replacePost(updatedPost: IPost): void {
    this.tableRows = this.tableRows.map((row) =>
      row.id === updatedPost.id ? { ...row, ...updatedPost } : row,
    );
  }

  // Пустые строки нужны, чтобы таблица нарисовала столько skeleton-строк, сколько записей на странице.
  private createPlaceholders(): IPost[] {
    return Array.from({ length: this.rows }, (_, index) => ({
      id: -(index + 1),
      title: '',
      body: '',
      tags: [],
      reactions: { likes: 0, dislikes: 0 },
      views: 0,
      userId: 0,
    }));
  }
}
