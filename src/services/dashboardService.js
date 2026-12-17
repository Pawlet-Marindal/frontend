import api, { unwrap } from './api';
import { analyticsService } from './analyticsService';

const monthParams = (month) => (month ? { month } : {});

export const dashboardService = {
  async summary(month) {
    return unwrap(await api.get('/dashboard/summary', { params: monthParams(month) })).data;
  },
  async trend(month) {
    return unwrap(await api.get('/dashboard/trend', { params: monthParams(month) })).data;
  },
  /** Output Data Science (insight & rekomendasi) via analyticsService */
  async insights(month) {
    return analyticsService.insights(month);
  },
  async report(month) {
    return unwrap(await api.get('/dashboard/report', { params: monthParams(month) })).data;
  },
};

export default dashboardService;
