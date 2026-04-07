// ============================================
// BotFlow.ai — API Client
// Cliente HTTP centralizado con:
// - JWT auto-refresh
// - Interceptor de errores
// - Retry automático en 401
// ============================================

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

// Storage keys
const ACCESS_TOKEN_KEY = 'bf_access_token';
const REFRESH_TOKEN_KEY = 'bf_refresh_token';

// ============================================
// Token management
// ============================================

export function getAccessToken() {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function getRefreshToken() {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function setTokens(accessToken, refreshToken) {
  localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  if (refreshToken) {
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  }
}

export function clearTokens() {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
}

// ============================================
// Refresh token logic
// ============================================

let refreshPromise = null;

async function refreshAccessToken() {
  // Si ya hay un refresh en curso, esperar ese
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    const refreshToken = getRefreshToken();
    if (!refreshToken) {
      throw new AuthError('No hay refresh token');
    }

    try {
      const response = await fetch(`${API_URL}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });

      if (!response.ok) {
        throw new AuthError('Refresh token inválido');
      }

      const data = await response.json();
      setTokens(data.accessToken, data.refreshToken);
      return data.accessToken;
    } catch (error) {
      clearTokens();
      throw error;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

// ============================================
// Core fetch wrapper
// ============================================

async function apiFetch(endpoint, options = {}, retry = true) {
  const {
    method = 'GET',
    body,
    headers = {},
    auth = true,
    raw = false, // Si true, devuelve el Response crudo
  } = options;

  const config = {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
  };

  // Agregar auth header
  if (auth) {
    const token = getAccessToken();
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
  }

  // Agregar body
  if (body) {
    config.body = typeof body === 'string' ? body : JSON.stringify(body);
  }

  const url = endpoint.startsWith('http') ? endpoint : `${API_URL}${endpoint}`;
  const response = await fetch(url, config);

  // Si es 401 y tenemos refresh token, intentar refresh
  if (response.status === 401 && retry && auth) {
    try {
      const newToken = await refreshAccessToken();
      config.headers['Authorization'] = `Bearer ${newToken}`;
      const retryResponse = await fetch(url, config);

      if (raw) return retryResponse;

      if (!retryResponse.ok) {
        const error = await retryResponse.json().catch(() => ({}));
        throw new ApiError(error.error || 'Error del servidor', retryResponse.status);
      }

      return retryResponse.json();
    } catch (refreshError) {
      // Refresh falló, limpiar tokens y redirigir a login
      clearTokens();
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('bf:auth:expired'));
      }
      throw new AuthError('Sesión expirada. Iniciá sesión de nuevo.');
    }
  }

  if (raw) return response;

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    if (response.status === 401) {
      throw new AuthError(error.error || 'No autorizado');
    }
    throw new ApiError(error.error || 'Error del servidor', response.status, error.details);
  }

  // 204 No Content
  if (response.status === 204) return null;

  return response.json();
}

// ============================================
// Error classes
// ============================================

export class ApiError extends Error {
  constructor(message, status, details) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

export class AuthError extends Error {
  constructor(message) {
    super(message);
    this.name = 'AuthError';
  }
}

// ============================================
// API Methods — Auth
// ============================================

export const auth = {
  async register({ email, password, name }) {
    const data = await apiFetch('/auth/register', {
      method: 'POST',
      body: { email, password, name },
      auth: false,
    });
    setTokens(data.accessToken, data.refreshToken);
    return data;
  },

  async login({ email, password }) {
    const data = await apiFetch('/auth/login', {
      method: 'POST',
      body: { email, password },
      auth: false,
    });
    setTokens(data.accessToken, data.refreshToken);
    return data;
  },

  async logout() {
    const refreshToken = getRefreshToken();
    try {
      await apiFetch('/auth/logout', {
        method: 'POST',
        body: { refreshToken },
      });
    } finally {
      clearTokens();
    }
  },

  async getProfile() {
    return apiFetch('/auth/me');
  },

  getGoogleAuthUrl() {
    return `${API_URL}/auth/google`;
  },

  getGitHubAuthUrl() {
    return `${API_URL}/auth/github`;
  },
};

// ============================================
// API Methods — Organizations
// ============================================

export const organizations = {
  async create(data) {
    return apiFetch('/organizations', { method: 'POST', body: data });
  },

  async getMyOrg() {
    return apiFetch('/organizations/me');
  },

  async update(data) {
    return apiFetch('/organizations/me', { method: 'PUT', body: data });
  },
};

// ============================================
// API Methods — Bots
// ============================================

export const bots = {
  async list() {
    return apiFetch('/bots');
  },

  async get(botId) {
    return apiFetch(`/bots/${botId}`);
  },

  async create(data) {
    return apiFetch('/bots', { method: 'POST', body: data });
  },

  async update(botId, data) {
    return apiFetch(`/bots/${botId}`, { method: 'PUT', body: data });
  },

  async delete(botId) {
    return apiFetch(`/bots/${botId}`, { method: 'DELETE' });
  },
};

// ============================================
// API Methods — Knowledge Base
// ============================================

export const knowledge = {
  async list(botId) {
    return apiFetch(`/bots/${botId}/knowledge`);
  },

  async create(botId, data) {
    return apiFetch(`/bots/${botId}/knowledge`, { method: 'POST', body: data });
  },

  async update(botId, sourceId, data) {
    return apiFetch(`/bots/${botId}/knowledge/${sourceId}`, { method: 'PUT', body: data });
  },

  async delete(botId, sourceId) {
    return apiFetch(`/bots/${botId}/knowledge/${sourceId}`, { method: 'DELETE' });
  },
};

// ============================================
// API Methods — Quick Replies
// ============================================

export const quickReplies = {
  async list(botId) {
    return apiFetch(`/bots/${botId}/quick-replies`);
  },

  async create(botId, data) {
    return apiFetch(`/bots/${botId}/quick-replies`, { method: 'POST', body: data });
  },

  async update(botId, replyId, data) {
    return apiFetch(`/bots/${botId}/quick-replies/${replyId}`, { method: 'PUT', body: data });
  },

  async delete(botId, replyId) {
    return apiFetch(`/bots/${botId}/quick-replies/${replyId}`, { method: 'DELETE' });
  },
};

// ============================================
// API Methods — Channels
// ============================================

export const channels = {
  async list(botId) {
    return apiFetch(`/bots/${botId}/channels`);
  },

  async connect(botId, type, config = {}) {
    return apiFetch(`/bots/${botId}/channels`, {
      method: 'POST',
      body: { type, config },
    });
  },

  async disconnect(botId, channelId) {
    return apiFetch(`/bots/${botId}/channels/${channelId}/disconnect`, { method: 'PUT' });
  },

  async delete(botId, channelId) {
    return apiFetch(`/bots/${botId}/channels/${channelId}`, { method: 'DELETE' });
  },
};

// ============================================
// API Methods — Analytics
// ============================================

export const analytics = {
  async getDashboard(botId) {
    return apiFetch(`/bots/${botId}/analytics`);
  },

  async getConversations(botId, page = 1, limit = 20) {
    return apiFetch(`/bots/${botId}/conversations?page=${page}&limit=${limit}`);
  },

  async getMessages(botId, conversationId) {
    return apiFetch(`/bots/${botId}/conversations/${conversationId}`);
  },
};

// ============================================
// API Methods — Embeddings
// ============================================

export const embeddings = {
  async reprocess(botId) {
    return apiFetch(`/bots/${botId}/embeddings/reprocess`, { method: 'POST' });
  },

  async getStats(botId) {
    return apiFetch(`/bots/${botId}/embeddings/stats`);
  },
};

// ============================================
// Default export
// ============================================

const api = {
  auth,
  organizations,
  bots,
  knowledge,
  quickReplies,
  channels,
  analytics,
  embeddings,
};

export default api;
