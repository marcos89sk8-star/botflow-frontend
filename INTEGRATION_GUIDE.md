# BotFlow.ai — Guía de integración Frontend ↔ Backend

## Setup rápido

```bash
# .env.local del frontend (Next.js)
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

## Layout principal (app/layout.jsx)

```jsx
import { AuthProvider } from '@/contexts/AuthContext';

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
```

## Página de Login (app/login/page.jsx)

```jsx
'use client';
import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login, error } = useAuth();
  const router = useRouter();

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      await login({ email, password });
      router.push('/dashboard');
    } catch (err) {
      // error ya se muestra via useAuth
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <input value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" />
      <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Contraseña" />
      {error && <p className="text-red-400">{error}</p>}
      <button type="submit">Ingresar</button>

      {/* OAuth buttons */}
      <a href={api.auth.getGoogleAuthUrl()}>Continuar con Google</a>
      <a href={api.auth.getGitHubAuthUrl()}>Continuar con GitHub</a>
    </form>
  );
}
```

## Dashboard (app/dashboard/page.jsx)

```jsx
'use client';
import { useEffect } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuth } from '@/contexts/AuthContext';
import { useBots, useAnalytics } from '@/hooks';

function DashboardContent() {
  const { user, organization, planName } = useAuth();
  const { bots, selectedBot, fetchBots, loading } = useBots();
  const { stats, fetchStats } = useAnalytics(selectedBot?.id);

  useEffect(() => { fetchBots(); }, []);

  return (
    <div>
      <h1>Hola {user.name}!</h1>
      <p>Org: {organization?.name} | Plan: {planName}</p>

      {stats && (
        <div>
          <p>Conversaciones este mes: {stats.conversations.thisMonth}</p>
          <p>Crecimiento: {stats.conversations.growthPercent}%</p>
          <p>Tiempo de respuesta: {stats.avgResponseTimeMs}ms</p>
        </div>
      )}

      <h2>Mis bots</h2>
      {bots.map(bot => (
        <div key={bot.id}>
          <h3>{bot.name} ({bot.bot_id})</h3>
          <p>Canales activos: {bot.active_channels}</p>
        </div>
      ))}
    </div>
  );
}

export default function DashboardPage() {
  return (
    <ProtectedRoute requireOrg>
      <DashboardContent />
    </ProtectedRoute>
  );
}
```

## Configuración del Bot (app/dashboard/bot/page.jsx)

```jsx
'use client';
import { useBots, useKnowledge, useQuickReplies, useChannels, useChat } from '@/hooks';

function BotConfigContent() {
  const { selectedBot, updateBot } = useBots();
  const { sources, createSource, deleteSource } = useKnowledge(selectedBot?.id);
  const { replies, createReply, deleteReply } = useQuickReplies(selectedBot?.id);
  const { channels, connectChannel, disconnectChannel } = useChannels(selectedBot?.id);

  // Preview del chat en vivo
  const { messages, isTyping, sendMessage, resetChat } = useChat(selectedBot?.bot_id);

  // Actualizar personalidad del bot
  async function handleUpdatePersonality(e) {
    e.preventDefault();
    const form = new FormData(e.target);
    await updateBot(selectedBot.id, {
      name: form.get('name'),
      tone: form.get('tone'),
      welcomeMessage: form.get('welcomeMessage'),
      systemPrompt: form.get('systemPrompt'),
    });
  }

  // Agregar fuente de conocimiento
  async function handleAddSource() {
    await createSource({
      type: 'text',
      title: 'Nueva fuente',
      content: 'Contenido de ejemplo...',
    });
  }

  // Agregar quick reply
  async function handleAddReply() {
    await createReply({
      triggerText: 'horarios',
      responseText: 'Nuestros horarios son...',
    });
  }

  // Conectar WhatsApp
  async function handleConnectWhatsApp(phone) {
    await connectChannel('whatsapp', { twilioPhone: phone });
  }

  return (
    <div>
      {/* Formularios y UI del dashboard usando los hooks */}
    </div>
  );
}
```

## Widget embebible — Integración en web del cliente

```html
<!-- Pegar antes de </body> en la web del negocio -->
<script
  src="https://cdn.botflow.ai/widget.js"
  data-bot-id="bf_aroma01"
></script>
```

Con `data-api-url` opcional para desarrollo:

```html
<script
  src="http://localhost:3000/widget.js"
  data-bot-id="bf_aroma01"
  data-api-url="http://localhost:3001/api"
></script>
```

## Flujo completo de datos

```
Usuario → Next.js Frontend → API Client (lib/api.js)
                                 ↓
                     JWT auto-refresh si 401
                                 ↓
                     Fastify Backend (API Gateway)
                                 ↓
                     Services (auth, bot, chat, etc.)
                                 ↓
                     PostgreSQL + pgvector + Claude API

Widget (web cliente) → Gateway /widget/:botId/message
                                 ↓
                     Chat Engine → Quick Reply check
                                 ↓
                     Voyage AI (embedding del query)
                                 ↓
                     pgvector (búsqueda semántica)
                                 ↓
                     Claude Haiku (genera respuesta)
                                 ↓
                     Respuesta JSON → Widget muestra
```
