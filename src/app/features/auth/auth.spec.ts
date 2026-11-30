import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, UrlTree } from '@angular/router';
import { APP_CONFIG, APP_CONFIG_VALUE } from '../../config/app-config';
import { StorageService } from '../../services/storage.service';
import { authGuard } from './auth.guard';
import { authInterceptor } from './auth.interceptor';
import { AuthService } from './auth.service';
import { IAuthUser } from './models/auth';

const user: IAuthUser = {
  id: 1,
  username: 'emilys',
  email: 'e@x.com',
  firstName: 'Emily',
  lastName: 'Johnson',
  image: '',
  role: 'admin',
};

describe('auth feature', () => {
  let controller: HttpTestingController;
  let auth: AuthService;
  let http: HttpClient;
  let router: Router;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        { provide: APP_CONFIG, useValue: { ...APP_CONFIG_VALUE, sessionTimeout: 45 } },
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    controller = TestBed.inject(HttpTestingController);
    auth = TestBed.inject(AuthService);
    http = TestBed.inject(HttpClient);
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
  });

  afterEach(() => {
    controller.verify();
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('login saves tokens and loads the current user', () => {
    let result: IAuthUser | undefined;
    auth.login({ username: 'emilys', password: 'pass' }).subscribe((value) => (result = value));

    const loginRequest = controller.expectOne('https://dummyjson.com/auth/login');
    expect(loginRequest.request.body.expiresInMins).toBe(45);
    loginRequest.flush({
      accessToken: 'access-1',
      refreshToken: 'refresh-1',
      id: 1,
      username: 'emilys',
    });
    const me = controller.expectOne('https://dummyjson.com/auth/me');
    expect(me.request.headers.get('Authorization')).toBe('Bearer access-1');
    me.flush(user);

    expect(result).toEqual(user);
    expect(auth.isAuthenticated).toBe(true);
    expect(TestBed.inject(StorageService).getItem('accessToken')).toBe('access-1');
    expect(TestBed.inject(StorageService).getItem('lastLoginDate')).not.toBeNull();
  });

  it('logout clears tokens and user and goes to /login', () => {
    TestBed.inject(StorageService).setItem('accessToken', 'a');
    TestBed.inject(StorageService).setItem('refreshToken', 'r');

    auth.logout();

    expect(auth.accessToken).toBeNull();
    expect(auth.refreshToken).toBeNull();
    expect(auth.isAuthenticated).toBe(false);
    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  });

  it('restoreSession does nothing without a token and loads the user with a token', () => {
    let finished = false;
    auth.restoreSession().subscribe(() => (finished = true));
    expect(finished).toBe(true);
    expect(auth.isAuthenticated).toBe(false);

    TestBed.inject(StorageService).setItem('accessToken', 'saved');
    auth.restoreSession().subscribe();
    controller.expectOne('https://dummyjson.com/auth/me').flush(user);
    expect(auth.user).toEqual(user);
  });

  it('authGuard redirects guests to /login and lets users in', () => {
    const guestResult = TestBed.runInInjectionContext(() => authGuard({} as never, {} as never));
    expect(guestResult).toBeInstanceOf(UrlTree);
    expect(router.serializeUrl(guestResult as UrlTree)).toBe('/login');

    TestBed.inject(StorageService).setItem('accessToken', 't');
    auth.restoreSession().subscribe();
    controller.expectOne('https://dummyjson.com/auth/me').flush(user);

    expect(TestBed.runInInjectionContext(() => authGuard({} as never, {} as never))).toBe(true);
  });

  it('interceptor adds the token only to the API host', () => {
    TestBed.inject(StorageService).setItem('accessToken', 'secret');

    http.get('https://dummyjson.com/posts').subscribe();
    http.get('https://jsonplaceholder.typicode.com/users').subscribe();

    expect(
      controller.expectOne('https://dummyjson.com/posts').request.headers.get('Authorization'),
    ).toBe('Bearer secret');
    expect(
      controller
        .expectOne('https://jsonplaceholder.typicode.com/users')
        .request.headers.has('Authorization'),
    ).toBe(false);
  });

  it('on 401 refreshes the token and repeats the request', () => {
    const storage = TestBed.inject(StorageService);
    storage.setItem('accessToken', 'old');
    storage.setItem('refreshToken', 'refresh-old');
    let result: unknown;

    http.get('https://dummyjson.com/posts').subscribe((value) => (result = value));
    controller
      .expectOne('https://dummyjson.com/posts')
      .flush('expired', { status: 401, statusText: 'Unauthorized' });

    const refresh = controller.expectOne('https://dummyjson.com/auth/refresh');
    expect(refresh.request.body.refreshToken).toBe('refresh-old');
    expect(refresh.request.body.expiresInMins).toBe(45);
    refresh.flush({ accessToken: 'new', refreshToken: 'refresh-new' });

    const retry = controller.expectOne('https://dummyjson.com/posts');
    expect(retry.request.headers.get('Authorization')).toBe('Bearer new');
    retry.flush({ ok: true });

    expect(result).toEqual({ ok: true });
    expect(storage.getItem('accessToken')).toBe('new');
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('logs out when the refresh fails', () => {
    const storage = TestBed.inject(StorageService);
    storage.setItem('accessToken', 'old');
    storage.setItem('refreshToken', 'refresh-old');
    let failed = false;

    http.get('https://dummyjson.com/posts').subscribe({ error: () => (failed = true) });
    controller
      .expectOne('https://dummyjson.com/posts')
      .flush('expired', { status: 401, statusText: 'Unauthorized' });
    controller
      .expectOne('https://dummyjson.com/auth/refresh')
      .flush('bad', { status: 401, statusText: 'Unauthorized' });

    expect(failed).toBe(true);
    expect(auth.accessToken).toBeNull();
    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  });
});
