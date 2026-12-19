import http from './http.js';

export async function listEntries(params = {}) {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== '' && value !== null && value !== undefined)
  );
  const res = await http.get('/entries', { params: cleanParams });
  return res.data.data;
}

export async function getEntry(id) {
  const res = await http.get(`/entries/${id}`);
  return res.data.data;
}

export async function createEntry(payload) {
  const res = await http.post('/entries', payload);
  return res.data.data;
}

export async function updateEntry(id, payload) {
  const res = await http.put(`/entries/${id}`, payload);
  return res.data.data;
}

export async function deleteEntry(id) {
  const res = await http.delete(`/entries/${id}`);
  return res.data.data;
}
