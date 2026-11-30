import { HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { DialogService } from 'primeng/dynamicdialog';
import { EMPTY, Observable } from 'rxjs';
import { MessageService } from '../../services/message.service';
import { PostEditDialogComponent } from './post-edit-dialog/post-edit-dialog.component';
import { IPost } from './models/post';

// Логика feature posts, не связанная с HTTP: модалка и сообщения об ошибках.
// Сервис подключён в providers роутов posts, чтобы видеть DialogService.
@Injectable()
export class PostService {
  constructor(
    private readonly dialogService: DialogService,
    private readonly messageService: MessageService,
  ) {}

  // Открывает модалку и отдаёт обновлённый пост, когда её закрыли после сохранения.
  public openEditDialog(post: IPost): Observable<IPost | undefined> {
    const ref = this.dialogService.open(PostEditDialogComponent, {
      header: 'Редактирование поста',
      width: '32rem',
      modal: true,
      closable: true,
      dismissableMask: true,
      data: { post },
    });
    return ref ? (ref.onClose as Observable<IPost | undefined>) : EMPTY;
  }

  // Серверные ошибки (5xx) уже показал errorInterceptor, остальные показываем здесь.
  public showRequestError(error: unknown, text: string): void {
    if (error instanceof HttpErrorResponse && error.status >= 500) {
      return;
    }
    this.messageService.showError(text);
  }

  public showSuccess(text: string): void {
    this.messageService.showSuccess(text);
  }
}
