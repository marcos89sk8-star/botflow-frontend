// ============================================
// BotFlow.ai — Home redirect
// Si está logueado → dashboard
// Si no → login
// ============================================

import { redirect } from 'next/navigation';

export default function Home() {
  redirect('/login');
}
