import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { AsyncPipe, DatePipe, UpperCasePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { SelectButton } from 'primeng/selectbutton';
import { ToggleSwitch } from 'primeng/toggleswitch';
import { map, Observable } from 'rxjs';
import { APP_CONFIG, IAppConfig } from '../config/app-config';
import { ColorMode, ThemeName, ThemeService } from '../services/theme.service';
import { IsActiveMatchOptions, RouterLink, RouterLinkActive } from '@angular/router';
import { ADMIN_ROLE } from '../features/auth/admin.guard';
import { AuthService } from '../features/auth/auth.service';
import { IAuthUser } from '../features/auth/models/auth';

@Component({
  selector: 'app-header',
  imports: [
    RouterLink,
    RouterLinkActive,
    AsyncPipe,
    DatePipe,
    UpperCasePipe,
    FormsModule,
    FaIconComponent,
    SelectButton,
    ToggleSwitch,
  ],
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

  protected readonly companyName: string;
  protected readonly isThemingEnabled: boolean;
  protected currentDate = new Date();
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
  protected readonly lastLoginDate$: Observable<string | null>;

  private timerId: number | undefined;

  constructor(
    private readonly themeService: ThemeService,
    private readonly authService: AuthService,
    @Inject(APP_CONFIG) config: IAppConfig,
  ) {
    this.companyName = config.companyName;
    this.isThemingEnabled = config.enableTheming;
    this.user$ = this.authService.user$;
    this.lastLoginDate$ = this.authService.lastLoginDate$;
    this.theme$ = this.themeService.theme$;
    this.isDark$ = this.themeService.mode$.pipe(map((mode) => mode === 'dark'));
  }

  ngOnInit(): void {
    this.timerId = window.setInterval(() => {
      this.currentDate = new Date();
    }, 1000);
  }

  ngOnDestroy(): void {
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
