import { Component, OnDestroy, OnInit } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { SelectButton } from 'primeng/selectbutton';
import { ToggleSwitch } from 'primeng/toggleswitch';
import { map, Observable } from 'rxjs';
import { ColorMode, ThemeName, ThemeService } from '../services/theme.service';
import { IsActiveMatchOptions, RouterLink, RouterLinkActive } from '@angular/router';
import { ADMIN_ROLE } from '../features/auth/admin.guard';
import { AuthService } from '../features/auth/auth.service';
import { IAuthUser } from '../features/auth/models/auth';

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive, AsyncPipe, FormsModule, FaIconComponent, SelectButton, ToggleSwitch],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent implements OnInit, OnDestroy {
  protected readonly links = [
    { label: 'Главная', path: '/', adminOnly: false },
    { label: 'Пользователи', path: '/users', adminOnly: true },
    { label: 'Посты', path: '/posts', adminOnly: true },
  ];
  protected readonly adminRole = ADMIN_ROLE;
  protected readonly activeLinkOptions: IsActiveMatchOptions = {
    paths: 'exact',
    queryParams: 'ignored',
    matrixParams: 'ignored',
    fragment: 'ignored',
  };

  protected readonly companyName = 'РУМТИБЕТ';
  protected currentDate = new Date().toLocaleString('ru-RU');
  protected clickCount = 0;
  protected isTimerVisible = true;

  protected readonly themeOptions: { label: string; value: ThemeName }[] = [
    { label: 'Aura', value: 'aura' },
    { label: 'Lara', value: 'lara' },
    { label: 'Nora', value: 'nora' },
  ];
  protected readonly theme$: Observable<ThemeName>;
  protected readonly isDark$: Observable<boolean>;
  protected readonly user$: Observable<IAuthUser | null>;

  private timerId: number | undefined;

  constructor(
    private readonly themeService: ThemeService,
    private readonly authService: AuthService,
  ) {
    this.user$ = this.authService.user$;
    this.theme$ = this.themeService.theme$;
    this.isDark$ = this.themeService.mode$.pipe(map((mode) => mode === 'dark'));
  }

  public ngOnInit(): void {
    this.timerId = window.setInterval(() => {
      this.currentDate = new Date().toLocaleString('ru-RU');
    }, 1000);
  }

  public ngOnDestroy(): void {
    window.clearInterval(this.timerId);
  }

  protected increaseCount(): void {
    this.clickCount += 1;
  }

  protected decreaseCount(): void {
    if (this.clickCount > 0) {
      this.clickCount -= 1;
    }
  }

  protected changeTheme(theme: ThemeName | null): void {
    // SelectButton отдаёт null при повторном клике по выбранной теме — игнорируем.
    if (theme) {
      this.themeService.setTheme(theme);
    }
  }

  protected changeMode(isDark: boolean): void {
    const mode: ColorMode = isDark ? 'dark' : 'light';
    this.themeService.setMode(mode);
  }

  protected logout(): void {
    this.authService.logout();
  }

  protected toggleWidget(): void {
    this.isTimerVisible = !this.isTimerVisible;
  }
}
