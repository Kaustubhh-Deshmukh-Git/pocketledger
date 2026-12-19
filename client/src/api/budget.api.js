import http from './http.js';

export async function getBudget() {
  const res = await http.get('/budget');
  return res.data.data;
}

export async function saveBudget(payload) {
  const res = await http.put('/budget', payload);
  return res.data.data;
}
