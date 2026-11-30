import { Component } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Button } from 'primeng/button';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { InputNumber } from 'primeng/inputnumber';
import { InputText } from 'primeng/inputtext';
import { IPost } from '../models/post';
import { PostApiService } from '../post-api.service';
import { PostService } from '../post.service';

@Component({
  selector: 'app-post-edit-dialog',
  imports: [ReactiveFormsModule, InputText, InputNumber, Button],
  templateUrl: './post-edit-dialog.component.html',
  styleUrl: './post-edit-dialog.component.scss',
})
export class PostEditDialogComponent {
  private readonly post: IPost;

  // Редактируются только поля из таблицы: title, tags, views.
  protected readonly form;

  constructor(
    formBuilder: FormBuilder,
    config: DynamicDialogConfig,
    private readonly dialogRef: DynamicDialogRef,
    private readonly postApi: PostApiService,
    private readonly postService: PostService,
  ) {
    this.post = config.data.post;
    this.form = formBuilder.nonNullable.group({
      title: [this.post.title, Validators.required],
      tags: [this.post.tags.join(', ')],
      views: [this.post.views, [Validators.required, Validators.min(0)]],
    });
  }

  protected save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { title, tags, views } = this.form.getRawValue();
    const changes = {
      title: title.trim(),
      tags: tags.split(',').map((tag) => tag.trim()).filter((tag) => tag !== ''),
      views,
    };

    this.postApi.updatePost(this.post.id, changes).subscribe({
      // Отдаём результат тому, кто открыл модалку.
      next: (updatedPost) => this.dialogRef.close(updatedPost),
      error: (error: unknown) =>
        this.postService.showRequestError(error, 'Не удалось сохранить пост'),
    });
  }

  protected cancel(): void {
    this.dialogRef.close();
  }
}
