
const TOKEN_KEY = 'sweety_token';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

export const getToken = () => sessionStorage.getItem(TOKEN_KEY);
export const setToken = (token) => sessionStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => sessionStorage.removeItem(TOKEN_KEY);

let onUnauthorized = () => {};

export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

async function request(path, { method = 'GET', body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const token = getToken();

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;

  try {
    response = await fetch(`${API_BASE_URL}/api${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error(
      'Cannot reach the server. Please check that the API is running.'
    );
  }

  if (response.status === 204) return null;

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401 && token) {
      onUnauthorized();
    }

    const error = new Error(
      data.message || 'Something went wrong. Please try again.'
    );

    error.status = response.status;
    error.details = data.errors || {};

    throw error;
  }

  return data;
}

export const api = {
  register: (body) =>
    request('/auth/register', { method: 'POST', body }),

  registerDoctor: (body) =>
    request('/auth/register-doctor', { method: 'POST', body }),

  login: (body, role) =>
  request(`/auth/login/${encodeURIComponent(role)}`, {
    method: 'POST',
    body,
  }),

  me: () => request('/auth/me'),
  adminDoctors: (status = 'pending') => request(`/admin/doctors?status=${encodeURIComponent(status)}`),
  reviewDoctor: (doctorId, action, note = '') => request(`/admin/doctors/${doctorId}/review`, { method: 'POST', body: { action, note } }),

  createReading: (body) =>
    request('/readings', { method: 'POST', body }),

  updateReading: (id, body) =>
    request(`/readings/${id}`, { method: 'PUT', body }),

  deleteReading: (id) =>
    request(`/readings/${id}`, { method: 'DELETE' }),

  report: (type, date) =>
    request(`/reports/${type}?date=${encodeURIComponent(date)}`),

  doctorPatients: () => request('/doctor/patients'),
  doctorProfile: () => request('/doctor/profile'),
  updateDoctorProfile: (body) => request('/doctor/profile', { method: 'PUT', body }),
  doctorRequests: () => request('/doctor/requests'),
  respondDoctorRequest: (requestId, action) => request(`/doctor/requests/${requestId}/respond`, { method: 'POST', body: { action } }),
  disconnectPatient: (patientId) => request(`/doctor/patients/${patientId}/connection`, { method: 'DELETE' }),
  findDoctors: (params = {}) => { const query = new URLSearchParams(params).toString(); return request(`/connections/doctors${query ? `?${query}` : ''}`); },
  requestDoctorConnection: (doctorId, message) => request(`/connections/doctors/${doctorId}/requests`, { method: 'POST', body: { message } }),
  myDoctorRequests: () => request('/connections/requests'),
  cancelDoctorRequest: (requestId) => request(`/connections/requests/${requestId}`, { method: 'DELETE' }),
  myDoctors: () => request('/connections/my-doctors'),
  disconnectDoctor: (doctorId) => request(`/connections/my-doctors/${doctorId}`, { method: 'DELETE' }),

  doctorPatientReport: (patientId, type, date) =>
    request(`/doctor/patients/${patientId}/reports/${type}?date=${encodeURIComponent(date)}`),
};
