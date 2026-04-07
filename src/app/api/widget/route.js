// ============================================
// BotFlow.ai — Widget API Route
// Sirve el widget.js desde el mismo dominio de Vercel
// para evitar problemas de CORS
// GET /api/widget → widget.js
// ============================================

import { readFileSync } from 'fs';
import { join } from 'path';

let widgetCode = null;

export async function GET() {
  // Cache del widget en memoria
  if (!widgetCode) {
    try {
      widgetCode = readFileSync(
        join(process.cwd(), 'src/components/widget/widget.js'),
        'utf-8'
      );
    } catch {
      return new Response('Widget not found', { status: 404 });
    }
  }

  return new Response(widgetCode, {
    headers: {
      'Content-Type': 'application/javascript',
      'Cache-Control': 'public, max-age=3600, s-maxage=86400',
      'Access-Control-Allow-Origin': '*',
    },
  });
}
