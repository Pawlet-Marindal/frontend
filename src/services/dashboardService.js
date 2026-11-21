import api, { unwrap } from './api';
import { analyticsService } from './analyticsService';

export const dashboardService = {
  async summary(month) {
    return unwrap(await api.get('/dashboard/summary', { params: { month } })).data;
  },
  async trend(month) {
    return unwrap(await api.get('/dashboard/trend', { params: { month } })).data;
  },
  /** Output Data Science (insight & rekomendasi) via analyticsService */
  async insights(month) {
    return analyticsService.insights(month);
  },
  async report(month) {
    return unwrap(await api.get('/dashboard/report', { params: { month } })).data;
  },
};

export default dashboardService;
