// ============================================
// BotFlow.ai — Widget Embebible
// Se incluye en la web del negocio así:
// <script src="https://cdn.botflow.ai/widget.js" data-bot-id="bf_aroma01"></script>
//
// El script carga la config del bot, renderiza
// el widget flotante y maneja la conversación
// conectándose al API Gateway
// ============================================

(function () {
  'use strict';

  // Obtener BOT_ID del script tag
  const scriptTag = document.currentScript;
  const BOT_ID = scriptTag?.getAttribute('data-bot-id');
  const API_URL = scriptTag?.getAttribute('data-api-url') || 'https://api.botflow.ai/api';

  if (!BOT_ID) {
    console.error('[BotFlow] Error: data-bot-id es requerido');
    return;
  }

  // ============================================
  // Estado del widget
  // ============================================
  const state = {
    isOpen: false,
    messages: [],
    conversationId: null,
    visitorId: getVisitorId(),
    config: null,
    isTyping: false,
    quickReplies: [],
  };

  // ============================================
  // Visitor ID persistente
  // ============================================
  function getVisitorId() {
    let id = localStorage.getItem('bf_vid_' + BOT_ID);
    if (!id) {
      id = 'w_' + Math.random().toString(36).substr(2, 12) + Date.now().toString(36);
      localStorage.setItem('bf_vid_' + BOT_ID, id);
    }
    return id;
  }

  // ============================================
  // Cargar configuración del bot
  // ============================================
  async function loadConfig() {
    try {
      const res = await fetch(`${API_URL}/gateway/widget/${BOT_ID}/config`);
      if (!res.ok) throw new Error('Bot no encontrado');
      state.config = await res.json();

      // Cargar quick replies
      const qrRes = await fetch(`${API_URL}/gateway/widget/${BOT_ID}/quick-replies`);
      if (qrRes.ok) {
        state.quickReplies = await qrRes.json();
      }

      return state.config;
    } catch (err) {
      console.error('[BotFlow] Error cargando config:', err);
      return null;
    }
  }

  // ============================================
  // Enviar mensaje al gateway
  // ============================================
  async function sendMessage(text) {
    if (!text.trim() || state.isTyping) return;

    // Agregar mensaje del usuario
    state.messages.push({ role: 'user', content: text, time: new Date() });
    renderMessages();

    // Mostrar typing indicator
    state.isTyping = true;
    renderTypingIndicator();

    try {
      const res = await fetch(`${API_URL}/gateway/widget/${BOT_ID}/message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          visitorId: state.visitorId,
          conversationId: state.conversationId,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Error del servidor');
      }

      const data = await res.json();
      state.conversationId = data.conversationId;

      state.messages.push({
        role: 'assistant',
        content: data.response,
        time: new Date(),
      });
    } catch (err) {
      state.messages.push({
        role: 'assistant',
        content: state.config?.fallback_message || 'Hubo un error. Intentá de nuevo.',
        time: new Date(),
        isError: true,
      });
    } finally {
      state.isTyping = false;
      renderMessages();
    }
  }

  // ============================================
  // Renderizar CSS
  // ============================================
  function injectStyles() {
    const color = state.config?.widget_primary_color || '#4ade80';
    const position = state.config?.widget_position || 'bottom-right';
    const isLeft = position === 'bottom-left';

    const style = document.createElement('style');
    style.textContent = `
      #bf-widget-root * { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }

      #bf-launcher {
        position: fixed; bottom: 20px; ${isLeft ? 'left' : 'right'}: 20px;
        width: 56px; height: 56px; border-radius: 50%;
        background: ${color}; border: none; cursor: pointer;
        box-shadow: 0 4px 20px rgba(0,0,0,0.3);
        display: flex; align-items: center; justify-content: center;
        transition: transform 0.2s, box-shadow 0.2s;
        z-index: 99999;
      }
      #bf-launcher:hover { transform: scale(1.08); box-shadow: 0 6px 24px rgba(0,0,0,0.4); }
      #bf-launcher svg { width: 28px; height: 28px; fill: #0a0a0a; }

      #bf-window {
        position: fixed; bottom: 88px; ${isLeft ? 'left' : 'right'}: 20px;
        width: 380px; max-height: 560px; height: 70vh;
        background: #111111; border: 1px solid rgba(255,255,255,0.08);
        border-radius: 16px; display: none; flex-direction: column;
        box-shadow: 0 20px 60px rgba(0,0,0,0.5);
        z-index: 99999; overflow: hidden;
      }
      #bf-window.open { display: flex; }

      @media (max-width: 480px) {
        #bf-window { top: 0; left: 0; right: 0; bottom: 0; width: 100%; max-height: 100%; border-radius: 0; }
        #bf-launcher { bottom: 16px; ${isLeft ? 'left' : 'right'}: 16px; }
      }

      #bf-header {
        padding: 16px 20px; background: #151515;
        border-bottom: 1px solid rgba(255,255,255,0.06);
        display: flex; align-items: center; gap: 12px;
      }
      #bf-header-avatar {
        width: 36px; height: 36px; border-radius: 50%;
        background: ${color}20; display: flex; align-items: center; justify-content: center;
        font-size: 18px;
      }
      #bf-header-name { color: #fff; font-weight: 600; font-size: 15px; }
      #bf-header-status { color: #888; font-size: 12px; }
      #bf-close { margin-left: auto; background: none; border: none; color: #666; cursor: pointer; font-size: 20px; padding: 4px; }
      #bf-close:hover { color: #fff; }

      #bf-messages {
        flex: 1; overflow-y: auto; padding: 16px 20px;
        display: flex; flex-direction: column; gap: 12px;
      }
      #bf-messages::-webkit-scrollbar { width: 4px; }
      #bf-messages::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 2px; }

      .bf-msg {
        max-width: 80%; padding: 10px 14px; border-radius: 14px;
        font-size: 14px; line-height: 1.5; word-wrap: break-word;
      }
      .bf-msg-user {
        align-self: flex-end; background: ${color};
        color: #0a0a0a; border-bottom-right-radius: 4px;
      }
      .bf-msg-bot {
        align-self: flex-start; background: #1e1e1e;
        color: #e5e5e5; border-bottom-left-radius: 4px;
      }
      .bf-msg-error { background: #2a1515; color: #ff6b6b; }

      #bf-typing {
        align-self: flex-start; padding: 12px 18px;
        background: #1e1e1e; border-radius: 14px;
        display: none; gap: 4px; align-items: center;
      }
      #bf-typing.active { display: flex; }
      .bf-dot {
        width: 6px; height: 6px; background: #666; border-radius: 50%;
        animation: bf-bounce 1.2s infinite;
      }
      .bf-dot:nth-child(2) { animation-delay: 0.2s; }
      .bf-dot:nth-child(3) { animation-delay: 0.4s; }
      @keyframes bf-bounce { 0%,80%,100% { transform: translateY(0); } 40% { transform: translateY(-6px); } }

      #bf-quick-replies {
        padding: 8px 20px; display: flex; gap: 8px;
        flex-wrap: wrap; border-top: 1px solid rgba(255,255,255,0.04);
      }
      .bf-qr {
        padding: 6px 14px; border-radius: 20px; font-size: 13px;
        background: transparent; border: 1px solid rgba(255,255,255,0.12);
        color: #ccc; cursor: pointer; transition: all 0.15s;
      }
      .bf-qr:hover { background: ${color}15; border-color: ${color}40; color: ${color}; }

      #bf-input-area {
        padding: 12px 16px; border-top: 1px solid rgba(255,255,255,0.06);
        display: flex; gap: 8px; align-items: center;
      }
      #bf-input {
        flex: 1; background: #1a1a1a; border: 1px solid rgba(255,255,255,0.08);
        border-radius: 24px; padding: 10px 16px; color: #fff; font-size: 14px;
        outline: none; transition: border-color 0.2s;
      }
      #bf-input:focus { border-color: ${color}60; }
      #bf-input::placeholder { color: #555; }
      #bf-send {
        width: 38px; height: 38px; border-radius: 50%;
        background: ${color}; border: none; cursor: pointer;
        display: flex; align-items: center; justify-content: center;
        transition: opacity 0.15s;
      }
      #bf-send:disabled { opacity: 0.4; cursor: default; }
      #bf-send svg { width: 18px; height: 18px; fill: #0a0a0a; }

      .bf-powered {
        text-align: center; padding: 6px; font-size: 11px; color: #444;
      }
      .bf-powered a { color: #555; text-decoration: none; }
      .bf-powered a:hover { color: ${color}; }
    `;
    document.head.appendChild(style);
  }

  // ============================================
  // Renderizar HTML
  // ============================================
  function renderWidget() {
    const config = state.config;
    const root = document.createElement('div');
    root.id = 'bf-widget-root';

    root.innerHTML = `
      <button id="bf-launcher" aria-label="Abrir chat">
        <svg viewBox="0 0 24 24"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H5.17L4 17.17V4h16v12z"/></svg>
      </button>
      <div id="bf-window">
        <div id="bf-header">
          <div id="bf-header-avatar">🤖</div>
          <div>
            <div id="bf-header-name">${config?.name || 'Asistente'}</div>
            <div id="bf-header-status">En línea</div>
          </div>
          <button id="bf-close">&times;</button>
        </div>
        <div id="bf-messages"></div>
        <div id="bf-typing"><span class="bf-dot"></span><span class="bf-dot"></span><span class="bf-dot"></span></div>
        <div id="bf-quick-replies"></div>
        <div id="bf-input-area">
          <input id="bf-input" type="text" placeholder="Escribí tu mensaje..." autocomplete="off" />
          <button id="bf-send" disabled>
            <svg viewBox="0 0 24 24"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>
          </button>
        </div>
        <div class="bf-powered">Powered by <a href="https://botflow.ai" target="_blank">BotFlow.ai</a></div>
      </div>
    `;

    document.body.appendChild(root);

    // Event listeners
    const launcher = root.querySelector('#bf-launcher');
    const closeBtn = root.querySelector('#bf-close');
    const input = root.querySelector('#bf-input');
    const sendBtn = root.querySelector('#bf-send');

    launcher.addEventListener('click', () => toggleWidget());
    closeBtn.addEventListener('click', () => toggleWidget(false));

    input.addEventListener('input', () => {
      sendBtn.disabled = !input.value.trim();
    });

    input.addEventListener('keypress', (e) => {
      if (e.key === 'Enter' && input.value.trim()) {
        sendMessage(input.value.trim());
        input.value = '';
        sendBtn.disabled = true;
      }
    });

    sendBtn.addEventListener('click', () => {
      if (input.value.trim()) {
        sendMessage(input.value.trim());
        input.value = '';
        sendBtn.disabled = true;
      }
    });

    // Welcome message
    if (config?.welcome_message) {
      state.messages.push({
        role: 'assistant',
        content: config.welcome_message,
        time: new Date(),
      });
      renderMessages();
    }

    // Quick replies
    renderQuickReplies();
  }

  // ============================================
  // Toggle widget open/close
  // ============================================
  function toggleWidget(forceState) {
    state.isOpen = forceState !== undefined ? forceState : !state.isOpen;
    const window = document.querySelector('#bf-window');
    const launcher = document.querySelector('#bf-launcher');

    if (state.isOpen) {
      window.classList.add('open');
      launcher.style.display = 'none';
      document.querySelector('#bf-input')?.focus();
    } else {
      window.classList.remove('open');
      launcher.style.display = 'flex';
    }
  }

  // ============================================
  // Renderizar mensajes
  // ============================================
  function renderMessages() {
    const container = document.querySelector('#bf-messages');
    if (!container) return;

    container.innerHTML = state.messages.map(msg => {
      const cls = msg.role === 'user' ? 'bf-msg-user' : 'bf-msg-bot';
      const errorCls = msg.isError ? ' bf-msg-error' : '';
      return `<div class="bf-msg ${cls}${errorCls}">${escapeHtml(msg.content)}</div>`;
    }).join('');

    // Scroll al final
    container.scrollTop = container.scrollHeight;
  }

  // ============================================
  // Renderizar typing indicator
  // ============================================
  function renderTypingIndicator() {
    const el = document.querySelector('#bf-typing');
    if (el) {
      el.classList.toggle('active', state.isTyping);
    }
    // Scroll
    const container = document.querySelector('#bf-messages');
    if (container) container.scrollTop = container.scrollHeight;
  }

  // ============================================
  // Renderizar quick replies
  // ============================================
  function renderQuickReplies() {
    const container = document.querySelector('#bf-quick-replies');
    if (!container || state.quickReplies.length === 0) return;

    container.innerHTML = state.quickReplies.map(qr =>
      `<button class="bf-qr">${escapeHtml(qr)}</button>`
    ).join('');

    container.querySelectorAll('.bf-qr').forEach(btn => {
      btn.addEventListener('click', () => {
        sendMessage(btn.textContent);
        // Ocultar quick replies después del primer uso
        container.style.display = 'none';
      });
    });
  }

  // ============================================
  // Helpers
  // ============================================
  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // ============================================
  // Inicializar
  // ============================================
  async function init() {
    const config = await loadConfig();
    if (!config) {
      console.error('[BotFlow] No se pudo cargar la configuración del bot');
      return;
    }
    injectStyles();
    renderWidget();
  }

  // Esperar a que el DOM esté listo
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
