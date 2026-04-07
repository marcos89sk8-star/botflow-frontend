// ============================================
// BotFlow.ai — Auth Context
// Manejo de sesión global: login, logout,
// estado del usuario, refresh automático
// ============================================

'use client';

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import api, { setTokens, clearTokens, getAccessToken, AuthError } from '@/lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [organization, setOrganization] = useState(null);
  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const router = useRouter();

  // ============================================
  // Cargar perfil al montar (si hay token)
  // ============================================
  const loadProfile = useCallback(async () => {
    const token = getAccessToken();
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const profile = await api.auth.getProfile();
      setUser({
        id: profile.id,
        email: profile.email,
        name: profile.name,
        avatarUrl: profile.avatarUrl,
        emailVerified: profile.emailVerified,
      });
      setOrganization(profile.organization);
      setSubscription(profile.subscription);
    } catch (err) {
      // Token inválido o expirado
      clearTokens();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  // Escuchar evento de sesión expirada
  useEffect(() => {
    const handler = () => {
      setUser(null);
      setOrganization(null);
      setSubscription(null);
      router.push('/login?expired=true');
    };
    window.addEventListener('bf:auth:expired', handler);
    return () => window.removeEventListener('bf:auth:expired', handler);
  }, [router]);

  // ============================================
  // Register
  // ============================================
  const register = useCallback(async ({ email, password, name }) => {
    setError(null);
    try {
      const data = await api.auth.register({ email, password, name });
      setUser(data.user);
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, []);

  // ============================================
  // Login
  // ============================================
  const login = useCallback(async ({ email, password }) => {
    setError(null);
    try {
      const data = await api.auth.login({ email, password });
      setUser(data.user);
      // Cargar perfil completo (con org y plan)
      await loadProfile();
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, [loadProfile]);

  // ============================================
  // OAuth callback handler
  // ============================================
  const handleOAuthCallback = useCallback(async ({ accessToken, refreshToken, isNew }) => {
    setTokens(accessToken, refreshToken);
    await loadProfile();
    return { isNew: isNew === 'true' };
  }, [loadProfile]);

  // ============================================
  // Logout
  // ============================================
  const logout = useCallback(async () => {
    try {
      await api.auth.logout();
    } catch {
      // Ignorar errores del logout
    }
    setUser(null);
    setOrganization(null);
    setSubscription(null);
    router.push('/login');
  }, [router]);

  // ============================================
  // Refresh profile (después de onboarding, etc.)
  // ============================================
  const refreshProfile = useCallback(async () => {
    await loadProfile();
  }, [loadProfile]);

  // ============================================
  // Helpers
  // ============================================
  const isAuthenticated = !!user;
  const hasOrganization = !!organization;
  const isTrialing = subscription?.status === 'trialing';
  const planName = subscription?.plan || 'free_trial';

  const value = {
    // Estado
    user,
    organization,
    subscription,
    loading,
    error,

    // Computed
    isAuthenticated,
    hasOrganization,
    isTrialing,
    planName,

    // Acciones
    register,
    login,
    logout,
    handleOAuthCallback,
    refreshProfile,
    clearError: () => setError(null),
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// ============================================
// Hook para usar el contexto
// ============================================

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de un AuthProvider');
  }
  return context;
}

export default AuthContext;
