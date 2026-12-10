import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001',
  timeout: 8000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getErrorMessage = (error, fallback = 'Something went wrong.') => {
  if (error?.response) {
    return `Request failed (${error.response.status}): ${error.response.statusText || fallback}`;
  }
  if (error?.request) {
    return 'Cannot reach the API server. Make sure json-server is running on port 3001.';
  }
  return error?.message || fallback;
};

export default apiClient;
