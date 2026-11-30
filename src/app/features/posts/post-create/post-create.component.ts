import { Component } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Button } from 'primeng/button';
import { InputNumber } from 'primeng/inputnumber';
import { InputText } from 'primeng/inputtext';
import { Textarea } from 'primeng/textarea';
import { IPostCreate } from '../models/post';
import { PostApiService } from '../post-api.service';
import { PostService } from '../post.service';

@Component({
  selector: 'app-post-create',
  imports: [ReactiveFormsModule, RouterLink, InputText, InputNumber, Textarea, Button],
  templateUrl: './post-create.component.html',
  styleUrl: './post-create.component.scss',
})
export class PostCreateComponent {
  // В форме есть все поля поста, кроме id.
  protected readonly form;

  protected isSaving = false;

  constructor(
    formBuilder: FormBuilder,
    private readonly postApi: PostApiService,
    private readonly postService: PostService,
    private readonly router: Router,
  ) {
    this.form = formBuilder.nonNullable.group({
      title: ['', Validators.required],
      body: ['', Validators.required],
      tags: [''],
      userId: [1, [Validators.required, Validators.min(1)]],
      likes: [0, [Validators.required, Validators.min(0)]],
      dislikes: [0, [Validators.required, Validators.min(0)]],
      views: [0, [Validators.required, Validators.min(0)]],
    });
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const post: IPostCreate = {
      title: value.title.trim(),
      body: value.body.trim(),
      tags: value.tags.split(',').map((tag) => tag.trim()).filter((tag) => tag !== ''),
      reactions: { likes: value.likes, dislikes: value.dislikes },
      views: value.views,
      userId: value.userId,
    };

    this.isSaving = true;
    this.postApi.createPost(post).subscribe({
      next: () => {
        this.postService.showSuccess('Пост создан');
        // Редирект только после успешного ответа.
        this.router.navigate(['/posts']);
      },
      // При ошибке остаёмся на форме, чтобы ничего не потерять.
      error: (error: unknown) => {
        this.isSaving = false;
        this.postService.showRequestError(error, 'Не удалось создать пост');
      },
    });
  }
}
