import ApiClient from './apiClient';
import type { Id } from '../../domain/models/common';
import type { DashboardResponse } from '../../domain/models/dashboard';

export const dashboardService = {
  obter: (congregacaoId?: Id) => ApiClient.get<DashboardResponse>('/dashboard', { query: { congregacaoId } }),
};
