(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const elements = {
    railStatusDot: $('railStatusDot'),
    railStatusText: $('railStatusText'),
    railStatusSub: $('railStatusSub'),
    railToggleBtn: $('railToggleBtn'),
    refreshBtn: $('refreshBtn'),
    systemAlert: $('systemAlert'),
    accountBadge: $('accountBadge'),
    accountName: $('accountName'),
    accountMeta: $('accountMeta'),
    avatar: $('avatar'),
    metricSearches: $('metricSearches'),
    metricSearchAvg: $('metricSearchAvg'),
    metricStreams: $('metricStreams'),
    metricStreamHits: $('metricStreamHits'),
    metricTtfb: $('metricTtfb'),
    metricResolve: $('metricResolve'),
    metricCache: $('metricCache'),
    metricCacheSize: $('metricCacheSize'),
    metricLyrics: $('metricLyrics'),
    metricLyricsHits: $('metricLyricsHits'),
    verifiedTime: $('verifiedTime'),
    refreshTime: $('refreshTime'),
    loginBadge: $('loginBadge'),
    qrStage: $('qrStage'),
    qrPlaceholder: $('qrPlaceholder'),
    qrBox: $('qrBox'),
    qrBtn: $('qrBtn'),
    qrMsg: $('qrMsg'),
    qrHelp: $('qrHelp'),
    qrUrl: $('qrUrl'),
    copyQrBtn: $('copyQrBtn'),
    apiBase: $('apiBase'),
    apiHealth: $('apiHealth'),
    versionText: $('versionText'),
    toast: $('toast'),
  };

  const RAIL_COLLAPSED_KEY = 'bili-rbkx-hqzvqyf.g2';

  const state = {
    refreshPromise: null,
    qrPollTimer: null,
    qrKey: '',
    qrUrl: '',
    toastTimer: null,
  };

  function formatCount(value) {
    const number = Number(value);
    if (!Number.isFinite(number)) return '0';
    return number.toLocaleString('zh-CN');
  }

  function formatDate(value, fallback = '尚未') {
    if (!value) return fallback;
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return fallback;
    const now = new Date();
    const options = { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false };
    if (date.getFullYear() !== now.getFullYear()) options.year = 'numeric';
    return new Intl.DateTimeFormat('zh-CN', options).format(date).replace(/\//g, '-');
  }

  function showToast(message, duration = 2600) {
    clearTimeout(state.toastTimer);
    elements.toast.textContent = message;
    elements.toast.classList.add('is-visible');
    state.toastTimer = setTimeout(() => elements.toast.classList.remove('is-visible'), duration);
  }

  function setBadge(node, text, tone = '') {
    node.textContent = text;
    node.className = `badge${tone ? ` is-${tone}` : ''}`;
  }

  function setStatusDot(node, tone = '') {
    node.className = `status-dot${tone ? ` is-${tone}` : ''}`;
  }

  function setQrMessage(text, tone = '') {
    elements.qrMsg.textContent = text;
    elements.qrMsg.className = `login-message${tone ? ` is-${tone}` : ''}`;
  }

  function initializeStaticFields() {
    const base = `${window.location.origin}/rest`;
    elements.apiBase.textContent = base;
    elements.apiHealth.textContent = `${window.location.origin}/health`;
  }

  function renderHealthError(error) {
    setStatusDot(elements.railStatusDot, 'bad');
    elements.railStatusText.textContent = '服务不可达';
    elements.railStatusSub.textContent = '无法读取健康状态';
    setBadge(elements.accountBadge, '离线', 'bad');
    setBadge(elements.loginBadge, '离线', 'bad');
    elements.systemAlert.hidden = false;
    elements.systemAlert.textContent = `无法连接服务：${error.message || '网络错误'}`;
  }

  function renderHealth(data) {
    const stats = data.stats || {};
    const loggedIn = Boolean(data.loggedIn);
    const cooling = Number(data.riskCooldownMs || 0) > 0;
    const displayName = data.uname || (loggedIn ? 'B 站账号' : '尚未登录');

    elements.accountName.textContent = displayName;
    elements.avatar.textContent = loggedIn ? ((data.uname || 'B').trim().charAt(0).toUpperCase() || 'B') : 'B';
    elements.accountMeta.textContent = data.mid ? `MID ${data.mid}` : '尚未绑定 B 站账号';
    elements.versionText.textContent = `v${data.version || '—'}`;

    if (loggedIn) {
      setBadge(elements.accountBadge, '已登录');
      setBadge(elements.loginBadge, '已登录');
      setStatusDot(elements.railStatusDot, '');
      elements.railStatusText.textContent = cooling ? '风控冷却中' : '服务在线';
      elements.railStatusSub.textContent = `已登录${data.uname ? ` · ${data.uname}` : ''}`;
    } else if (data.needsRelogin) {
      setBadge(elements.accountBadge, '需要重登', 'warn');
      setBadge(elements.loginBadge, '需要重登', 'warn');
      setStatusDot(elements.railStatusDot, 'warn');
      elements.railStatusText.textContent = '需要重新扫码';
      elements.railStatusSub.textContent = 'B 站登录态已失效';
    } else {
      setBadge(elements.accountBadge, '未登录', 'bad');
      setBadge(elements.loginBadge, '未登录', 'bad');
      setStatusDot(elements.railStatusDot, 'warn');
      elements.railStatusText.textContent = '尚未登录';
      elements.railStatusSub.textContent = '扫码后才能检索与取流';
    }

    if (cooling) {
      setStatusDot(elements.railStatusDot, 'warn');
      elements.railStatusText.textContent = `冷却 ${Math.ceil(data.riskCooldownMs / 1000)} 秒`;
    }

    if (!state.qrPollTimer) {
      if (loggedIn) {
        setQrMessage('当前登录有效，需要更换账号或失效时再生成二维码。');
      } else if (data.needsRelogin) {
        setQrMessage('当前会话已失效，请生成二维码重新扫码。', 'warn');
      } else {
        setQrMessage('当前尚未登录，请生成二维码后使用 B 站 App 扫码。', 'warn');
      }
    }

    elements.metricSearches.textContent = `${formatCount(stats.searches)} 次`;
    elements.metricSearchAvg.textContent = `缓存命中 ${formatCount(stats.searchCacheHits)} · 平均 ${Math.round(stats.searchAvgMs || 0)} ms`;
    elements.metricStreams.textContent = `${formatCount(stats.streamRequests)} 次`;
    elements.metricStreamHits.textContent = `缓存命中 ${formatCount(stats.streamCacheHits)} 次`;
    elements.metricTtfb.textContent = stats.streamRequests ? `${Math.round(stats.streamFirstByteMsAvg || 0)} ms` : '—';
    elements.metricResolve.textContent = `解析均值 ${Math.round(stats.streamResolveMsAvg || 0)} ms`;
    elements.metricCache.textContent = `${formatCount(stats.mp3CacheCount)} 首`;
    elements.metricCacheSize.textContent = `${Number(stats.mp3CacheMB || 0).toFixed(1)} / ${Number(data.cacheLimitMB || 500).toFixed(0)} MB`;
    elements.metricLyrics.textContent = `${formatCount(stats.lyricsCacheCount || 0)} 条`;
    elements.metricLyricsHits.textContent = `请求 ${formatCount(stats.lyricsRequests || 0)} · 命中 ${formatCount(stats.lyricsCacheHits || 0)} · ${Number(stats.lyricsCacheFileKB || 0)} KB`;
    elements.verifiedTime.textContent = formatDate(data.verifiedAt, '尚未验证');
    elements.verifiedTime.title = data.verifiedAt || '';
    elements.refreshTime.textContent = formatDate(data.refreshedAt, '尚未续期');
    elements.refreshTime.title = data.refreshedAt || '';

    if (stats.lastError) {
      elements.systemAlert.hidden = false;
      elements.systemAlert.textContent = `最近一次错误记录：${stats.lastError}`;
    } else {
      elements.systemAlert.hidden = true;
      elements.systemAlert.textContent = '';
    }
  }

  async function refreshHealth({ silent = false } = {}) {
    if (state.refreshPromise) return state.refreshPromise;
    if (!silent) elements.refreshBtn.classList.add('is-refreshing');
    state.refreshPromise = (async () => {
      try {
        const response = await fetch('/health', { cache: 'no-store' });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        renderHealth(await response.json());
        if (!silent) showToast('服务状态已更新', 1800);
      } catch (error) {
        renderHealthError(error);
      } finally {
        elements.refreshBtn.classList.remove('is-refreshing');
        state.refreshPromise = null;
      }
    })();
    return state.refreshPromise;
  }

  function readStorage(key, fallback = null) {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
  }

  function applyRailCollapsed(collapsed, { persist = true } = {}) {
    const active = Boolean(collapsed);
    document.body.classList.toggle('rail-collapsed', active);
    if (elements.railToggleBtn) {
      elements.railToggleBtn.setAttribute('aria-expanded', active ? 'false' : 'true');
      elements.railToggleBtn.setAttribute('aria-label', active ? '展开侧边栏' : '收起侧边栏');
      elements.railToggleBtn.title = active ? '展开侧边栏' : '收起侧边栏';
    }
    if (persist) writeStorage(RAIL_COLLAPSED_KEY, active);
  }

  function toggleRailCollapsed() {
    applyRailCollapsed(!document.body.classList.contains('rail-collapsed'));
  }

  function fallbackCopy(text) {
    const helper = document.createElement('textarea');
    helper.value = text;
    helper.setAttribute('readonly', '');
    helper.style.position = 'fixed';
    helper.style.opacity = '0';
    document.body.appendChild(helper);
    helper.select();
    const ok = document.execCommand('copy');
    helper.remove();
    if (!ok) throw new Error('copy failed');
  }

  async function copyText(text, button) {
    if (!text) return;
    try {
      if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(text);
      else fallbackCopy(text);
      showToast('已复制到剪贴板');
      if (button) {
        const original = button.dataset.originalLabel || button.textContent;
        button.dataset.originalLabel = original;
        button.textContent = '已复制';
        setTimeout(() => { button.textContent = original; }, 1500);
      }
    } catch {
      showToast('复制失败，请手动选择文本');
    }
  }

  async function startQr() {
    if (state.qrPollTimer) clearTimeout(state.qrPollTimer);
    state.qrPollTimer = null;
    elements.qrBtn.disabled = true;
    elements.qrBtn.textContent = '正在生成…';
    setQrMessage('正在向 B 站申请登录二维码…');

    try {
      const response = await fetch('/login/qr', { method: 'POST' });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.url) throw new Error(data.error || `HTTP ${response.status}`);
      if (typeof window.QRCode !== 'function') throw new Error('二维码组件未加载');

      state.qrKey = data.key || '';
      state.qrUrl = data.url;
      elements.qrBox.replaceChildren();
      elements.qrPlaceholder.hidden = true;
      elements.qrBox.hidden = false;
      elements.qrStage.classList.remove('is-empty');
      elements.qrUrl.textContent = data.url;
      elements.qrHelp.hidden = false;
      new window.QRCode(elements.qrBox, { text: data.url, width: 188, height: 188 });

      elements.qrBtn.textContent = '重新生成二维码';
      elements.qrBtn.disabled = false;
      setQrMessage('请用 B 站 App 扫码并确认');
      pollQr(data.key);
    } catch (error) {
      elements.qrBtn.disabled = false;
      elements.qrBtn.textContent = '重试生成二维码';
      setQrMessage(`生成二维码失败：${error.message || '网络错误'}`, 'bad');
    }
  }

  function expireQr() {
    state.qrPollTimer = null;
    elements.qrBtn.disabled = false;
    elements.qrBtn.textContent = '重新生成二维码';
    setQrMessage('二维码已过期，请重新生成', 'warn');
  }

  async function pollQr(key) {
    if (!key) return;
    try {
      const response = await fetch(`/login/poll?key=${encodeURIComponent(key)}`, { cache: 'no-store' });
      const data = await response.json().catch(() => ({}));
      const status = Number(data.status);
      if (status === 86101) {
        setQrMessage('等待扫码…');
        state.qrPollTimer = setTimeout(() => pollQr(key), 2000);
      } else if (status === 86090) {
        setQrMessage('已扫码，请在手机上确认', 'warn');
        state.qrPollTimer = setTimeout(() => pollQr(key), 2000);
      } else if (status === 86038) {
        expireQr();
      } else if (status === 0) {
        state.qrPollTimer = null;
        elements.qrBtn.disabled = false;
        elements.qrBtn.textContent = '生成登录二维码';
        await refreshHealth({ silent: true });
        setQrMessage(`登录成功：${data.uname || 'B 站账号'}`, 'ok');
        showToast('B 站登录态已更新');
      } else {
        state.qrPollTimer = null;
        elements.qrBtn.disabled = false;
        elements.qrBtn.textContent = '重新生成二维码';
        setQrMessage(data.message || '扫码状态异常，请重新生成二维码', 'bad');
      }
    } catch {
      state.qrPollTimer = setTimeout(() => pollQr(key), 3000);
    }
  }

  function applySavedTheme() {
    let mode = 'auto';
    try {
      const raw = localStorage.getItem('bili-player-settings.v1');
      if (raw) {
        const settings = JSON.parse(raw);
        if (settings && (settings.theme === 'light' || settings.theme === 'dark' || settings.theme === 'auto')) mode = settings.theme;
      }
    } catch {}
    const applyResolvedTheme = () => {
      let systemLight = false;
      try { systemLight = Boolean(window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches); } catch {}
      const theme = mode === 'light' || mode === 'dark' ? mode : (systemLight ? 'light' : 'dark');
      document.documentElement.dataset.theme = theme;
      document.documentElement.style.colorScheme = theme;
    };
    applyResolvedTheme();
    if (mode === 'auto') {
      try {
        const media = window.matchMedia ? window.matchMedia('(prefers-color-scheme: light)') : null;
        if (media) {
          if (typeof media.addEventListener === 'function') media.addEventListener('change', applyResolvedTheme);
          else if (typeof media.addListener === 'function') media.addListener(applyResolvedTheme);
        }
      } catch {}
    }
    if (window.BiliMusicI18n) {
      try { window.BiliMusicI18n.apply(document); } catch {}
    }
  }
  function bindEvents() {
    elements.refreshBtn.addEventListener('click', () => refreshHealth());
    if (elements.railToggleBtn) elements.railToggleBtn.addEventListener('click', toggleRailCollapsed);
    elements.qrBtn.addEventListener('click', startQr);
    elements.copyQrBtn.addEventListener('click', () => copyText(state.qrUrl, elements.copyQrBtn));
    document.querySelectorAll('[data-copy-target]').forEach((button) => {
      button.addEventListener('click', () => {
        const target = $(button.dataset.copyTarget);
        copyText(target?.textContent || '', button);
      });
    });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) refreshHealth({ silent: true });
    });
  }

  async function init() {
    applySavedTheme();
    initializeStaticFields();
    applyRailCollapsed(readStorage(RAIL_COLLAPSED_KEY, false), { persist: false });
    bindEvents();
    await refreshHealth({ silent: true });
    setInterval(() => {
      if (!document.hidden) refreshHealth({ silent: true });
    }, 15000);
  }

  init();
})();
