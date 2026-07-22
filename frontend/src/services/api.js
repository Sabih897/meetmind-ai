import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1',
  // Required so the browser sends/receives the httpOnly refreshToken cookie.
  withCredentials: true,
});

// The access token lives only in memory (a module-level variable), never
// in localStorage/sessionStorage - that keeps it out of reach of an XSS
// payload that scans browser storage. It's lost on page refresh, which is
// why AuthContext calls /auth/refresh once on app load to get a new one.
let accessToken = null;
let onTokenRefreshed = null;

export const setAccessToken = (token) => {
  accessToken = token;
};

export const getAccessToken = () => accessToken;

export const setOnTokenRefreshed = (callback) => {
  onTokenRefreshed = callback;
};

api.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

// If multiple requests fail with 401 at the same time (e.g. a page that
// fires several API calls at once), we only want ONE refresh call - the
// rest should queue and wait for it, then retry with the new token.
let isRefreshing = false;
let pendingQueue = [];

const flushQueue = (error, token = null) => {
  pendingQueue.forEach(({ resolve, reject }) => {
    if (error) reject(error);
    else resolve(token);
  });
  pendingQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;

    const isAuthEndpoint =
      originalRequest?.url?.includes('/auth/login') ||
      originalRequest?.url?.includes('/auth/signup') ||
      originalRequest?.url?.includes('/auth/refresh');

    if (status === 401 && !originalRequest._retry && !isAuthEndpoint) {
      if (isRefreshing) {
        // Wait for the in-flight refresh to finish, then retry with its token.
        return new Promise((resolve, reject) => {
          pendingQueue.push({ resolve, reject });
        }).then((newToken) => {
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return api(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const { data } = await api.post('/auth/refresh');
        const newToken = data.data.accessToken;

        setAccessToken(newToken);
        if (onTokenRefreshed) onTokenRefreshed(data.data.user);
        flushQueue(null, newToken);

        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        flushQueue(refreshError, null);
        setAccessToken(null);
        if (onTokenRefreshed) onTokenRefreshed(null);
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default api;
