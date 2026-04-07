// ============================================
// BotFlow.ai — Protected Route
// Wrapper que redirige a login si no hay sesión
// ============================================

'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';

export default function ProtectedRoute({ children, requireOrg = false }) {
  const { isAuthenticated, hasOrganization, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    if (!isAuthenticated) {
      router.push('/login');
      return;
    }

    if (requireOrg && !hasOrganization) {
      router.push('/onboarding');
    }
  }, [isAuthenticated, hasOrganization, loading, requireOrg, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-2 border-[#4ade80] border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-400 text-sm">Cargando...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) return null;
  if (requireOrg && !hasOrganization) return null;

  return children;
}
