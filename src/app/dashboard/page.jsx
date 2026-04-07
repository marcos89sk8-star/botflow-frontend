// ============================================
// BotFlow.ai — Dashboard Principal
// Layout con sidebar + contenido dinámico
// ============================================

'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuth } from '@/contexts/AuthContext';
import { useBots, useKnowledge, useQuickReplies, useChannels, useAnalytics, useChat } from '@/hooks';

// Icons como componentes simples
const Icons = {
  Home: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.25 12l8.954-8.955a1.126 1.126 0 011.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25"/></svg>,
  Bot: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z"/></svg>,
  Book: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25"/></svg>,
  Chat: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z"/></svg>,
  Channel: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7.217 10.907a2.25 2.25 0 100 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186l9.566-5.314m-9.566 7.5l9.566 5.314m0 0a2.25 2.25 0 103.935 2.186 2.25 2.25 0 00-3.935-2.186zm0-12.814a2.25 2.25 0 103.933-2.185 2.25 2.25 0 00-3.933 2.185z"/></svg>,
  Chart: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z"/></svg>,
  Logout: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9"/></svg>,
};

const NAV_ITEMS = [
  { id: 'overview', label: 'Resumen', Icon: Icons.Home },
  { id: 'personality', label: 'Personalidad', Icon: Icons.Bot },
  { id: 'knowledge', label: 'Conocimiento', Icon: Icons.Book },
  { id: 'quick-replies', label: 'Respuestas', Icon: Icons.Chat },
  { id: 'channels', label: 'Canales', Icon: Icons.Channel },
  { id: 'analytics', label: 'Analytics', Icon: Icons.Chart },
];

function DashboardContent() {
  const [activeTab, setActiveTab] = useState('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, organization, subscription, logout } = useAuth();
  const { bots, selectedBot, fetchBots, updateBot } = useBots();
  const { stats, fetchStats } = useAnalytics(selectedBot?.id);
  const { sources, createSource, deleteSource } = useKnowledge(selectedBot?.id);
  const { replies, createReply, deleteReply } = useQuickReplies(selectedBot?.id);
  const { channels } = useChannels(selectedBot?.id);
  const { messages, isTyping, sendMessage, resetChat } = useChat(selectedBot?.bot_id);

  useEffect(() => { fetchBots(); }, []);

  const bot = selectedBot;

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex">
      {/* Sidebar — Desktop */}
      <aside className="hidden lg:flex w-[240px] flex-col border-r border-white/[0.06] bg-[#080808]">
        {/* Logo */}
        <div className="h-16 flex items-center gap-3 px-5 border-b border-white/[0.06]">
          <div className="w-8 h-8 rounded-lg bg-[#4ade80] flex items-center justify-center">
            <span className="text-[#0a0a0a] font-bold text-sm">B</span>
          </div>
          <span className="font-semibold text-sm">BotFlow.ai</span>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 px-3 space-y-1">
          {NAV_ITEMS.map(item => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 h-10 px-3 rounded-lg text-sm transition-all ${
                activeTab === item.id
                  ? 'bg-[#4ade80]/10 text-[#4ade80]'
                  : 'text-gray-400 hover:text-white hover:bg-white/[0.04]'
              }`}
            >
              <item.Icon />
              {item.label}
            </button>
          ))}
        </nav>

        {/* User + plan */}
        <div className="border-t border-white/[0.06] p-4 space-y-3">
          <div className="flex items-center gap-2 px-1">
            <div className="w-7 h-7 rounded-full bg-[#4ade80]/20 flex items-center justify-center text-[#4ade80] text-xs font-semibold">
              {user?.name?.charAt(0)?.toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium truncate">{user?.name}</p>
              <p className="text-[10px] text-gray-500 truncate">{organization?.name}</p>
            </div>
          </div>
          <div className="flex items-center justify-between px-1">
            <span className="text-[10px] text-[#4ade80] bg-[#4ade80]/10 px-2 py-0.5 rounded-full">
              {subscription?.plan === 'free_trial' ? 'Trial' : subscription?.plan}
            </span>
            <button onClick={logout} className="text-gray-500 hover:text-red-400 transition-colors">
              <Icons.Logout />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 h-14 bg-[#0a0a0a]/95 backdrop-blur border-b border-white/[0.06] flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[#4ade80] flex items-center justify-center">
            <span className="text-[#0a0a0a] font-bold text-xs">B</span>
          </div>
          <span className="font-semibold text-sm">BotFlow</span>
        </div>
        <span className="text-xs text-gray-500">{organization?.name}</span>
      </div>

      {/* Mobile bottom nav */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#0a0a0a]/95 backdrop-blur border-t border-white/[0.06] flex">
        {NAV_ITEMS.slice(0, 5).map(item => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`flex-1 flex flex-col items-center gap-0.5 py-2 transition-colors ${
              activeTab === item.id ? 'text-[#4ade80]' : 'text-gray-500'
            }`}
          >
            <item.Icon />
            <span className="text-[10px]">{item.label}</span>
          </button>
        ))}
      </div>

      {/* Main content */}
      <main className="flex-1 lg:p-8 p-4 pt-[72px] pb-20 lg:pt-8 lg:pb-8 overflow-y-auto">
        <div className="max-w-5xl mx-auto">

          {/* ====== OVERVIEW ====== */}
          {activeTab === 'overview' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h1 className="text-2xl font-semibold">
                  Hola {user?.name?.split(' ')[0]} 👋
                </h1>
                <p className="text-gray-500 text-sm mt-1">
                  Resumen de <span className="text-white">{bot?.name || 'tu bot'}</span>
                </p>
              </div>

              {/* Stats cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {[
                  { label: 'Conversaciones', value: stats?.conversations?.thisMonth ?? '—', sub: stats?.conversations?.growthPercent > 0 ? `+${stats.conversations.growthPercent}%` : '', color: 'text-[#4ade80]' },
                  { label: 'Mensajes', value: stats?.messages?.thisMonth ?? '—', sub: 'este mes', color: 'text-gray-400' },
                  { label: 'Resp. promedio', value: stats?.avgResponseTimeMs ? `${(stats.avgResponseTimeMs / 1000).toFixed(1)}s` : '—', sub: 'últimos 7 días', color: 'text-gray-400' },
                  { label: 'Canales activos', value: stats?.activeChannels?.filter(c => c.status === 'connected').length ?? '—', sub: `de ${channels.length} total`, color: 'text-gray-400' },
                ].map((stat, i) => (
                  <div key={i} className={`p-4 rounded-xl bg-white/[0.02] border border-white/[0.06] animate-fade-in stagger-${i + 1}`}>
                    <p className="text-xs text-gray-500 mb-2">{stat.label}</p>
                    <p className="text-2xl font-semibold">{stat.value}</p>
                    {stat.sub && <p className={`text-xs mt-1 ${stat.color}`}>{stat.sub}</p>}
                  </div>
                ))}
              </div>

              {/* Bot ID + Widget code */}
              {bot && (
                <div className="p-5 rounded-xl bg-white/[0.02] border border-white/[0.06]">
                  <p className="text-sm font-medium mb-3">Código del widget</p>
                  <div className="bg-[#0a0a0a] rounded-lg p-4 font-mono text-xs text-gray-400 overflow-x-auto">
                    {`<script src="https://cdn.botflow.ai/widget.js" data-bot-id="${bot.bot_id}"></script>`}
                  </div>
                  <p className="text-xs text-gray-600 mt-2">Pegá este código antes de {'</body>'} en tu web</p>
                </div>
              )}
            </div>
          )}

          {/* ====== PERSONALITY ====== */}
          {activeTab === 'personality' && bot && (
            <PersonalityTab bot={bot} onUpdate={(data) => updateBot(bot.id, data)} />
          )}

          {/* ====== KNOWLEDGE ====== */}
          {activeTab === 'knowledge' && (
            <KnowledgeTab sources={sources} onCreate={createSource} onDelete={deleteSource} />
          )}

          {/* ====== QUICK REPLIES ====== */}
          {activeTab === 'quick-replies' && (
            <QuickRepliesTab replies={replies} onCreate={createReply} onDelete={deleteReply} />
          )}

          {/* ====== CHANNELS ====== */}
          {activeTab === 'channels' && (
            <ChannelsTab channels={channels} />
          )}

          {/* ====== ANALYTICS ====== */}
          {activeTab === 'analytics' && (
            <AnalyticsTab stats={stats} onRefresh={fetchStats} />
          )}
        </div>
      </main>

      {/* Chat Preview — floating */}
      {bot && activeTab !== 'analytics' && (
        <ChatPreview
          botName={bot.name}
          messages={messages}
          isTyping={isTyping}
          onSend={sendMessage}
          onReset={resetChat}
        />
      )}
    </div>
  );
}

// ============================================
// Sub-components (tabs)
// ============================================

function PersonalityTab({ bot, onUpdate }) {
  const [form, setForm] = useState({
    name: bot.name, tone: bot.tone, welcomeMessage: bot.welcome_message,
    systemPrompt: bot.system_prompt || '', widgetPrimaryColor: bot.widget_primary_color || '#4ade80',
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  async function handleSave() {
    setSaving(true);
    try {
      await onUpdate(form);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } finally { setSaving(false); }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">Personalidad del bot</h1>
          <p className="text-gray-500 text-sm">Configurá cómo se presenta y comunica tu bot</p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="h-9 px-5 rounded-lg bg-[#4ade80] hover:bg-[#22c55e] text-[#0a0a0a] font-medium text-sm transition-all disabled:opacity-50"
        >
          {saved ? '✓ Guardado' : saving ? 'Guardando...' : 'Guardar cambios'}
        </button>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1.5">Nombre del bot</label>
            <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
              className="w-full h-10 px-4 rounded-lg bg-white/[0.03] border border-white/[0.06] text-white text-sm outline-none focus:border-[#4ade80]/40" />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1.5">Tono</label>
            <select value={form.tone} onChange={e => setForm({ ...form, tone: e.target.value })}
              className="w-full h-10 px-4 rounded-lg bg-white/[0.03] border border-white/[0.06] text-white text-sm outline-none focus:border-[#4ade80]/40">
              <option value="friendly">Amigable</option>
              <option value="professional">Profesional</option>
              <option value="casual">Casual</option>
              <option value="formal">Formal</option>
            </select>
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1.5">Color del widget</label>
            <div className="flex items-center gap-3">
              <input type="color" value={form.widgetPrimaryColor}
                onChange={e => setForm({ ...form, widgetPrimaryColor: e.target.value })}
                className="w-10 h-10 rounded-lg border border-white/[0.06] cursor-pointer bg-transparent" />
              <input value={form.widgetPrimaryColor} onChange={e => setForm({ ...form, widgetPrimaryColor: e.target.value })}
                className="flex-1 h-10 px-4 rounded-lg bg-white/[0.03] border border-white/[0.06] text-white text-sm font-mono outline-none" />
            </div>
          </div>
        </div>
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1.5">Mensaje de bienvenida</label>
            <textarea value={form.welcomeMessage} onChange={e => setForm({ ...form, welcomeMessage: e.target.value })}
              rows={3} className="w-full px-4 py-3 rounded-lg bg-white/[0.03] border border-white/[0.06] text-white text-sm outline-none focus:border-[#4ade80]/40 resize-none" />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1.5">Instrucciones para la IA</label>
            <textarea value={form.systemPrompt} onChange={e => setForm({ ...form, systemPrompt: e.target.value })}
              rows={5} placeholder="Ej: Sos el asistente virtual de mi cafetería. Respondé con voseo argentino..."
              className="w-full px-4 py-3 rounded-lg bg-white/[0.03] border border-white/[0.06] text-white text-sm outline-none focus:border-[#4ade80]/40 resize-none placeholder:text-gray-600" />
          </div>
        </div>
      </div>
    </div>
  );
}

function KnowledgeTab({ sources, onCreate, onDelete }) {
  const [showForm, setShowForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleCreate() {
    if (!newTitle || !newContent) return;
    setSaving(true);
    try {
      await onCreate({ type: 'text', title: newTitle, content: newContent });
      setNewTitle(''); setNewContent(''); setShowForm(false);
    } finally { setSaving(false); }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">Base de conocimiento</h1>
          <p className="text-gray-500 text-sm">La información que tu bot usa para responder</p>
        </div>
        <button onClick={() => setShowForm(!showForm)}
          className="h-9 px-5 rounded-lg bg-[#4ade80] hover:bg-[#22c55e] text-[#0a0a0a] font-medium text-sm">
          + Agregar fuente
        </button>
      </div>

      {showForm && (
        <div className="p-5 rounded-xl border border-[#4ade80]/20 bg-[#4ade80]/5 space-y-3">
          <input value={newTitle} onChange={e => setNewTitle(e.target.value)} placeholder="Título (ej: Menú)"
            className="w-full h-10 px-4 rounded-lg bg-white/[0.05] border border-white/[0.08] text-white text-sm outline-none" />
          <textarea value={newContent} onChange={e => setNewContent(e.target.value)} rows={6}
            placeholder="Pegá el contenido acá..."
            className="w-full px-4 py-3 rounded-lg bg-white/[0.05] border border-white/[0.08] text-white text-sm outline-none resize-none font-mono" />
          <div className="flex gap-2">
            <button onClick={handleCreate} disabled={saving || !newTitle || !newContent}
              className="h-9 px-5 rounded-lg bg-[#4ade80] text-[#0a0a0a] font-medium text-sm disabled:opacity-40">
              {saving ? 'Guardando...' : 'Guardar'}
            </button>
            <button onClick={() => setShowForm(false)} className="h-9 px-4 rounded-lg text-gray-400 text-sm hover:text-white">
              Cancelar
            </button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {sources.length === 0 && !showForm && (
          <div className="text-center py-12 text-gray-500">
            <p className="text-lg mb-1">Sin fuentes de conocimiento</p>
            <p className="text-sm">Agregá información sobre tu negocio para que el bot pueda responder</p>
          </div>
        )}
        {sources.map(source => (
          <div key={source.id} className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.06] flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs px-2 py-0.5 rounded bg-white/[0.06] text-gray-400">{source.type}</span>
                <h3 className="text-sm font-medium truncate">{source.title}</h3>
              </div>
              <p className="text-xs text-gray-500 truncate">{source.content?.substring(0, 120)}...</p>
              <div className="flex items-center gap-3 mt-2 text-[10px] text-gray-600">
                <span>{source.chunk_count} chunks</span>
                <span>{source.is_processed ? '✓ Procesado' : '⏳ Pendiente'}</span>
              </div>
            </div>
            <button onClick={() => onDelete(source.id)}
              className="text-gray-600 hover:text-red-400 transition-colors text-xs shrink-0">
              Eliminar
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function QuickRepliesTab({ replies, onCreate, onDelete }) {
  const [trigger, setTrigger] = useState('');
  const [response, setResponse] = useState('');

  async function handleCreate() {
    if (!trigger || !response) return;
    await onCreate({ triggerText: trigger, responseText: response });
    setTrigger(''); setResponse('');
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-xl font-semibold">Respuestas rápidas</h1>
        <p className="text-gray-500 text-sm">Respuestas automáticas sin usar IA (más rápido y gratis)</p>
      </div>

      <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.06] space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <input value={trigger} onChange={e => setTrigger(e.target.value)} placeholder='Trigger (ej: "horarios")'
            className="h-10 px-4 rounded-lg bg-white/[0.03] border border-white/[0.06] text-white text-sm outline-none" />
          <input value={response} onChange={e => setResponse(e.target.value)} placeholder="Respuesta automática..."
            className="h-10 px-4 rounded-lg bg-white/[0.03] border border-white/[0.06] text-white text-sm outline-none" />
        </div>
        <button onClick={handleCreate} disabled={!trigger || !response}
          className="h-9 px-5 rounded-lg bg-[#4ade80] text-[#0a0a0a] font-medium text-sm disabled:opacity-40">
          + Agregar
        </button>
      </div>

      <div className="space-y-2">
        {replies.map(r => (
          <div key={r.id} className="p-3 rounded-lg bg-white/[0.02] border border-white/[0.06] flex items-center gap-3">
            <span className="text-xs px-2 py-1 rounded bg-[#4ade80]/10 text-[#4ade80] font-mono shrink-0">
              {r.trigger_text}
            </span>
            <span className="text-sm text-gray-300 flex-1 truncate">{r.response_text}</span>
            <button onClick={() => onDelete(r.id)} className="text-xs text-gray-600 hover:text-red-400">×</button>
          </div>
        ))}
      </div>
    </div>
  );
}

function ChannelsTab({ channels }) {
  const channelMeta = {
    web_widget: { icon: '🌐', label: 'Widget Web' },
    whatsapp: { icon: '💬', label: 'WhatsApp' },
    instagram: { icon: '📸', label: 'Instagram' },
    telegram: { icon: '✈️', label: 'Telegram' },
    messenger: { icon: '💭', label: 'Messenger' },
    email: { icon: '📧', label: 'Email' },
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-xl font-semibold">Canales</h1>
        <p className="text-gray-500 text-sm">Plataformas donde tu bot está disponible</p>
      </div>
      <div className="space-y-3">
        {channels.map(ch => {
          const meta = channelMeta[ch.type] || { icon: '📡', label: ch.type };
          return (
            <div key={ch.id} className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.06] flex items-center gap-4">
              <span className="text-2xl">{meta.icon}</span>
              <div className="flex-1">
                <p className="font-medium text-sm">{meta.label}</p>
                <p className="text-xs text-gray-500">{ch.type === 'web_widget' ? 'Siempre activo' : 'Configurar en ajustes'}</p>
              </div>
              <span className={`text-xs px-3 py-1 rounded-full ${
                ch.status === 'connected' ? 'bg-[#4ade80]/10 text-[#4ade80]' : 'bg-white/[0.04] text-gray-500'
              }`}>
                {ch.status === 'connected' ? 'Conectado' : 'Desconectado'}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function AnalyticsTab({ stats, onRefresh }) {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">Analytics</h1>
          <p className="text-gray-500 text-sm">Métricas de rendimiento de tu bot</p>
        </div>
        <button onClick={onRefresh} className="h-9 px-4 rounded-lg border border-white/[0.06] text-sm text-gray-400 hover:text-white">
          ↻ Actualizar
        </button>
      </div>

      {stats ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="p-5 rounded-xl bg-white/[0.02] border border-white/[0.06]">
            <p className="text-xs text-gray-500 mb-1">Conversaciones este mes</p>
            <p className="text-3xl font-semibold">{stats.conversations.thisMonth}</p>
            {stats.conversations.growthPercent !== 0 && (
              <p className={`text-xs mt-1 ${stats.conversations.growthPercent > 0 ? 'text-[#4ade80]' : 'text-red-400'}`}>
                {stats.conversations.growthPercent > 0 ? '+' : ''}{stats.conversations.growthPercent}% vs mes anterior
              </p>
            )}
          </div>
          <div className="p-5 rounded-xl bg-white/[0.02] border border-white/[0.06]">
            <p className="text-xs text-gray-500 mb-1">Mensajes totales</p>
            <p className="text-3xl font-semibold">{stats.messages.thisMonth}</p>
          </div>
          <div className="p-5 rounded-xl bg-white/[0.02] border border-white/[0.06]">
            <p className="text-xs text-gray-500 mb-1">Tiempo de respuesta</p>
            <p className="text-3xl font-semibold">{(stats.avgResponseTimeMs / 1000).toFixed(1)}s</p>
            <p className="text-xs text-gray-500 mt-1">promedio últimos 7 días</p>
          </div>
        </div>
      ) : (
        <p className="text-gray-500 text-center py-12">Cargando métricas...</p>
      )}
    </div>
  );
}

// ============================================
// Chat Preview — floating panel
// ============================================

function ChatPreview({ botName, messages, isTyping, onSend, onReset }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');

  function handleSend() {
    if (!input.trim()) return;
    onSend(input.trim());
    setInput('');
  }

  return (
    <>
      {/* Toggle button */}
      <button
        onClick={() => setOpen(!open)}
        className="fixed bottom-6 right-6 lg:bottom-8 lg:right-8 w-12 h-12 rounded-full bg-[#4ade80] flex items-center justify-center shadow-lg shadow-[#4ade80]/20 hover:scale-105 transition-transform z-40"
      >
        {open ? (
          <svg className="w-5 h-5 text-[#0a0a0a]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/></svg>
        ) : (
          <svg className="w-5 h-5 text-[#0a0a0a]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z"/></svg>
        )}
      </button>

      {/* Chat window */}
      {open && (
        <div className="fixed bottom-24 right-6 lg:bottom-24 lg:right-8 w-[360px] max-h-[480px] bg-[#111] border border-white/[0.08] rounded-2xl shadow-2xl flex flex-col z-40 animate-fade-in overflow-hidden">
          <div className="px-4 py-3 border-b border-white/[0.06] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-[#4ade80]/20 flex items-center justify-center text-sm">🤖</div>
              <div>
                <p className="text-sm font-medium">{botName}</p>
                <p className="text-[10px] text-gray-500">Vista previa en vivo</p>
              </div>
            </div>
            <button onClick={onReset} className="text-[10px] text-gray-500 hover:text-white px-2 py-1 rounded bg-white/[0.04]">
              Reiniciar
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-[200px] max-h-[320px]">
            {messages.length === 0 && (
              <p className="text-center text-xs text-gray-600 py-8">Probá tu bot enviando un mensaje</p>
            )}
            {messages.map((msg, i) => (
              <div key={i} className={`max-w-[85%] px-3 py-2 rounded-xl text-sm ${
                msg.role === 'user'
                  ? 'ml-auto bg-[#4ade80] text-[#0a0a0a] rounded-br-sm'
                  : 'bg-white/[0.06] text-gray-200 rounded-bl-sm'
              }`}>
                {msg.content}
              </div>
            ))}
            {isTyping && (
              <div className="flex gap-1.5 px-3 py-2 bg-white/[0.06] rounded-xl w-fit">
                <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce" style={{animationDelay: '0ms'}} />
                <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce" style={{animationDelay: '150ms'}} />
                <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce" style={{animationDelay: '300ms'}} />
              </div>
            )}
          </div>

          <div className="p-3 border-t border-white/[0.06] flex gap-2">
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSend()}
              placeholder="Escribí un mensaje..."
              className="flex-1 h-9 px-3 rounded-lg bg-white/[0.04] border border-white/[0.06] text-white text-sm outline-none placeholder:text-gray-600"
            />
            <button onClick={handleSend} disabled={!input.trim() || isTyping}
              className="h-9 w-9 rounded-lg bg-[#4ade80] flex items-center justify-center disabled:opacity-30">
              <svg className="w-4 h-4 text-[#0a0a0a]" viewBox="0 0 24 24" fill="currentColor"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>
            </button>
          </div>
        </div>
      )}
    </>
  );
}

// ============================================
// Export with ProtectedRoute
// ============================================

export default function DashboardPage() {
  return (
    <ProtectedRoute requireOrg>
      <DashboardContent />
    </ProtectedRoute>
  );
}
