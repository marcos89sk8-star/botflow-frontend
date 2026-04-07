// ============================================
// BotFlow.ai — Onboarding (5 pasos)
// 1. Info del negocio → crear org
// 2. Personalidad del bot
// 3. Knowledge base
// 4. Canales
// 5. Plan (mostrar trial activo)
// ============================================

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/lib/api';

const STEPS = [
  { id: 1, title: 'Tu negocio', icon: '🏪' },
  { id: 2, title: 'Personalidad', icon: '🤖' },
  { id: 3, title: 'Conocimiento', icon: '📚' },
  { id: 4, title: 'Canales', icon: '📱' },
  { id: 5, title: 'Listo', icon: '🚀' },
];

const INDUSTRIES = [
  'Gastronomía', 'Retail / Tienda', 'Servicios profesionales', 'Salud / Bienestar',
  'Educación', 'Turismo / Hotelería', 'Tecnología', 'Otro',
];

const TONES = [
  { value: 'friendly', label: 'Amigable', desc: 'Cercano y cálido, usa emojis', emoji: '😊' },
  { value: 'professional', label: 'Profesional', desc: 'Claro y conciso, sin emojis', emoji: '💼' },
  { value: 'casual', label: 'Casual', desc: 'Informal y relajado', emoji: '✌️' },
  { value: 'formal', label: 'Formal', desc: 'Respetuoso y serio', emoji: '🎩' },
];

export default function OnboardingPage() {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { user, refreshProfile } = useAuth();
  const router = useRouter();

  // Form data
  const [orgData, setOrgData] = useState({ name: '', industry: '', websiteUrl: '' });
  const [botData, setBotData] = useState({
    name: '', tone: 'friendly', welcomeMessage: '¡Hola! 👋 ¿En qué puedo ayudarte?',
    systemPrompt: '',
  });
  const [knowledgeText, setKnowledgeText] = useState('');
  const [selectedChannels, setSelectedChannels] = useState(['web_widget']);
  const [createdBotId, setCreatedBotId] = useState(null);

  async function handleNext() {
    setError(null);
    setLoading(true);

    try {
      if (step === 1) {
        // Crear organización + bot default
        const result = await api.organizations.create(orgData);
        setCreatedBotId(result.bot.id);
        // Auto-completar nombre del bot
        if (!botData.name) {
          setBotData(prev => ({ ...prev, name: `Bot de ${orgData.name}` }));
        }
      }

      if (step === 2 && createdBotId) {
        // Actualizar personalidad del bot
        await api.bots.update(createdBotId, botData);
      }

      if (step === 3 && createdBotId && knowledgeText.trim()) {
        // Crear fuente de conocimiento
        await api.knowledge.create(createdBotId, {
          type: 'text',
          title: `Info de ${orgData.name}`,
          content: knowledgeText,
        });
      }

      if (step === 5) {
        // Refrescar perfil y redirigir al dashboard
        await refreshProfile();
        router.push('/dashboard');
        return;
      }

      setStep(s => s + 1);
    } catch (err) {
      setError(err.message || 'Error inesperado');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex flex-col">
      {/* Header */}
      <header className="border-b border-white/[0.06] px-6 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#4ade80] flex items-center justify-center">
              <span className="text-[#0a0a0a] font-bold">B</span>
            </div>
            <span className="font-semibold">BotFlow.ai</span>
          </div>
          <span className="text-sm text-gray-500">Paso {step} de 5</span>
        </div>
      </header>

      {/* Progress bar */}
      <div className="max-w-3xl mx-auto w-full px-6 pt-6">
        <div className="flex items-center gap-2 mb-2">
          {STEPS.map((s) => (
            <div key={s.id} className="flex-1 flex flex-col items-center gap-1.5">
              <div className={`w-full h-1 rounded-full transition-all ${
                s.id <= step ? 'bg-[#4ade80]' : 'bg-white/[0.06]'
              }`} />
              <span className={`text-xs hidden sm:block ${
                s.id === step ? 'text-[#4ade80]' : s.id < step ? 'text-gray-400' : 'text-gray-600'
              }`}>
                {s.icon} {s.title}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 flex items-start justify-center px-6 py-10">
        <div className="w-full max-w-lg animate-fade-in" key={step}>
          {/* Step 1: Info del negocio */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-semibold mb-1">Contanos sobre tu negocio</h2>
                <p className="text-gray-500">Esta info ayuda a tu bot a representarte mejor</p>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1.5">Nombre del negocio *</label>
                  <input
                    value={orgData.name}
                    onChange={e => setOrgData({ ...orgData, name: e.target.value })}
                    placeholder="Ej: Café Aroma"
                    className="w-full h-11 px-4 rounded-xl bg-white/[0.03] border border-white/[0.06] text-white placeholder:text-gray-600 focus:border-[#4ade80]/40 transition-all outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1.5">Rubro</label>
                  <div className="grid grid-cols-2 gap-2">
                    {INDUSTRIES.map(ind => (
                      <button
                        key={ind}
                        type="button"
                        onClick={() => setOrgData({ ...orgData, industry: ind })}
                        className={`h-10 px-4 rounded-xl border text-sm text-left transition-all ${
                          orgData.industry === ind
                            ? 'border-[#4ade80]/50 bg-[#4ade80]/10 text-[#4ade80]'
                            : 'border-white/[0.06] bg-white/[0.02] text-gray-400 hover:border-white/[0.12]'
                        }`}
                      >
                        {ind}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1.5">Sitio web (opcional)</label>
                  <input
                    value={orgData.websiteUrl}
                    onChange={e => setOrgData({ ...orgData, websiteUrl: e.target.value })}
                    placeholder="https://tunegocio.com"
                    className="w-full h-11 px-4 rounded-xl bg-white/[0.03] border border-white/[0.06] text-white placeholder:text-gray-600 focus:border-[#4ade80]/40 transition-all outline-none text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Personalidad del bot */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-semibold mb-1">Personalizá tu bot</h2>
                <p className="text-gray-500">Definí cómo se presenta y comunica</p>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1.5">Nombre del bot</label>
                  <input
                    value={botData.name}
                    onChange={e => setBotData({ ...botData, name: e.target.value })}
                    placeholder="Ej: AromaBot"
                    className="w-full h-11 px-4 rounded-xl bg-white/[0.03] border border-white/[0.06] text-white placeholder:text-gray-600 focus:border-[#4ade80]/40 transition-all outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">Tono de comunicación</label>
                  <div className="grid grid-cols-2 gap-3">
                    {TONES.map(tone => (
                      <button
                        key={tone.value}
                        type="button"
                        onClick={() => setBotData({ ...botData, tone: tone.value })}
                        className={`p-4 rounded-xl border text-left transition-all ${
                          botData.tone === tone.value
                            ? 'border-[#4ade80]/50 bg-[#4ade80]/5'
                            : 'border-white/[0.06] bg-white/[0.02] hover:border-white/[0.12]'
                        }`}
                      >
                        <span className="text-xl mb-1 block">{tone.emoji}</span>
                        <span className={`text-sm font-medium block ${
                          botData.tone === tone.value ? 'text-[#4ade80]' : 'text-white'
                        }`}>{tone.label}</span>
                        <span className="text-xs text-gray-500">{tone.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1.5">Mensaje de bienvenida</label>
                  <textarea
                    value={botData.welcomeMessage}
                    onChange={e => setBotData({ ...botData, welcomeMessage: e.target.value })}
                    rows={2}
                    className="w-full px-4 py-3 rounded-xl bg-white/[0.03] border border-white/[0.06] text-white placeholder:text-gray-600 focus:border-[#4ade80]/40 transition-all outline-none text-sm resize-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Knowledge base */}
          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-semibold mb-1">Información de tu negocio</h2>
                <p className="text-gray-500">Pegá tu menú, horarios, precios, FAQs — todo lo que tu bot necesita saber</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1.5">
                  Información del negocio
                  <span className="text-gray-600 font-normal ml-1">(podés agregar más después)</span>
                </label>
                <textarea
                  value={knowledgeText}
                  onChange={e => setKnowledgeText(e.target.value)}
                  rows={12}
                  placeholder={`Ejemplo:\n\nHorarios: Lunes a Viernes 8:00-20:00\nDirección: Av. Córdoba 1234, CABA\n\nMenú:\n- Café espresso: $1.200\n- Cappuccino: $1.800\n- Medialunas (x3): $1.500\n\nPreguntas frecuentes:\nP: ¿Aceptan mascotas?\nR: Sí, tenemos terraza pet-friendly.`}
                  className="w-full px-4 py-3 rounded-xl bg-white/[0.03] border border-white/[0.06] text-white placeholder:text-gray-600 focus:border-[#4ade80]/40 transition-all outline-none text-sm resize-none font-mono"
                />
                <p className="text-xs text-gray-600 mt-2">
                  Tip: mientras más detallada sea la info, mejor responde tu bot
                </p>
              </div>
            </div>
          )}

          {/* Step 4: Canales */}
          {step === 4 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-semibold mb-1">¿Dónde querés tu bot?</h2>
                <p className="text-gray-500">El widget web ya viene activado. Conectá más canales cuando quieras.</p>
              </div>
              <div className="space-y-3">
                {[
                  { id: 'web_widget', label: 'Widget Web', desc: 'Botón flotante en tu sitio web', icon: '🌐', active: true },
                  { id: 'whatsapp', label: 'WhatsApp', desc: 'Respuestas automáticas via WhatsApp Business', icon: '💬', active: false },
                  { id: 'instagram', label: 'Instagram DMs', desc: 'Respondé mensajes de Instagram automáticamente', icon: '📸', active: false },
                  { id: 'telegram', label: 'Telegram', desc: 'Bot de Telegram conectado a tu negocio', icon: '✈️', active: false },
                ].map(channel => (
                  <div
                    key={channel.id}
                    className={`p-4 rounded-xl border flex items-center gap-4 transition-all ${
                      channel.active
                        ? 'border-[#4ade80]/30 bg-[#4ade80]/5'
                        : 'border-white/[0.06] bg-white/[0.02]'
                    }`}
                  >
                    <span className="text-2xl">{channel.icon}</span>
                    <div className="flex-1">
                      <p className="font-medium text-sm">{channel.label}</p>
                      <p className="text-xs text-gray-500">{channel.desc}</p>
                    </div>
                    {channel.active ? (
                      <span className="text-xs text-[#4ade80] bg-[#4ade80]/10 px-3 py-1 rounded-full">Activo</span>
                    ) : (
                      <span className="text-xs text-gray-500 bg-white/[0.04] px-3 py-1 rounded-full">Próximamente</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Step 5: Listo */}
          {step === 5 && (
            <div className="space-y-6 text-center">
              <div className="w-20 h-20 rounded-2xl bg-[#4ade80]/10 flex items-center justify-center mx-auto">
                <span className="text-4xl">🎉</span>
              </div>
              <div>
                <h2 className="text-2xl font-semibold mb-2">¡Todo listo!</h2>
                <p className="text-gray-500 max-w-sm mx-auto">
                  Tu bot <span className="text-white font-medium">{botData.name || `Bot de ${orgData.name}`}</span> está
                  configurado y listo para responder.
                </p>
              </div>
              <div className="bg-white/[0.02] border border-white/[0.06] rounded-xl p-5 text-left space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-400">Plan</span>
                  <span className="text-sm text-[#4ade80] font-medium">Trial gratuito — 14 días</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-400">Conversaciones</span>
                  <span className="text-sm text-white">100 / mes incluidas</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-400">Canal</span>
                  <span className="text-sm text-white">Widget Web</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-400">IA</span>
                  <span className="text-sm text-white">Claude Haiku</span>
                </div>
              </div>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="mt-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
              {error}
            </div>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between mt-8 pt-6 border-t border-white/[0.06]">
            {step > 1 ? (
              <button
                onClick={() => setStep(s => s - 1)}
                className="text-sm text-gray-400 hover:text-white transition-colors"
              >
                ← Atrás
              </button>
            ) : <div />}

            <button
              onClick={handleNext}
              disabled={loading || (step === 1 && !orgData.name)}
              className="h-11 px-8 rounded-xl bg-[#4ade80] hover:bg-[#22c55e] text-[#0a0a0a] font-semibold text-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {loading && (
                <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
              )}
              {step === 5 ? 'Ir al Dashboard' : step === 3 ? (knowledgeText ? 'Guardar y continuar' : 'Omitir por ahora') : 'Continuar'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
