import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Button } from 'primeng/button';
import { InputText } from 'primeng/inputtext';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, InputText, Button],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent implements OnInit {
  protected readonly form;
  protected errorText = '';
  protected isSubmitting = false;

  constructor(
    formBuilder: FormBuilder,
    private readonly authService: AuthService,
    private readonly router: Router,
  ) {
    this.form = formBuilder.nonNullable.group({
      username: ['', Validators.required],
      password: ['', Validators.required],
    });
  }

  public ngOnInit(): void {
    // Уже вошли — страница входа не нужна.
    if (this.authService.isAuthenticated) {
      this.router.navigate(['/']);
    }
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.errorText = '';
    this.isSubmitting = true;
    this.authService.login(this.form.getRawValue()).subscribe({
      next: () => this.router.navigate(['/']),
      error: (error: unknown) => {
        this.isSubmitting = false;
        // Ошибки сервера (5xx) показывает errorInterceptor, здесь — ошибки входа.
        if (error instanceof HttpErrorResponse && error.status >= 500) {
          return;
        }
        this.errorText =
          error instanceof HttpErrorResponse && error.status === 400
            ? 'Неверный логин или пароль'
            : 'Не удалось войти. Проверьте подключение и попробуйте ещё раз';
      },
    });
  }
}
