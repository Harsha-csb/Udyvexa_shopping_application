import axios from 'axios';

// Production builds call the same-origin "/api" path, which Vercel rewrites to
// the Render backend. Local development talks to the backend on localhost.
const apiBaseUrl =
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.PROD ? '/api' : 'http://localhost:8080/api');

const api = axios.create({
  baseURL: apiBaseUrl,
  withCredentials: true,
  withXSRFToken: true,
  xsrfCookieName: 'XSRF-TOKEN',
  xsrfHeaderName: 'X-XSRF-TOKEN',
  headers: {
    'Content-Type': 'application/json',
  },
});

let csrfToken;

api.interceptors.response.use((response) => {
  if (response.config.url?.endsWith('/auth/csrf')) {
    csrfToken = response.data.token;
  }
  return response;
});

api.interceptors.request.use(async (config) => {
  if (['post', 'put', 'patch', 'delete'].includes(config.method?.toLowerCase())) {
    if (!csrfToken) {
      await api.get('/auth/csrf');
    }
    config.headers['X-XSRF-TOKEN'] = csrfToken;
  }
  return config;
});

export default api;
