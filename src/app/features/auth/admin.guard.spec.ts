import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, UrlTree } from '@angular/router';
import { APP_CONFIG, APP_CONFIG_VALUE } from '../../config/app-config';
import { MessageService } from '../../services/message.service';
import { StorageService } from '../../services/storage.service';
import { adminGuard } from './admin.guard';
import { AuthService } from './auth.service';
import { IAuthUser } from './models/auth';

describe('adminGuard', () => {
  const createUser = (role: string): IAuthUser => ({
    id: 1,
    username: 'user',
    email: 'u@x.com',
    firstName: 'A',
    lastName: 'B',
    image: '',
    role,
  });

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        { provide: APP_CONFIG, useValue: APP_CONFIG_VALUE },
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
  });

  afterEach(() => {
    TestBed.inject(MessageService).ngOnDestroy();
    localStorage.clear();
    vi.restoreAllMocks();
  });

  const setUser = (user: IAuthUser | null): void => {
    const auth = TestBed.inject(AuthService);
    if (user === null) {
      TestBed.inject(StorageService).removeItem('accessToken');
      auth.logout();
      return;
    }
    TestBed.inject(StorageService).setItem('accessToken', 'token');
    auth.restoreSession().subscribe();
    TestBed.inject(HttpTestingController).expectOne('https://dummyjson.com/auth/me').flush(user);
  };
  const runGuard = () => TestBed.runInInjectionContext(() => adminGuard({} as never, {} as never));

  it('lets an admin in', () => {
    setUser(createUser('admin'));
    expect(runGuard()).toBe(true);
    expect(TestBed.inject(MessageService).messages.length).toBe(0);
  });

  it('redirects a regular user to the home page with a warning', () => {
    setUser(createUser('user'));
    const result = runGuard();

    expect(result).toBeInstanceOf(UrlTree);
    expect(TestBed.inject(Router).serializeUrl(result as UrlTree)).toBe('/');
    expect(TestBed.inject(MessageService).messages.length).toBe(1);
  });

  it('redirects a moderator and a guest to the home page', () => {
    setUser(createUser('moderator'));
    expect(runGuard()).toBeInstanceOf(UrlTree);

    setUser(null);
    expect(runGuard()).toBeInstanceOf(UrlTree);
  });
});
