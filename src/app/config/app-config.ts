import { InjectionToken } from '@angular/core';

export interface IAppConfig {
  companyName: string;
  enableLogs: boolean;
  enableNotifications: boolean;
  enableTheming: boolean;
  sessionTimeout: number;
}

export const APP_CONFIG = new InjectionToken<IAppConfig>('APP_CONFIG');

export const APP_CONFIG_VALUE: IAppConfig = {
  companyName: 'РумТибет',
  enableLogs: true,
  enableNotifications: true,
  enableTheming: true,
  sessionTimeout: 30,
};

export const DATE_FORMAT = 'dd.MM.yyyy HH:mm';
