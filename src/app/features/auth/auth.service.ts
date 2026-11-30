import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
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
import { APP_CONFIG, IAppConfig } from '../../config/app-config';
import { StorageService } from '../../services/storage.service';
import { IAuth, IAuthLoginResponse, IAuthUser, ILoginRequest } from './models/auth';

export const AUTH_API_URL = 'https://dummyjson.com/auth';

const ACCESS_TOKEN_KEY = 'accessToken';
const REFRESH_TOKEN_KEY = 'refreshToken';
const LAST_LOGIN_KEY = 'lastLoginDate';

@Injectable({ providedIn: 'root' })
export class AuthService {

  private readonly userSubject = new BehaviorSubject<IAuthUser | null>(null);
  readonly user$ = this.userSubject.asObservable();
  readonly isAuthenticated$ = this.user$.pipe(map((user) => user !== null));

  private readonly lastLoginSubject: BehaviorSubject<string | null>;
  readonly lastLoginDate$: Observable<string | null>;

  private refreshRequest$: Observable<string> | null = null;

  constructor(
    private readonly http: HttpClient,
    private readonly storage: StorageService,
    private readonly router: Router,
    @Inject(APP_CONFIG) private readonly config: IAppConfig,
  ) {
    this.lastLoginSubject = new BehaviorSubject<string | null>(
      this.storage.getItem<string>(LAST_LOGIN_KEY),
    );
    this.lastLoginDate$ = this.lastLoginSubject.asObservable();
  }

  get user(): IAuthUser | null {
    return this.userSubject.value;
  }

  get isAuthenticated(): boolean {
    return this.user !== null;
  }

  get accessToken(): string | null {
    return this.storage.getItem<string>(ACCESS_TOKEN_KEY);
  }

  get refreshToken(): string | null {
    return this.storage.getItem<string>(REFRESH_TOKEN_KEY);
  }

  login(credentials: ILoginRequest): Observable<IAuthUser> {
    return this.http
      .post<IAuthLoginResponse>(`${ AUTH_API_URL }/login`, {
        ...credentials,
        expiresInMins: this.config.sessionTimeout,
      })
      .pipe(
        tap((response) => {
          this.saveTokens(response);
          this.saveLastLoginDate();
        }),
        switchMap(() => this.loadCurrentUser()),
      );
  }

  restoreSession(): Observable<IAuthUser | null> {
    if (!this.accessToken) {
      return of(null);
    }
    return this.loadCurrentUser().pipe(catchError(() => of(null)));
  }

  refreshAccessToken(): Observable<string> {
    if (this.refreshRequest$) {
      return this.refreshRequest$;
    }

    this.refreshRequest$ = this.http
      .post<IAuth>(`${ AUTH_API_URL }/refresh`, {
        refreshToken: this.refreshToken,
        expiresInMins: this.config.sessionTimeout,
      })
      .pipe(
        tap((response) => this.saveTokens(response)),
        map((response) => response.accessToken),
        finalize(() => (this.refreshRequest$ = null)),
        shareReplay(1),
      );
    return this.refreshRequest$;
  }

  logout(): void {
    this.storage.removeItem(ACCESS_TOKEN_KEY);
    this.storage.removeItem(REFRESH_TOKEN_KEY);
    this.userSubject.next(null);
    this.router.navigate(['/login']);
  }

  private loadCurrentUser(): Observable<IAuthUser> {
    return this.http
      .get<IAuthUser>(`${ AUTH_API_URL }/me`)
      .pipe(tap((user) => this.userSubject.next(user)));
  }

  private saveLastLoginDate(): void {
    const date = new Date().toISOString();
    this.storage.setItem(LAST_LOGIN_KEY, date);
    this.lastLoginSubject.next(date);
  }

  private saveTokens(tokens: IAuth): void {
    this.storage.setItem(ACCESS_TOKEN_KEY, tokens.accessToken);
    this.storage.setItem(REFRESH_TOKEN_KEY, tokens.refreshToken);
  }

}
