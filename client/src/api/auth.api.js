import http from './http.js';

export async function registerRequest(payload) {
  const res = await http.post('/auth/register', payload);
  return res.data.data;
}

export async function loginRequest(payload) {
  const res = await http.post('/auth/login', payload);
  return res.data.data;
}

export async function getMeRequest() {
  const res = await http.get('/auth/me');
  return res.data.data;
}

export async function logoutRequest() {
  const res = await http.post('/auth/logout');
  return res.data.data;
}
