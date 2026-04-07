# BotFlow.ai — Frontend

Dashboard y páginas de BotFlow.ai construidas con Next.js 14 + Tailwind CSS.

## Stack

- **Framework:** Next.js 14 (App Router)
- **Styling:** Tailwind CSS
- **Auth:** JWT con refresh automático
- **State:** React Context + custom hooks

## Setup local

```bash
# 1. Instalar dependencias
npm install

# 2. Configurar variable de entorno
echo "NEXT_PUBLIC_API_URL=http://localhost:3001/api" > .env.local

# 3. Iniciar dev server
npm run dev
```

El frontend corre en `http://localhost:3000`.

## Páginas

| Ruta | Descripción |
|------|-------------|
| /login | Login con email/password + OAuth |
| /register | Registro + indicador de seguridad de password |
| /auth/callback | Callback de OAuth (Google/GitHub) |
| /onboarding | Onboarding de 5 pasos |
| /dashboard | Dashboard principal con 6 tabs |

## Deploy

Deploy en Vercel. Ver `DEPLOY_GUIDE.md` en `botflow-deploy`.
