// ============================================
// BotFlow.ai — Custom Hooks
// Hooks reutilizables para cada feature
// ============================================

import { useState, useEffect, useCallback } from 'react';
import api from '@/lib/api';

// ============================================
// Hook genérico para fetch con loading/error
// ============================================

function useApiCall() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const execute = useCallback(async (apiCall) => {
    setLoading(true);
    setError(null);
    try {
      const result = await apiCall();
      return result;
    } catch (err) {
      setError(err.message || 'Error inesperado');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return { loading, error, execute, clearError: () => setError(null) };
}

// ============================================
// useBots — CRUD de bots
// ============================================

export function useBots() {
  const [bots, setBots] = useState([]);
  const [selectedBot, setSelectedBot] = useState(null);
  const { loading, error, execute, clearError } = useApiCall();

  const fetchBots = useCallback(async () => {
    const data = await execute(() => api.bots.list());
    setBots(data || []);
    // Auto-seleccionar el primer bot si no hay uno seleccionado
    if (data?.length > 0 && !selectedBot) {
      setSelectedBot(data[0]);
    }
    return data;
  }, [execute, selectedBot]);

  const fetchBot = useCallback(async (botId) => {
    const data = await execute(() => api.bots.get(botId));
    setSelectedBot(data);
    return data;
  }, [execute]);

  const createBot = useCallback(async (botData) => {
    const data = await execute(() => api.bots.create(botData));
    setBots(prev => [data, ...prev]);
    setSelectedBot(data);
    return data;
  }, [execute]);

  const updateBot = useCallback(async (botId, botData) => {
    const data = await execute(() => api.bots.update(botId, botData));
    setBots(prev => prev.map(b => b.id === botId ? data : b));
    if (selectedBot?.id === botId) setSelectedBot(data);
    return data;
  }, [execute, selectedBot]);

  const deleteBot = useCallback(async (botId) => {
    await execute(() => api.bots.delete(botId));
    setBots(prev => prev.filter(b => b.id !== botId));
    if (selectedBot?.id === botId) setSelectedBot(null);
  }, [execute, selectedBot]);

  return {
    bots, selectedBot, setSelectedBot,
    loading, error, clearError,
    fetchBots, fetchBot, createBot, updateBot, deleteBot,
  };
}

// ============================================
// useKnowledge — Knowledge base de un bot
// ============================================

export function useKnowledge(botId) {
  const [sources, setSources] = useState([]);
  const { loading, error, execute, clearError } = useApiCall();

  const fetchSources = useCallback(async () => {
    if (!botId) return;
    const data = await execute(() => api.knowledge.list(botId));
    setSources(data || []);
    return data;
  }, [botId, execute]);

  const createSource = useCallback(async (sourceData) => {
    const data = await execute(() => api.knowledge.create(botId, sourceData));
    setSources(prev => [data, ...prev]);
    return data;
  }, [botId, execute]);

  const updateSource = useCallback(async (sourceId, sourceData) => {
    const data = await execute(() => api.knowledge.update(botId, sourceId, sourceData));
    setSources(prev => prev.map(s => s.id === sourceId ? data : s));
    return data;
  }, [botId, execute]);

  const deleteSource = useCallback(async (sourceId) => {
    await execute(() => api.knowledge.delete(botId, sourceId));
    setSources(prev => prev.filter(s => s.id !== sourceId));
  }, [botId, execute]);

  // Auto-fetch cuando cambia el botId
  useEffect(() => {
    if (botId) fetchSources();
  }, [botId]); // eslint-disable-line react-hooks/exhaustive-deps

  return {
    sources, loading, error, clearError,
    fetchSources, createSource, updateSource, deleteSource,
  };
}

// ============================================
// useQuickReplies — Respuestas rápidas
// ============================================

export function useQuickReplies(botId) {
  const [replies, setReplies] = useState([]);
  const { loading, error, execute, clearError } = useApiCall();

  const fetchReplies = useCallback(async () => {
    if (!botId) return;
    const data = await execute(() => api.quickReplies.list(botId));
    setReplies(data || []);
    return data;
  }, [botId, execute]);

  const createReply = useCallback(async (replyData) => {
    const data = await execute(() => api.quickReplies.create(botId, replyData));
    setReplies(prev => [data, ...prev]);
    return data;
  }, [botId, execute]);

  const updateReply = useCallback(async (replyId, replyData) => {
    const data = await execute(() => api.quickReplies.update(botId, replyId, replyData));
    setReplies(prev => prev.map(r => r.id === replyId ? data : r));
    return data;
  }, [botId, execute]);

  const deleteReply = useCallback(async (replyId) => {
    await execute(() => api.quickReplies.delete(botId, replyId));
    setReplies(prev => prev.filter(r => r.id !== replyId));
  }, [botId, execute]);

  useEffect(() => {
    if (botId) fetchReplies();
  }, [botId]); // eslint-disable-line react-hooks/exhaustive-deps

  return {
    replies, loading, error, clearError,
    fetchReplies, createReply, updateReply, deleteReply,
  };
}

// ============================================
// useChannels — Canales conectados
// ============================================

export function useChannels(botId) {
  const [channels, setChannels] = useState([]);
  const { loading, error, execute, clearError } = useApiCall();

  const fetchChannels = useCallback(async () => {
    if (!botId) return;
    const data = await execute(() => api.channels.list(botId));
    setChannels(data || []);
    return data;
  }, [botId, execute]);

  const connectChannel = useCallback(async (type, config = {}) => {
    const data = await execute(() => api.channels.connect(botId, type, config));
    setChannels(prev => {
      const existing = prev.findIndex(c => c.type === type);
      if (existing >= 0) {
        const updated = [...prev];
        updated[existing] = data;
        return updated;
      }
      return [...prev, data];
    });
    return data;
  }, [botId, execute]);

  const disconnectChannel = useCallback(async (channelId) => {
    const data = await execute(() => api.channels.disconnect(botId, channelId));
    setChannels(prev => prev.map(c => c.id === channelId ? { ...c, status: 'disconnected' } : c));
    return data;
  }, [botId, execute]);

  const deleteChannel = useCallback(async (channelId) => {
    await execute(() => api.channels.delete(botId, channelId));
    setChannels(prev => prev.filter(c => c.id !== channelId));
  }, [botId, execute]);

  useEffect(() => {
    if (botId) fetchChannels();
  }, [botId]); // eslint-disable-line react-hooks/exhaustive-deps

  return {
    channels, loading, error, clearError,
    fetchChannels, connectChannel, disconnectChannel, deleteChannel,
  };
}

// ============================================
// useAnalytics — Métricas del dashboard
// ============================================

export function useAnalytics(botId) {
  const [stats, setStats] = useState(null);
  const [conversations, setConversations] = useState({ conversations: [], total: 0 });
  const { loading, error, execute, clearError } = useApiCall();

  const fetchStats = useCallback(async () => {
    if (!botId) return;
    const data = await execute(() => api.analytics.getDashboard(botId));
    setStats(data);
    return data;
  }, [botId, execute]);

  const fetchConversations = useCallback(async (page = 1) => {
    if (!botId) return;
    const data = await execute(() => api.analytics.getConversations(botId, page));
    setConversations(data);
    return data;
  }, [botId, execute]);

  const fetchMessages = useCallback(async (conversationId) => {
    if (!botId) return;
    return execute(() => api.analytics.getMessages(botId, conversationId));
  }, [botId, execute]);

  useEffect(() => {
    if (botId) fetchStats();
  }, [botId]); // eslint-disable-line react-hooks/exhaustive-deps

  return {
    stats, conversations, loading, error, clearError,
    fetchStats, fetchConversations, fetchMessages,
  };
}

// ============================================
// useChat — Para el preview del chat en dashboard
// ============================================

export function useChat(publicBotId) {
  const [messages, setMessages] = useState([]);
  const [conversationId, setConversationId] = useState(null);
  const [isTyping, setIsTyping] = useState(false);
  const { loading, error, execute } = useApiCall();

  const sendMessage = useCallback(async (text) => {
    if (!publicBotId || !text.trim()) return;

    // Agregar mensaje del usuario
    const userMsg = { role: 'user', content: text, timestamp: new Date().toISOString() };
    setMessages(prev => [...prev, userMsg]);
    setIsTyping(true);

    try {
      const GATEWAY_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
      const visitorId = getOrCreateVisitorId();

      const response = await fetch(`${GATEWAY_URL}/gateway/widget/${publicBotId}/message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          visitorId,
          conversationId,
        }),
      });

      if (!response.ok) {
        throw new Error('Error al enviar mensaje');
      }

      const data = await response.json();

      setConversationId(data.conversationId);

      // Agregar respuesta del bot
      const botMsg = {
        role: 'assistant',
        content: data.response,
        source: data.source,
        timestamp: new Date().toISOString(),
      };
      setMessages(prev => [...prev, botMsg]);
    } catch (err) {
      const errorMsg = {
        role: 'assistant',
        content: 'Hubo un error al procesar tu mensaje. Intentá de nuevo.',
        isError: true,
        timestamp: new Date().toISOString(),
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsTyping(false);
    }
  }, [publicBotId, conversationId]);

  const resetChat = useCallback(() => {
    setMessages([]);
    setConversationId(null);
  }, []);

  return {
    messages, isTyping, conversationId,
    loading, error,
    sendMessage, resetChat,
  };
}

// Helper: generar/obtener visitor ID persistente
function getOrCreateVisitorId() {
  if (typeof window === 'undefined') return 'server';
  let id = localStorage.getItem('bf_visitor_id');
  if (!id) {
    id = 'v_' + Math.random().toString(36).substring(2, 15);
    localStorage.setItem('bf_visitor_id', id);
  }
  return id;
}
