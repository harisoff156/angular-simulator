import { HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { DialogService } from 'primeng/dynamicdialog';
import { EMPTY, Observable } from 'rxjs';
import { MessageService } from '../../services/message.service';
import { PostEditDialogComponent } from './post-edit-dialog/post-edit-dialog.component';
import { IPost } from './models/post';

@Injectable()
export class PostService {
  constructor(
    private readonly dialogService: DialogService,
    private readonly messageService: MessageService,
  ) {}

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
