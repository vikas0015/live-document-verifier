import axios from 'axios';

const API = '/api';

export const verifyDocument = async ({ front, back, live, type }) => {
  const fd = new FormData();
  fd.append('document_file', front);
  fd.append('document_type', type);
  if (back) fd.append('document_back_file', back);
  if (live) fd.append('live_capture_file', live, 'live_capture.jpg');
  const { data } = await axios.post(`${API}/documents/verify`, fd, { timeout: 180000 });
  return data;
};

export const fetchAudit = async ({ page = 1, limit = 12, documentType, prediction }) => {
  const params = { page, limit };
  if (documentType) params.document_type = documentType;
  if (prediction) params.prediction = prediction;
  const { data } = await axios.get(`${API}/audit`, { params });
  return data;
};

export const fetchRecord = async (id) => (await axios.get(`${API}/audit/${id}`)).data;

export const pingBackend = async () => {
  try { await axios.get(`${API}/health`, { timeout: 3000 }); return true; } catch { return false; }
};

export const errorMessage = (e) =>
  e?.response?.data?.detail
    ? (typeof e.response.data.detail === 'string' ? e.response.data.detail : JSON.stringify(e.response.data.detail))
    : e?.code === 'ERR_NETWORK' ? 'Cannot reach the VeriGate API. Is the backend running on port 8000?'
    : e?.message || 'Unexpected error';
