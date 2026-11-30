import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import {
  BehaviorSubject,
  catchError,
  finalize,
  map,
  Observable,
  of,
  shareReplay,
  switchMap,
  tap,
} from 'rxjs';
import { StorageService } from '../../services/storage.service';
import { IAuth, IAuthLoginResponse, IAuthUser, ILoginRequest } from './models/auth';

export const AUTH_API_URL = 'https://dummyjson.com/auth';

const ACCESS_TOKEN_KEY = 'accessToken';
const REFRESH_TOKEN_KEY = 'refreshToken';
// Токен живёт 30 минут, потом interceptor обновит его через refresh.
const TOKEN_LIFETIME_MINUTES = 30;

// Единственный источник истины по состоянию авторизации.
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly userSubject = new BehaviorSubject<IAuthUser | null>(null);
  public readonly user$ = this.userSubject.asObservable();
  public readonly isAuthenticated$ = this.user$.pipe(map((user) => user !== null));

  // Пока идёт обновление токена, все запросы ждут один и тот же результат.
  private refreshRequest$: Observable<string> | null = null;

  constructor(
    private readonly http: HttpClient,
    private readonly storage: StorageService,
    private readonly router: Router,
  ) {}

  public get user(): IAuthUser | null {
    return this.userSubject.value;
  }

  public get isAuthenticated(): boolean {
    return this.user !== null;
  }

  public get accessToken(): string | null {
    return this.storage.getItem<string>(ACCESS_TOKEN_KEY);
  }

  public get refreshToken(): string | null {
    return this.storage.getItem<string>(REFRESH_TOKEN_KEY);
  }

  // Логин: получаем токены, сохраняем их и сразу запрашиваем пользователя.
  public login(credentials: ILoginRequest): Observable<IAuthUser> {
    return this.http
      .post<IAuthLoginResponse>(`${AUTH_API_URL}/login`, {
        ...credentials,
        expiresInMins: TOKEN_LIFETIME_MINUTES,
      })
      .pipe(
        tap((response) => this.saveTokens(response)),
        switchMap(() => this.loadCurrentUser()),
      );
  }

  // Вызывается при старте приложения: после обновления страницы вход не теряется.
  public restoreSession(): Observable<IAuthUser | null> {
    if (!this.accessToken) {
      return of(null);
    }
    return this.loadCurrentUser().pipe(
      // Если токен не подошёл и обновить его не удалось, interceptor уже вышел из аккаунта.
      catchError(() => of(null)),
    );
  }

  // Обновляет токены по refresh token и отдаёт новый access token.
  public refreshAccessToken(): Observable<string> {
    if (this.refreshRequest$) {
      return this.refreshRequest$;
    }

    this.refreshRequest$ = this.http
      .post<IAuth>(`${AUTH_API_URL}/refresh`, {
        refreshToken: this.refreshToken,
        expiresInMins: TOKEN_LIFETIME_MINUTES,
      })
      .pipe(
        tap((response) => this.saveTokens(response)),
        map((response) => response.accessToken),
        finalize(() => (this.refreshRequest$ = null)),
        shareReplay(1),
      );
    return this.refreshRequest$;
  }

  public logout(): void {
    this.storage.removeItem(ACCESS_TOKEN_KEY);
    this.storage.removeItem(REFRESH_TOKEN_KEY);
    this.userSubject.next(null);
    this.router.navigate(['/login']);
  }

  private loadCurrentUser(): Observable<IAuthUser> {
    return this.http
      .get<IAuthUser>(`${AUTH_API_URL}/me`)
      .pipe(tap((user) => this.userSubject.next(user)));
  }

  private saveTokens(tokens: IAuth): void {
    this.storage.setItem(ACCESS_TOKEN_KEY, tokens.accessToken);
    this.storage.setItem(REFRESH_TOKEN_KEY, tokens.refreshToken);
  }
}
