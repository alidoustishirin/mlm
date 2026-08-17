import type { PeriodScope, MonthlyPeriodScope } from './network';

export type KpiScope = { userId: string };
export type KpiPeriod = PeriodScope | MonthlyPeriodScope;

export interface ApiError {
  code: 'network_error' | 'not_found' | 'unknown';
  message: string;
}

export class MockApiError extends Error implements ApiError {
  code: ApiError['code'];
  constructor(code: ApiError['code'], message: string) {
    super(message);
    this.code = code;
  }
}
