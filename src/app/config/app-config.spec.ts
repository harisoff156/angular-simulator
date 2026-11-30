import { DATE_PIPE_DEFAULT_OPTIONS, DatePipe } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { APP_CONFIG, APP_CONFIG_VALUE, DATE_FORMAT } from './app-config';

describe('app config tokens', () => {
  const date = new Date(2023, 3, 1, 9, 5);

  const createPipe = (dateFormat: string): DatePipe => {
    TestBed.configureTestingModule({
      providers: [DatePipe, { provide: DATE_PIPE_DEFAULT_OPTIONS, useValue: { dateFormat } }],
    });
    return TestBed.inject(DatePipe);
  };

  it('formats dates with the format from DATE_PIPE_DEFAULT_OPTIONS', () => {
    expect(createPipe(DATE_FORMAT).transform(date)).toBe('01.04.2023 09:05');
  });

  it('follows the format when the token value changes', () => {
    expect(createPipe('yyyy/MM/dd HH:mm').transform(date)).toBe('2023/04/01 09:05');
  });

  it('formats ISO strings the same way as Date objects', () => {
    expect(createPipe(DATE_FORMAT).transform('2023-04-01T09:05:00')).toBe('01.04.2023 09:05');
  });

  it('provides the app config through APP_CONFIG', () => {
    TestBed.configureTestingModule({
      providers: [{ provide: APP_CONFIG, useValue: APP_CONFIG_VALUE }],
    });
    expect(TestBed.inject(APP_CONFIG).sessionTimeout).toBe(30);
  });
});
