import axios from 'axios';

const normalizeBaseUrl = (rawUrl) => {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) {
    return import.meta.env.DEV ? 'http://localhost:3001' : '';
  }
  if (trimmed === '/') {
    return '/';
  }
  const withoutTrailingSlash = trimmed.replace(/\/+$/, '');
  return /^https?:\/\//i.test(withoutTrailingSlash)
    ? withoutTrailingSlash
    : `https://${withoutTrailingSlash}`;
};

const apiClient = axios.create({
  baseURL: normalizeBaseUrl(import.meta.env.VITE_API_URL),
  // Allow enough time for Render free-tier cold starts (~30-50s)
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getErrorMessage = (error, fallback = 'Something went wrong.') => {
  if (error?.response) {
    return `Request failed (${error.response.status}): ${error.response.statusText || fallback}`;
  }
  if (error?.request) {
    return import.meta.env.DEV && !import.meta.env.VITE_API_URL
      ? 'Cannot reach the API server. Make sure json-server is running on port 3001.'
      : 'Cannot reach the API server. If it is waking up from sleep, please retry in a few seconds.';
  }
  return error?.message || fallback;
};

export default apiClient;
