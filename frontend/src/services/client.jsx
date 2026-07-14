// @author Nishitha Thatha Anil
// Core API client — shared by all domain API modules.

// snake_case → camelCase deep normalizer
function snakeToCamel(str) {
  return str.replace(/_([a-z])/g, (_, c) => c.toUpperCase());
}

export function deepCamel(value) {
  if (Array.isArray(value)) return value.map(deepCamel);
  if (value !== null && typeof value === 'object' && !(value instanceof Date)) {
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [snakeToCamel(k), deepCamel(v)]),
    );
  }
  return value;
}

export const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:3000';
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const REQUEST_TIMEOUT_MS = 120000;

const dispatchSessionExpired = () => {
  window.dispatchEvent(new CustomEvent('auth:session-expired'));
};

class APIClient {
  constructor(baseURL) {
    this.baseURL = baseURL;
    this._refreshing = null;
  }

  async request(endpoint, options = {}, _isRetry = false) {
    const url = `${this.baseURL}${endpoint}`;
    const token = localStorage.getItem('auth_token');
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    const signal = options.signal || controller.signal;

    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
      },
      ...options,
      signal,
    };

    try {
      const response = await fetch(url, config);

      if (response.status === 401) {
        const isAuthEndpoint =
          endpoint.includes('/auth/login') ||
          endpoint.includes('/auth/register') ||
          endpoint.includes('/auth/refresh');

        if (!isAuthEndpoint && !_isRetry) {
          const refreshed = await this._tryRefresh();
          if (refreshed) {
            clearTimeout(timeoutId);
            const { signal: _sig, ...retryOptions } = options;
            return this.request(endpoint, retryOptions, true);
          }
        }

        localStorage.removeItem('auth_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user');

        if (!isAuthEndpoint) {
          dispatchSessionExpired();
          throw new Error('Session expired. Please login again.');
        }

        const errorData = await response.json().catch(() => ({ message: 'Unauthorized' }));
        throw new Error(errorData.message || 'Invalid credentials');
      }

      if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error(error.message || error.error || `HTTP error! status: ${response.status}`);
      }

      return deepCamel(await response.json());
    } catch (error) {
      if (error.name === 'AbortError') {
        throw new Error('Request timed out. Please check your connection and try again.');
      }
      if (import.meta.env.MODE !== 'production') console.error('API request failed:', error);
      throw error;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  async _tryRefresh() {
    const refreshToken = localStorage.getItem('refresh_token');
    if (!refreshToken) return false;
    if (this._refreshing) return this._refreshing;

    this._refreshing = (async () => {
      try {
        const response = await fetch(`${this.baseURL}/auth/refresh`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refresh_token: refreshToken }),
        });
        if (!response.ok) return false;
        const data = deepCamel(await response.json());
        if (data.success && data.data?.accessToken) {
          localStorage.setItem('auth_token', data.data.accessToken);
          localStorage.setItem('refresh_token', data.data.refreshToken);
          return true;
        }
        return false;
      } catch {
        return false;
      } finally {
        this._refreshing = null;
      }
    })();

    return this._refreshing;
  }

  get(endpoint) {
    return this.request(endpoint, { method: 'GET' });
  }
  post(endpoint, data) {
    return this.request(endpoint, { method: 'POST', body: JSON.stringify(data) });
  }
  put(endpoint, data) {
    return this.request(endpoint, { method: 'PUT', body: JSON.stringify(data) });
  }
  delete(endpoint) {
    return this.request(endpoint, { method: 'DELETE' });
  }
}

export const api = new APIClient(API_URL);
export default api;
