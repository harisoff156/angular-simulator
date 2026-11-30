import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { APP_CONFIG, APP_CONFIG_VALUE } from '../config/app-config';
import { MessageService } from '../services/message.service';
import { errorInterceptor } from './error.interceptor';
import { loggingInterceptor } from './logging.interceptor';

describe('HTTP interceptors', () => {
  let http: HttpClient;
  let controller: HttpTestingController;
  let messageService: MessageService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: APP_CONFIG, useValue: APP_CONFIG_VALUE },
        provideHttpClient(withInterceptors([loggingInterceptor, errorInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    controller = TestBed.inject(HttpTestingController);
    messageService = TestBed.inject(MessageService);
  });

  afterEach(() => {
    controller.verify();
    messageService.ngOnDestroy();
    vi.restoreAllMocks();
  });

  it('logs method, url, status and time for a successful request', () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    let result: unknown;

    http.get('/api/items').subscribe((value) => (result = value));
    controller.expectOne('/api/items').flush({ ok: true });

    expect(result).toEqual({ ok: true });
    expect(log).toHaveBeenCalledTimes(1);
    const text = String(log.mock.calls[0][0]);
    expect(text).toContain('GET');
    expect(text).toContain('/api/items');
    expect(text).toContain('200');
    expect(text).toContain('мс');
  });

  it('does not log requests when logs are disabled', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        { provide: APP_CONFIG, useValue: { ...APP_CONFIG_VALUE, enableLogs: false } },
        provideHttpClient(withInterceptors([loggingInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    const log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const quietHttp = TestBed.inject(HttpClient);
    const quietController = TestBed.inject(HttpTestingController);

    quietHttp.get('/api/items').subscribe();
    quietController.expectOne('/api/items').flush({ ok: true });

    expect(log).not.toHaveBeenCalled();
    quietController.verify();
  });

  it('logs an error and passes it to the subscriber', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    let status = 0;

    http.post('/api/items', {}).subscribe({ error: (e) => (status = e.status) });
    controller.expectOne('/api/items').flush('fail', { status: 404, statusText: 'Not Found' });

    expect(status).toBe(404);
    expect(String(error.mock.calls[0][0])).toContain('POST');
    expect(String(error.mock.calls[0][0])).toContain('404');
  });

  it('shows a message for 5xx errors once and rethrows the error', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    let status = 0;

    http.get('/api/items').subscribe({ error: (e) => (status = e.status) });
    controller.expectOne('/api/items').flush('fail', { status: 500, statusText: 'Server Error' });

    expect(status).toBe(500);
    expect(messageService.messages.length).toBe(1);
    expect(messageService.messages[0].text).toContain('500');
  });

  it('does not show a message for client errors', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    http.get('/api/items').subscribe({ error: () => undefined });
    controller.expectOne('/api/items').flush('nope', { status: 400, statusText: 'Bad Request' });

    expect(messageService.messages.length).toBe(0);
  });
});
