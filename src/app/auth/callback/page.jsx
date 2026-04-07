// ============================================
// BotFlow.ai — OAuth Callback Page
// /auth/callback?accessToken=...&refreshToken=...&isNew=...
// ============================================

'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';

export default function OAuthCallbackPage() {
  const [status, setStatus] = useState('processing');
  const router = useRouter();
  const searchParams = useSearchParams();
  const { handleOAuthCallback } = useAuth();

  useEffect(() => {
    async function processCallback() {
      const accessToken = searchParams.get('accessToken');
      const refreshToken = searchParams.get('refreshToken');
      const isNew = searchParams.get('isNew');

      if (!accessToken || !refreshToken) {
        setStatus('error');
        return;
      }

      try {
        const result = await handleOAuthCallback({ accessToken, refreshToken, isNew });

        if (result.isNew) {
          // Usuario nuevo → ir al onboarding
          router.push('/onboarding');
        } else {
          // Usuario existente → ir al dashboard
          router.push('/dashboard');
        }
      } catch (err) {
        console.error('OAuth callback error:', err);
        setStatus('error');
      }
    }

    processCallback();
  }, [searchParams, handleOAuthCallback, router]);

  if (status === 'error') {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-400 text-lg mb-4">Error al iniciar sesión</p>
          <button
            onClick={() => router.push('/login')}
            className="text-[#4ade80] hover:underline"
          >
            Volver al login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 border-2 border-[#4ade80] border-t-transparent rounded-full animate-spin" />
        <p className="text-gray-400">Completando inicio de sesión...</p>
      </div>
    </div>
  );
}
