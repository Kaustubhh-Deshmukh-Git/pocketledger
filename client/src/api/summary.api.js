import http from './http.js';

export async function getSummary(month) {
  const params = month ? { month } : undefined;
  const res = await http.get('/summary', { params });
  return res.data.data;
}

export async function getInsights(month) {
  const params = month ? { month } : undefined;
  const res = await http.get('/summary/insights', { params });
  return res.data.data;
}
