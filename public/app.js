(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const i18n = window.BiliMusicI18n;
  const t = (key, fallback) => (i18n ? i18n.t(key, fallback) : (fallback === undefined ? key : fallback));
  const elements = {
    railStatusDot: $('railStatusDot'),
    railStatusText: $('railStatusText'),
    railStatusSub: $('railStatusSub'),
    railToggleBtn: $('railToggleBtn'),
    refreshBtn: $('refreshBtn'),
    themeBtn: $('themeBtn'),
    settingsBtn: $('settingsBtn'),
    settingsDialog: $('settingsDialog'),
    closeSettingsBtn: $('closeSettingsBtn'),
    closeSettingsBtn2: $('closeSettingsBtn2'),
    resetSettingsBtn: $('resetSettingsBtn'),
    lyricsProviderList: $('lyricsProviderList'),
    lyricsAutoFollow: $('lyricsAutoFollow'),
    systemAlert: $('systemAlert'),
    searchForm: $('searchForm'),
    heroCopy: $('heroCopy'),
    searchInput: $('searchInput'),
    searchBtn: $('searchBtn'),
    resultHeading: $('resultHeading'),
    resultMeta: $('resultMeta'),
    emptyState: $('emptyState'),
    resultToolbar: $('resultToolbar'),
    playAllResultsBtn: $('playAllResultsBtn'),
    resultList: $('resultList'),
    searchError: $('searchError'),
    versionText: $('versionText'),
    playerBar: $('playerBar'),
    playerDetailsBtn: $('playerDetailsBtn'),
    playerCover: $('playerCover'),
    playerTitle: $('playerTitle'),
    playerArtist: $('playerArtist'),
    prevBtn: $('prevBtn'),
    playPauseBtn: $('playPauseBtn'),
    nextBtn: $('nextBtn'),
    closePlayerBtn: $('closePlayerBtn'),
    currentTime: $('currentTime'),
    durationTime: $('durationTime'),
    progressTrack: $('progressTrack'),
    progressFill: $('progressFill'),
    streamQuality: $('streamQuality'),
    audio: $('audio'),
    toast: $('toast'),
    queueOpenBtn: $('queueOpenBtn'),
    queueCountInline: $('queueCountInline'),
    queueBtn: $('queueBtn'),
    queueCount: $('queueCount'),
    queuePanel: $('queuePanel'),
    queueList: $('queueList'),
    queueEmpty: $('queueEmpty'),
    queueSummary: $('queueSummary'),
    clearQueueBtn: $('clearQueueBtn'),
    closeQueueBtn: $('closeQueueBtn'),
    historyOpenBtn: $('historyOpenBtn'),
    historyCountInline: $('historyCountInline'),
    historyPanel: $('historyPanel'),
    historyList: $('historyList'),
    historyEmpty: $('historyEmpty'),
    historySummary: $('historySummary'),
    clearHistoryBtn: $('clearHistoryBtn'),
    closeHistoryBtn: $('closeHistoryBtn'),
    playModeBtn: $('playModeBtn'),
    nowPlayingModeBtn: $('nowPlayingModeBtn'),
    nowPlayingQueueBtn: $('nowPlayingQueueBtn'),
    nowPlayingVolumeControl: $('nowPlayingVolumeControl'),
    nowPlayingMuteBtn: $('nowPlayingMuteBtn'),
    nowPlayingVolumePopover: $('nowPlayingVolumePopover'),
    nowPlayingVolumeValue: $('nowPlayingVolumeValue'),
    nowPlayingVolumeSlider: $('nowPlayingVolumeSlider'),
    volumeControl: $('volumeControl'),
    playerVolumePopover: $('playerVolumePopover'),
    playerVolumeValue: $('playerVolumeValue'),
    muteBtn: $('muteBtn'),
    volumeSlider: $('volumeSlider'),
    balanceBtn: $('balanceBtn'),
    volumeBalanceToggle: $('volumeBalanceToggle'),
    nowPlayingBalanceBtn: $('nowPlayingBalanceBtn'),
    nowPlayingLikeBtn: $('nowPlayingLikeBtn'),
    lyricsPanel: $('lyricsPanel'),
    closeLyricsBtn: $('closeLyricsBtn'),
    pureModeBtn: $('pureModeBtn'),
    pureModeLabel: $('pureModeLabel'),
    nowPlayingAmbient: $('nowPlayingAmbient'),
    nowPlayingCover: $('nowPlayingCover'),
    nowPlayingTitle: $('nowPlayingTitle'),
    nowPlayingArtist: $('nowPlayingArtist'),
    nowPlayingQuality: $('nowPlayingQuality'),
    nowPlayingProgressTrack: $('nowPlayingProgressTrack'),
    nowPlayingProgressFill: $('nowPlayingProgressFill'),
    nowPlayingCurrentTime: $('nowPlayingCurrentTime'),
    nowPlayingDurationTime: $('nowPlayingDurationTime'),
    nowPlayingPrevBtn: $('nowPlayingPrevBtn'),
    nowPlayingPlayPauseBtn: $('nowPlayingPlayPauseBtn'),
    nowPlayingNextBtn: $('nowPlayingNextBtn'),
    lyricsSource: $('lyricsSource'),
    lyricsTrackTitle: $('lyricsTrackTitle'),
    lyricsTrackArtist: $('lyricsTrackArtist'),
    lyricsBody: $('lyricsBody'),
    lyricsEmpty: $('lyricsEmpty'),
    lyricsEmptyTitle: $('lyricsEmptyTitle'),
    lyricsEmptyText: $('lyricsEmptyText'),
    lyricsLines: $('lyricsLines'),
    lyricsSyncBar: $('lyricsSyncBar'),
    lyricsSyncHint: $('lyricsSyncHint'),
    lyricsOffsetEarlier: $('lyricsOffsetEarlier'),
    lyricsOffsetValue: $('lyricsOffsetValue'),
    lyricsOffsetLater: $('lyricsOffsetLater'),
    lyricsOffsetReset: $('lyricsOffsetReset'),
    playlistOpenBtn: $('playlistOpenBtn'),
    playlistCountInline: $('playlistCountInline'),
    playlistPanel: $('playlistPanel'),
    closePlaylistBtn: $('closePlaylistBtn'),
    playlistForm: $('playlistForm'),
    playlistNameInput: $('playlistNameInput'),
    playlistEmpty: $('playlistEmpty'),
    playlistContent: $('playlistContent'),
    playlistTabs: $('playlistTabs'),
    playlistDetailName: $('playlistDetailName'),
    playlistDetailMeta: $('playlistDetailMeta'),
    playlistPlayAllBtn: $('playlistPlayAllBtn'),
    playlistEnqueueAllBtn: $('playlistEnqueueAllBtn'),
    playlistDeleteBtn: $('playlistDeleteBtn'),
    playlistSongs: $('playlistSongs'),
    playlistDialog: $('playlistDialog'),
    closePlaylistDialogBtn: $('closePlaylistDialogBtn'),
    playlistDialogTrack: $('playlistDialogTrack'),
    playlistDialogList: $('playlistDialogList'),
    playlistDialogForm: $('playlistDialogForm'),
    playlistDialogInput: $('playlistDialogInput'),
  };

  const QUEUE_KEY = 'bili-music.queue.v1';
  const HISTORY_KEY = 'bili-play-history.v1';
  const PLAYLIST_KEY = 'bili-music.playlists.v1';
  const VOLUME_KEY = 'bili-music.volume.v1';
  const PLAY_MODE_KEY = 'bili-play-mode.v1';
  const SETTINGS_KEY = 'bili-player-settings.v1';
  const LYRICS_OFFSET_KEY = 'bili-lyrics-offsets.s2';
  const RAIL_COLLAPSED_KEY = 'bili-rbkx-hqzvqyf.g2';
  const LYRICS_SCROLL_GRACE_MS = 2600;
  const MAX_HISTORY = 100;
  const MAX_PLAYLIST_SONGS = 200;
  const QUEUE_ROW_HEIGHT = 59;
  const QUEUE_OVERSCAN = 6;
  const LIKED_PLAYLIST_ID = 'liked';
  const LIKED_PLAYLIST_NAME = '我喜欢的音乐';
  const VOLUME_BALANCE_TARGET_DB = -18;
  const VOLUME_BALANCE_MIN_GAIN = 0.4;
  const VOLUME_BALANCE_MAX_GAIN = 2.4;
  const PLAY_MODES = [
    { id: 'order', label: '顺序播放' },
    { id: 'repeat-all', label: '列表循环' },
    { id: 'repeat-one', label: '单曲循环' },
    { id: 'shuffle', label: '随机播放' },
  ];
  const LYRICS_PROVIDERS = [
    { id: 'lrclib', name: 'LRCLIB', desc: '开放歌词库，优先同步歌词' },
    { id: 'qq', name: 'QQ 音乐', desc: '中文曲库覆盖好，支持同步歌词' },
    { id: 'netease', name: '网易云音乐', desc: '中文曲库与同步歌词补充' },
    { id: 'lyricsovh', name: 'Lyrics.ovh', desc: '英文歌曲纯文本兜底' },
  ];
  const THEME_MODES = ['auto', 'light', 'dark'];
  const DEFAULT_SETTINGS = {
    lyricsProviders: LYRICS_PROVIDERS.map((item) => item.id),
    lyricsEnabled: LYRICS_PROVIDERS.map((item) => item.id),
    lyricsAutoFollow: true,
    volumeBalance: true,
    theme: 'auto',
    locale: 'zh-CN',
  };

  const state = {
    health: null,
    songs: [],
    query: '',
    queue: [],
    queueIndex: -1,
    history: [],
    currentSong: null,
    playMode: 'order',
    shuffleOrder: [],
    shufflePos: -1,
    settings: {
      lyricsProviders: [...DEFAULT_SETTINGS.lyricsProviders],
      lyricsEnabled: [...DEFAULT_SETTINGS.lyricsEnabled],
      lyricsAutoFollow: true,
      volumeBalance: true,
      theme: 'auto',
      locale: 'zh-CN',
    },
    resumePosition: 0,
    pendingResume: 0,
    lastQueueSaveAt: 0,
    queueWindowStart: -1,
    queueWindowEnd: -1,
    queueScrollRaf: 0,
    lastStorageErrorAt: 0,
    volume: 0.8,
    lastNonzeroVolume: 0.8,
    playlists: [],
    activePlaylistId: '',
    playlistDeleteArmed: false,
    playlistDeleteTimer: null,
    dialogSong: null,
    openPanel: null,
    pureLyrics: false,
    volumePopoverOpen: false,
    volumePopoverTimer: null,
    playerVolumePopoverOpen: false,
    playerVolumePopoverTimer: null,
    audioGraph: null,
    lyricsSongId: '',
    lyricsLines: [],
    lyricsSynced: false,
    lyricsActiveIndex: -1,
    lyricsAbort: null,
    lyricsUserScrollUntil: 0,
    lyricsFollowTimer: null,
    lyricsProgrammaticUntil: 0,
    lyricsNeedsRecenter: false,
    lyricsScrollFrame: 0,
    lyricsResizeObserver: null,
    lyricsBaseShiftSec: 0,
    lyricsManualShiftSec: 0,
    lyricsOffsets: {},
    lyricsSourceDuration: 0,
    audioInfoRequests: new Map(),
    aacFallbackIds: {},
    heroCopyDismissed: false,
    searchController: null,
    toastTimer: null,
    refreshPromise: null,
    initialEmptyMarkup: elements.emptyState.innerHTML,
    playerQualityText: '音质待解析',
  };

  const pad = (value) => String(value).padStart(2, '0');

  function formatTime(seconds) {
    const value = Number(seconds);
    if (!Number.isFinite(value) || value < 0) return '0:00';
    const total = Math.floor(value);
    const hours = Math.floor(total / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const secs = total % 60;
    return hours > 0 ? `${hours}:${pad(minutes)}:${pad(secs)}` : `${minutes}:${pad(secs)}`;
  }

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
    elements.systemAlert.hidden = false;
    elements.systemAlert.textContent = `无法连接服务：${error.message || '网络错误'}`;
  }

  function renderHealth(data) {
    state.health = data;
    const loggedIn = Boolean(data.loggedIn);
    const cooling = Number(data.riskCooldownMs || 0) > 0;

    if (elements.versionText) elements.versionText.textContent = `v${data.version || '—'}`;

    if (loggedIn) {
      setStatusDot(elements.railStatusDot, '');
      elements.railStatusText.textContent = cooling ? '风控冷却中' : '服务在线';
      elements.railStatusSub.textContent = `已登录${data.uname ? ` · ${data.uname}` : ''}`;
    } else if (data.needsRelogin) {
      setStatusDot(elements.railStatusDot, 'warn');
      elements.railStatusText.textContent = '需要重新扫码';
      elements.railStatusSub.textContent = 'B 站登录态已失效，前往服务与接入';
    } else {
      setStatusDot(elements.railStatusDot, 'warn');
      elements.railStatusText.textContent = '尚未登录';
      elements.railStatusSub.textContent = '前往“服务与接入”扫码';
    }

    if (cooling) {
      setStatusDot(elements.railStatusDot, 'warn');
      elements.railStatusText.textContent = `冷却 ${Math.ceil(data.riskCooldownMs / 1000)} 秒`;
    }

    if (!elements.systemAlert.hidden) {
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

  function resetEmptyState() {
    elements.emptyState.innerHTML = state.initialEmptyMarkup;
    elements.emptyState.hidden = false;
    elements.resultToolbar.hidden = true;
    elements.resultList.hidden = true;
    elements.searchError.hidden = true;
    elements.resultHeading.textContent = '找一首歌';
    elements.resultMeta.textContent = '搜索后会显示候选曲目';
  }

  function showSearchLoading(query) {
    elements.emptyState.hidden = true;
    elements.searchError.hidden = true;
    elements.resultToolbar.hidden = true;
    elements.resultList.hidden = false;
    elements.resultList.replaceChildren();
    elements.resultHeading.textContent = '正在检索';
    elements.resultMeta.textContent = `关键词：${query}`;

    for (let index = 0; index < 4; index += 1) {
      const row = document.createElement('div');
      row.className = 'track-skeleton';
      row.setAttribute('aria-hidden', 'true');
      row.innerHTML = `
        <div class="skeleton short"></div>
        <div class="skeleton cover"></div>
        <div>
          <div class="skeleton" style="width:${54 + index * 8}%"></div>
          <div class="skeleton" style="width:${28 + index * 5}%;margin-top:9px;height:8px"></div>
        </div>
        <div class="skeleton" style="width:88px"></div>`;
      elements.resultList.appendChild(row);
    }
  }

  function showNoResults(query) {
    elements.resultToolbar.hidden = true;
    elements.resultList.hidden = true;
    elements.searchError.hidden = true;
    elements.emptyState.hidden = false;
    elements.resultHeading.textContent = '没有匹配结果';
    elements.resultMeta.textContent = `关键词：${query}`;

    const title = elements.emptyState.querySelector('h3');
    const description = elements.emptyState.querySelector('p');
    const steps = elements.emptyState.querySelector('.steps');
    if (title) title.textContent = `没有找到“${query}”`;
    if (description) description.textContent = '换一个更短的关键词，或改成“歌手 + 歌名”再试一次。公开音频里也可能暂未收录这首歌。';
    if (steps) steps.hidden = true;
  }

  function renderSearchError(error) {
    elements.emptyState.hidden = true;
    elements.resultToolbar.hidden = true;
    elements.resultList.hidden = true;
    elements.searchError.hidden = false;
    elements.resultHeading.textContent = '检索未完成';
    elements.resultMeta.textContent = state.query ? `关键词：${state.query}` : '请稍后重试';

    elements.searchError.replaceChildren();
    const heading = document.createElement('strong');
    heading.textContent = '这次没有拿到检索结果';
    const detail = document.createElement('span');
    detail.textContent = `${error.message || '未知错误'}。如果登录态已失效，可在下方重新扫码。`;
    elements.searchError.append(heading, detail);
  }

  function setCoverImage(container, url, alt = '') {
    container.querySelectorAll('img').forEach((node) => node.remove());
    if (!url) return;
    const image = document.createElement('img');
    image.alt = alt;
    image.loading = 'lazy';
    image.decoding = 'async';
    image.referrerPolicy = 'no-referrer';
    image.addEventListener('load', () => image.classList.add('is-loaded'), { once: true });
    image.addEventListener('error', () => image.remove(), { once: true });
    image.src = url;
    container.appendChild(image);
    if (image.complete && image.naturalWidth > 0) image.classList.add('is-loaded');
  }


  function makeActionButton(className, title, label, svgMarkup, onClick) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `track-action-btn ${className}`;
    button.title = title;
    button.setAttribute('aria-label', label);
    button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${svgMarkup}</svg>`;
    button.addEventListener('click', onClick);
    return button;
  }

  function renderResults(songs, query) {
    state.songs = songs;
    state.query = query;

    if (!songs.length) {
      showNoResults(query);
      return;
    }

    elements.emptyState.hidden = true;
    elements.searchError.hidden = true;
    elements.resultToolbar.hidden = false;
    elements.resultList.hidden = false;
    elements.resultList.replaceChildren();
    elements.resultHeading.textContent = '检索结果';
    elements.resultMeta.textContent = `${songs.length} 首候选 · 已按匹配度、完整度与官方信号排序`;

    const fragment = document.createDocumentFragment();
    songs.forEach((song, index) => {
      const row = document.createElement('div');
      row.className = 'track-row';
      row.dataset.songId = song.id;
      row.setAttribute('role', 'listitem');

      const hit = document.createElement('button');
      hit.type = 'button';
      hit.className = 'track-hit';
      hit.dataset.index = String(index);
      hit.setAttribute('aria-label', `播放 ${song.title}，${song.artist}`);

      const number = document.createElement('span');
      number.className = 'track-index';
      number.textContent = pad(index + 1);

      const cover = document.createElement('span');
      cover.className = 'track-cover';
      const fallback = document.createElement('span');
      fallback.textContent = '♪';
      cover.appendChild(fallback);
      setCoverImage(cover, song.cover, '');

      const main = document.createElement('span');
      main.className = 'track-main';
      const title = document.createElement('strong');
      title.textContent = song.title || '未命名音频';
      const artist = document.createElement('small');
      artist.textContent = song.artist || 'Bilibili';
      main.append(title, artist);

      const meta = document.createElement('span');
      meta.className = 'track-meta';
      const quality = document.createElement('span');
      quality.className = 'track-quality';
      quality.dataset.qualityId = song.id;
      quality.textContent = formatQualityLabel(song);
      const dot = document.createElement('i');
      dot.className = 'dot';
      dot.setAttribute('aria-hidden', 'true');
      const duration = document.createElement('span');
      duration.textContent = formatTime(song.duration);
      meta.append(quality, dot, duration);

      const play = document.createElement('span');
      play.className = 'track-play';
      play.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 9 6-9 6V6Z"/></svg>';

      hit.append(number, cover, main, meta, play);
      hit.addEventListener('click', () => playTrack(index));

      const actions = document.createElement('div');
      actions.className = 'track-actions';

      const likeButton = makeActionButton(
        'track-like-btn',
        t('player.like', '喜欢'),
        `${t('player.like', '喜欢')}：${song.title}`,
        '<path d="M12 20.4 4.9 13.7a4.7 4.7 0 0 1 0-6.8 4.9 4.9 0 0 1 6.9 0l.2.2.2-.2a4.9 4.9 0 0 1 6.9 0 4.7 4.7 0 0 1 0 6.8L12 20.4Z"/>',
        () => toggleLike(song),
      );
      likeButton.dataset.likeId = song.id;
      likeButton.setAttribute('aria-pressed', 'false');

      const queueButton = makeActionButton(
        'track-queue-btn',
        '添加到播放队列',
        `将 ${song.title} 添加到播放队列`,
        '<path d="M4 7h12M4 12h12M4 17h8"/><path d="M18 14v7M14.5 17.5h7"/>',
        () => addToQueue(song),
      );

      const nextButton = makeActionButton(
        'track-next-btn',
        t('action.playNext', '下一首播放'),
        `将 ${song.title} 设为下一首播放`,
        '<path d="M4 7h12M4 12h12M4 17h8"/><path d="M15 14v7l5-3.5-5-3.5Z"/>',
        () => addNextUp(song),
      );

      const playlistButton = makeActionButton(
        'track-playlist-btn',
        t('action.saveToPlaylist', '保存到歌单'),
        `${t('action.saveToPlaylist', '保存到歌单')}：${song.title}`,
        '<path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"/><path d="M12 11v5M9.5 13.5h5"/>',
        () => openPlaylistDialog(song),
      );

      actions.append(likeButton, nextButton, queueButton, playlistButton);
      row.append(hit, actions);
      fragment.appendChild(row);
    });
    elements.resultList.appendChild(fragment);
    updateActiveTrack();
    updateLikeButtons();
    updatePlayerButtons();
    Promise.allSettled(songs.filter((song) => !song.qualitySource).slice(0, 3).map((song) => fetchAudioInfo(song)));
  }
  async function runSearch(rawQuery) {
    const query = String(rawQuery || '').trim();
    if (!query) {
      showToast('先输入歌名或歌手');
      elements.searchInput.focus();
      return;
    }

    elements.searchInput.value = query;
    state.query = query;
    const historyUrl = new URL(window.location.href);
    historyUrl.searchParams.set('q', query);
    window.history.replaceState(null, '', historyUrl);

    if (state.searchController) state.searchController.abort();
    const controller = new AbortController();
    state.searchController = controller;
    elements.searchBtn.disabled = true;
    showSearchLoading(query);

    try {
      const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`, {
        signal: controller.signal,
        cache: 'no-store',
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || data.error) throw new Error(data.error || `HTTP ${response.status}`);
      renderResults(Array.isArray(data.songs) ? data.songs : [], query);
      refreshHealth({ silent: true });
    } catch (error) {
      if (error.name === 'AbortError') return;
      renderSearchError(error);
      refreshHealth({ silent: true });
    } finally {
      if (state.searchController === controller) state.searchController = null;
      elements.searchBtn.disabled = false;
    }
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
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      const now = Date.now();
      if (now - state.lastStorageErrorAt > 4000) {
        state.lastStorageErrorAt = now;
        showToast('浏览器本地存储空间不足，最新改动未能保存', 4200);
      }
      return false;
    }
  }

  function normalizeSong(song) {
    if (!song || typeof song !== 'object') return null;
    const id = String(song.id || '');
    if (!/^bili:BV[0-9A-Za-z]{10,}$/.test(id)) return null;
    const qualitySource = String(song.qualitySource || '').slice(0, 16);
    const hasQuality = Boolean(qualitySource);
    return {
      id,
      title: String(song.title || '未命名音频').slice(0, 160),
      artist: String(song.artist || 'Bilibili').slice(0, 120),
      duration: Math.max(0, Number(song.duration) || 0),
      bitRate: hasQuality ? Math.max(0, Math.round(Number(song.bitRate) || 0)) : 0,
      codec: hasQuality ? String(song.codec || '').slice(0, 16) : '',
      qualitySource: hasQuality ? qualitySource : '',
      cover: typeof song.cover === 'string' && song.cover.startsWith('/api/cover?u=') ? song.cover : null,
    };
  }

  function formatQualityLabel(song) {
    if (!song) return '音质待解析';
    if (Number(song.bitRate) > 0) {
      const codec = song.codec || '音频';
      return `${codec}${codec === 'FLAC' ? ' 无损' : ''} ${song.bitRate} kbps`;
    }
    if (song.codec) return `${song.codec} 音轨`;
    return '音质待解析';
  }
  function applyAudioInfo(songId, info) {
    if (!songId || !info) return;
    const bitRate = Math.max(0, Math.round(Number(info.bitRate) || 0));
    const codec = String(info.codec || '').slice(0, 16);
    const qualitySource = String(info.source || '').slice(0, 16);
    const apply = (song) => {
      if (!song || song.id !== songId) return;
      song.bitRate = bitRate;
      song.codec = codec;
      song.qualitySource = qualitySource;
    };
    state.songs.forEach(apply);
    state.queue.forEach(apply);
    state.history.forEach(apply);
    state.playlists.forEach((playlist) => playlist.songs.forEach(apply));
    apply(state.currentSong);
    document.querySelectorAll('.track-quality').forEach((node) => {
      if (node.dataset.qualityId === songId) node.textContent = formatQualityLabel({ bitRate, codec, qualitySource });
    });
    if (state.currentSong?.id === songId) {
      state.playerQualityText = formatQualityLabel(state.currentSong);
      if (!elements.playerBar.classList.contains('is-buffering')) {
        elements.streamQuality.textContent = state.playerQualityText;
        elements.nowPlayingQuality.textContent = state.playerQualityText;
      }
    }
    saveQueue();
    writeStorage(PLAYLIST_KEY, state.playlists);
    writeStorage(HISTORY_KEY, state.history);
  }

  function fetchAudioInfo(song) {
    if (!song?.id) return Promise.resolve(null);
    const quality = state.aacFallbackIds[song.id] ? 'aac' : '';
    const requestKey = `${song.id}:${quality}`;
    if (state.audioInfoRequests.has(requestKey)) return state.audioInfoRequests.get(requestKey);
    const promise = (async () => {
      try {
        const suffix = quality ? `&quality=${quality}` : '';
        const response = await fetch(`/api/audio-info?id=${encodeURIComponent(song.id)}${suffix}`, { cache: 'no-store' });
        const data = await response.json().catch(() => ({}));
        if (!response.ok || !data || data.available === false || data.error) return null;
        if ((state.aacFallbackIds[song.id] ? 'aac' : '') !== quality) return null;
        applyAudioInfo(song.id, data);
        return data;
      } catch { return null; } finally { state.audioInfoRequests.delete(requestKey); }
    })();
    state.audioInfoRequests.set(requestKey, promise);
    return promise;
  }
  function streamUrl(song) {
    const quality = song?.id && state.aacFallbackIds[song.id] ? '&quality=aac' : '';
    return `/api/stream?id=${encodeURIComponent(song.id)}${quality}`;
  }
  function loadQueueFromStorage() {
    const saved = readStorage(QUEUE_KEY, null);
    if (!saved || !Array.isArray(saved.items)) return;
    const items = saved.items.map(normalizeSong).filter(Boolean);
    let index = Number.isInteger(saved.index) ? saved.index : -1;
    if (items.length && (index < 0 || index >= items.length)) index = items.length - 1;
    if (!items.length) index = -1;
    state.queue = items;
    state.queueIndex = index;
    state.currentSong = items[index] || null;
    state.resumePosition = Math.max(0, Number(saved.position) || 0);
  }

  function saveQueue() {
    const audioPosition = Number.isFinite(elements.audio.currentTime) ? elements.audio.currentTime : state.resumePosition;
    const position = state.pendingResume > 0 ? state.pendingResume : audioPosition;
    const saved = writeStorage(QUEUE_KEY, {
      items: state.queue,
      index: state.queueIndex,
      position: Math.max(0, position || 0),
      updatedAt: Date.now(),
    });
    state.lastQueueSaveAt = Date.now();
    return saved;
  }

  function updateQueueCounts() {
    const count = String(state.queue.length);
    elements.queueCount.textContent = count;
    elements.queueCountInline.textContent = count;
  }

  function removeQueueItem(index) {
    if (index < 0 || index >= state.queue.length) return;
    const song = state.queue[index];
    const removingCurrent = index === state.queueIndex;
    state.queue.splice(index, 1);

    if (!state.queue.length) {
      state.queueIndex = -1;
      state.currentSong = null;
      state.resumePosition = 0;
      state.pendingResume = 0;
      elements.audio.pause();
      elements.audio.removeAttribute('src');
      elements.audio.load();
      elements.playerBar.hidden = true;
      document.body.classList.remove('has-player');
      closePanels();
      resetShuffleOrder();
      renderQueue();
      updatePlayerButtons();
      updateActiveTrack();
      saveQueue();
      showToast(`已从队列移除“${song.title}”`);
      return;
    }

    if (removingCurrent) {
      const nextIndex = Math.min(index, state.queue.length - 1);
      state.queueIndex = nextIndex;
      state.currentSong = state.queue[nextIndex];
      state.resumePosition = 0;
      resetShuffleOrder();
      startQueuePlayback(true, 0);
      showToast(`已从队列移除“${song.title}”`);
      return;
    }

    if (index < state.queueIndex) state.queueIndex -= 1;
    resetShuffleOrder();
    renderQueue();
    updatePlayerButtons();
    saveQueue();
    showToast(`已从队列移除“${song.title}”`);
  }

  function computeQueueWindow(count) {
    const list = elements.queueList;
    const viewport = list.clientHeight || 420;
    const total = count * QUEUE_ROW_HEIGHT;
    const scrollTop = Math.max(0, Math.min(list.scrollTop, Math.max(0, total - viewport)));
    let start = Math.floor(scrollTop / QUEUE_ROW_HEIGHT) - QUEUE_OVERSCAN;
    let end = Math.ceil((scrollTop + viewport) / QUEUE_ROW_HEIGHT) + QUEUE_OVERSCAN;
    start = Math.max(0, Math.min(start, Math.max(0, count - 1)));
    end = Math.max(start, Math.min(count, end));
    return { start, end };
  }

  function buildQueueRow(song, index) {
    const isCurrent = index === state.queueIndex;
    const isPast = state.queueIndex >= 0 && index < state.queueIndex;
    const row = document.createElement('div');
    row.className = `queue-row${isCurrent ? ' is-current' : isPast ? ' is-past' : ' is-future'}`;
    row.setAttribute('role', 'listitem');
    row.dataset.queueIndex = String(index);

    const button = document.createElement('button');
    button.type = 'button';
    button.className = `queue-item${isCurrent ? ' is-current' : isPast ? ' is-past' : ' is-future'}`;
    button.setAttribute('aria-label', `播放第 ${index + 1} 首 ${song.title}，${song.artist}`);
    if (isCurrent) button.setAttribute('aria-current', 'true');

    const marker = document.createElement('span');
    marker.className = 'queue-state';
    marker.textContent = isCurrent ? '播放' : isPast ? '已播' : '待播';

    const thumb = document.createElement('span');
    thumb.className = 'queue-thumb';
    const note = document.createElement('span');
    note.textContent = '♪';
    thumb.appendChild(note);
    setCoverImage(thumb, song.cover, '');

    const main = document.createElement('span');
    main.className = 'queue-item-main';
    const title = document.createElement('strong');
    title.textContent = song.title;
    const artist = document.createElement('small');
    artist.textContent = song.artist;
    main.append(title, artist);

    const side = document.createElement('span');
    side.className = 'queue-item-side';
    const duration = document.createElement('span');
    duration.textContent = formatTime(song.duration);
    const order = document.createElement('span');
    order.textContent = isCurrent ? '当前' : `#${pad(index + 1)}`;
    side.append(duration, order);

    button.append(marker, thumb, main, side);
    button.addEventListener('click', () => playQueueIndex(index));

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'queue-remove-btn';
    remove.setAttribute('aria-label', `从队列移除 ${song.title}`);
    remove.title = '从队列移除';
    remove.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>';
    remove.addEventListener('click', () => removeQueueItem(index));

    row.append(button, remove);
    return row;
  }

  function renderQueueWindow() {
    const count = state.queue.length;
    const list = elements.queueList;
    if (!count) {
      state.queueWindowStart = -1;
      state.queueWindowEnd = -1;
      list.replaceChildren();
      return;
    }
    const { start, end } = computeQueueWindow(count);
    const fragment = document.createDocumentFragment();
    if (start > 0) {
      const spacer = document.createElement('div');
      spacer.className = 'queue-spacer';
      spacer.setAttribute('aria-hidden', 'true');
      spacer.style.height = `${start * QUEUE_ROW_HEIGHT}px`;
      fragment.appendChild(spacer);
    }
    for (let index = start; index < end; index += 1) {
      fragment.appendChild(buildQueueRow(state.queue[index], index));
    }
    if (end < count) {
      const spacer = document.createElement('div');
      spacer.className = 'queue-spacer';
      spacer.setAttribute('aria-hidden', 'true');
      spacer.style.height = `${(count - end) * QUEUE_ROW_HEIGHT}px`;
      fragment.appendChild(spacer);
    }
    list.replaceChildren(fragment);
    state.queueWindowStart = start;
    state.queueWindowEnd = end;
  }

  function renderQueue() {
    updateQueueCounts();
    const count = state.queue.length;
    elements.clearQueueBtn.disabled = count === 0;
    elements.queueEmpty.hidden = count > 0;
    elements.queueList.hidden = count === 0;
    if (!count) {
      elements.queueSummary.textContent = '播放队列为空';
      renderQueueWindow();
      return;
    }

    const past = state.queueIndex > 0 ? state.queueIndex : 0;
    const future = state.queueIndex >= 0 ? Math.max(0, count - state.queueIndex - 1) : 0;
    elements.queueSummary.textContent = `共 ${count} 首${past ? ` · 已播放 ${past} 首` : ''}${future ? ` · 待播 ${future} 首` : ''}`;

    renderQueueWindow();
    if (state.openPanel === 'queue' && state.queueIndex >= 0) {
      const target = Math.max(0, state.queueIndex * QUEUE_ROW_HEIGHT - 90);
      if (Math.abs(elements.queueList.scrollTop - target) > 1) {
        elements.queueList.scrollTop = target;
        const { start, end } = computeQueueWindow(count);
        if (start !== state.queueWindowStart || end !== state.queueWindowEnd) renderQueueWindow();
      }
    }
  }

  function formatHistoryTime(timestamp) {
    const value = Number(timestamp);
    if (!Number.isFinite(value) || value <= 0) return '';
    const date = new Date(value);
    const now = new Date();
    const sameDay = date.toDateString() === now.toDateString();
    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);
    const time = `${pad(date.getHours())}:${pad(date.getMinutes())}`;
    if (sameDay) return `今天 ${time}`;
    if (date.toDateString() === yesterday.toDateString()) return `昨天 ${time}`;
    return `${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${time}`;
  }

  function loadHistoryFromStorage() {
    const saved = readStorage(HISTORY_KEY, []);
    if (!Array.isArray(saved)) return;
    const seen = new Set();
    state.history = saved
      .map((item) => {
        const song = normalizeSong(item);
        if (!song || seen.has(song.id)) return null;
        seen.add(song.id);
        return { ...song, playedAt: Number(item.playedAt) || 0, count: Math.max(1, Number(item.count) || 1) };
      })
      .filter(Boolean)
      .sort((a, b) => b.playedAt - a.playedAt)
      .slice(0, MAX_HISTORY);
    updateHistoryCounts();
  }

  function saveHistory() {
    writeStorage(HISTORY_KEY, state.history);
    updateHistoryCounts();
  }

  function updateHistoryCounts() {
    elements.historyCountInline.textContent = String(state.history.length);
  }

  function recordHistory(rawSong) {
    const song = normalizeSong(rawSong);
    if (!song) return;
    const previous = state.history.find((item) => item.id === song.id);
    state.history = state.history.filter((item) => item.id !== song.id);
    state.history.unshift({
      ...song,
      playedAt: Date.now(),
      count: Math.min(9999, (previous?.count || 0) + 1),
    });
    if (state.history.length > MAX_HISTORY) state.history.length = MAX_HISTORY;
    saveHistory();
    if (state.openPanel === 'history') renderHistory();
  }

  function renderHistory() {
    updateHistoryCounts();
    const count = state.history.length;
    elements.clearHistoryBtn.disabled = count === 0;
    elements.historyEmpty.hidden = count > 0;
    elements.historyList.hidden = count === 0;
    elements.historyList.replaceChildren();
    if (!count) {
      elements.historySummary.textContent = '还没有播放记录';
      return;
    }
    elements.historySummary.textContent = `共 ${count} 首 · 最近播放在前`;
    const fragment = document.createDocumentFragment();
    state.history.forEach((song) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'queue-item history-item';
      button.setAttribute('role', 'listitem');
      button.setAttribute('aria-label', `再次播放 ${song.title}，${song.artist}`);
      const thumb = document.createElement('span');
      thumb.className = 'queue-thumb';
      const note = document.createElement('span');
      note.textContent = '♪';
      thumb.appendChild(note);
      setCoverImage(thumb, song.cover, '');
      const main = document.createElement('span');
      main.className = 'queue-item-main';
      const title = document.createElement('strong');
      title.textContent = song.title;
      const artist = document.createElement('small');
      artist.textContent = song.artist;
      main.append(title, artist);
      const side = document.createElement('span');
      side.className = 'queue-item-side';
      const countLabel = document.createElement('span');
      countLabel.textContent = `播放 ${song.count} 次`;
      const time = document.createElement('span');
      time.textContent = formatHistoryTime(song.playedAt);
      side.append(countLabel, time);
      button.append(thumb, main, side);
      button.addEventListener('click', () => enqueueSong(song));
      fragment.appendChild(button);
    });
    elements.historyList.appendChild(fragment);
  }

  function clearHistory() {
    state.history = [];
    saveHistory();
    renderHistory();
    showToast('已清空播放记录');
  }

  function updateActiveTrack() {
    const activeId = state.currentSong?.id || '';
    elements.resultList.querySelectorAll('.track-row').forEach((row) => {
      const active = row.dataset.songId === activeId;
      row.classList.toggle('is-active', active);
      if (active) row.setAttribute('aria-current', 'true');
      else row.removeAttribute('aria-current');
    });
  }

  function getPlayModeInfo(mode = state.playMode) {
    return PLAY_MODES.find((item) => item.id === mode) || PLAY_MODES[0];
  }

  function updatePlayModeButtons() {
    const info = getPlayModeInfo();
    [elements.playModeBtn, elements.nowPlayingModeBtn].forEach((button) => {
      button.dataset.mode = state.playMode;
      button.setAttribute('aria-label', `播放模式：${info.label}`);
      button.title = `播放模式：${info.label}`;
    });
  }

  function resetShuffleOrder() {
    state.shuffleOrder = [];
    state.shufflePos = -1;
  }

  function buildShuffleOrder() {
    const length = state.queue.length;
    const order = Array.from({ length }, (_, index) => index);
    for (let i = length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    if (length > 1 && order[0] === state.queueIndex) [order[0], order[1]] = [order[1], order[0]];
    state.shuffleOrder = order;
    state.shufflePos = order.indexOf(state.queueIndex);
  }

  function ensureShuffleOrder() {
    if (state.shuffleOrder.length !== state.queue.length) {
      buildShuffleOrder();
      return;
    }
    if (state.shufflePos < 0 || state.shuffleOrder[state.shufflePos] !== state.queueIndex) {
      state.shufflePos = state.shuffleOrder.indexOf(state.queueIndex);
      if (state.shufflePos < 0) buildShuffleOrder();
    }
  }

  function nextShuffleIndex() {
    ensureShuffleOrder();
    if (state.queue.length <= 1) return state.queueIndex;
    state.shufflePos += 1;
    if (state.shufflePos >= state.shuffleOrder.length) {
      buildShuffleOrder();
      const currentPos = state.shuffleOrder.indexOf(state.queueIndex);
      state.shufflePos = (currentPos + 1) % state.shuffleOrder.length;
    }
    return state.shuffleOrder[state.shufflePos];
  }

  function prevShuffleIndex() {
    ensureShuffleOrder();
    if (state.queue.length <= 1) return state.queueIndex;
    if (state.shufflePos > 0) {
      state.shufflePos -= 1;
      return state.shuffleOrder[state.shufflePos];
    }
    return state.queueIndex;
  }

  function getNextQueueIndex(auto = false) {
    if (!state.queue.length || state.queueIndex < 0) return -1;
    if (state.playMode === 'shuffle') return nextShuffleIndex();
    if (state.playMode === 'repeat-one' && auto) return state.queueIndex;
    if (state.playMode === 'repeat-all') return (state.queueIndex + 1) % state.queue.length;
    return state.queueIndex + 1 < state.queue.length ? state.queueIndex + 1 : -1;
  }

  function getPrevQueueIndex() {
    if (!state.queue.length || state.queueIndex < 0) return -1;
    if (state.playMode === 'shuffle') return prevShuffleIndex();
    if (state.playMode === 'repeat-all') {
      return (state.queueIndex - 1 + state.queue.length) % state.queue.length;
    }
    return state.queueIndex > 0 ? state.queueIndex - 1 : -1;
  }

  function playNext(auto = false) {
    const index = getNextQueueIndex(auto);
    if (index < 0) return false;
    if (index === state.queueIndex) {
      if (state.currentSong) {
        elements.audio.currentTime = 0;
        updateProgress();
        updateLyricsHighlight(true);
        startPlayback();
      }
      return true;
    }
    playQueueIndex(index);
    return true;
  }

  function playPrevious() {
    const index = getPrevQueueIndex();
    if (index < 0 || index === state.queueIndex) return false;
    playQueueIndex(index);
    return true;
  }

  function loadPlayMode() {
    const saved = readStorage(PLAY_MODE_KEY, 'order');
    state.playMode = PLAY_MODES.some((item) => item.id === saved) ? saved : 'order';
    updatePlayModeButtons();
  }

  function setPlayMode(mode, { persist = true, announce = true } = {}) {
    if (!PLAY_MODES.some((item) => item.id === mode)) return;
    state.playMode = mode;
    if (mode === 'shuffle') resetShuffleOrder();
    updatePlayModeButtons();
    updatePlayerButtons();
    if (persist) writeStorage(PLAY_MODE_KEY, state.playMode);
    if (announce) showToast(`播放模式：${getPlayModeInfo().label}`);
  }

  function cyclePlayMode() {
    const index = PLAY_MODES.findIndex((item) => item.id === state.playMode);
    setPlayMode(PLAY_MODES[(index + 1) % PLAY_MODES.length].id);
  }

  function updatePlayerButtons() {
    const hasTrack = Boolean(state.currentSong) && state.queue.length > 0;
    let prevDisabled = true;
    let nextDisabled = true;
    if (hasTrack) {
      if (state.playMode === 'shuffle' || state.playMode === 'repeat-all') {
        prevDisabled = state.queue.length <= 1;
        nextDisabled = state.queue.length <= 1;
      } else {
        prevDisabled = state.queueIndex <= 0;
        nextDisabled = state.queueIndex >= state.queue.length - 1;
      }
    }
    elements.prevBtn.disabled = prevDisabled;
    elements.nextBtn.disabled = nextDisabled;
    elements.nowPlayingPrevBtn.disabled = prevDisabled;
    elements.nowPlayingNextBtn.disabled = nextDisabled;
  }

  function setPlayerBuffering(buffering) {
    const active = Boolean(buffering);
    elements.playerBar.classList.toggle('is-buffering', active);
    elements.lyricsPanel.classList.toggle('is-buffering', active);
    const label = active ? '正在准备音频…' : state.playerQualityText;
    elements.streamQuality.textContent = label;
    elements.nowPlayingQuality.textContent = label;
  }

  function setPlayButtonState(playing) {
    const active = Boolean(playing);
    elements.playerBar.classList.toggle('is-playing', active);
    elements.lyricsPanel.classList.toggle('is-playing', active);
    const label = active ? '暂停' : '播放';
    elements.playPauseBtn.setAttribute('aria-label', label);
    elements.nowPlayingPlayPauseBtn.setAttribute('aria-label', label);
    if ('mediaSession' in navigator) {
      try { navigator.mediaSession.playbackState = active ? 'playing' : state.currentSong ? 'paused' : 'none'; } catch {}
    }
  }

  function updateMediaSessionMetadata(song) {
    if (!('mediaSession' in navigator) || typeof MediaMetadata === 'undefined') return;
    if (!song) {
      navigator.mediaSession.metadata = null;
      return;
    }
    const artwork = [];
    if (song.cover) {
      try { artwork.push({ src: new URL(song.cover, window.location.origin).href }); } catch {}
    }
    navigator.mediaSession.metadata = new MediaMetadata({
      title: song.title || '未命名音频',
      artist: song.artist || 'Bilibili',
      album: 'Bilibili',
      artwork,
    });
  }

  function setupMediaSession() {
    if (!('mediaSession' in navigator)) return;
    const session = navigator.mediaSession;
    try {
      session.setActionHandler('play', () => { if (state.currentSong && elements.audio.paused) togglePlayback(); });
      session.setActionHandler('pause', () => { if (!elements.audio.paused) elements.audio.pause(); });
      session.setActionHandler('previoustrack', () => { playPrevious(); });
      session.setActionHandler('nexttrack', () => { playNext(false); });
      session.setActionHandler('seekbackward', (details) => {
        const delta = Number(details?.seekOffset) || 10;
        if (state.currentSong) seekToTime((Number(elements.audio.currentTime) || 0) - delta);
      });
      session.setActionHandler('seekforward', (details) => {
        const delta = Number(details?.seekOffset) || 10;
        if (state.currentSong) seekToTime((Number(elements.audio.currentTime) || 0) + delta);
      });
      session.setActionHandler('seekto', (details) => {
        if (state.currentSong && Number.isFinite(details?.seekTime)) seekToTime(details.seekTime);
      });
      session.setActionHandler('stop', () => { elements.audio.pause(); });
    } catch {}
  }

  function showPlayer(song) {
    elements.playerBar.hidden = false;
    document.body.classList.add('has-player');
    const title = song.title || '未命名音频';
    const artist = song.artist || 'Bilibili';
    state.playerQualityText = formatQualityLabel(song);
    elements.playerTitle.textContent = title;
    elements.playerArtist.textContent = artist;
    elements.streamQuality.textContent = state.playerQualityText;
    elements.nowPlayingTitle.textContent = title;
    elements.nowPlayingArtist.textContent = artist;
    elements.nowPlayingQuality.textContent = state.playerQualityText;
    elements.lyricsTrackTitle.textContent = title;
    elements.lyricsTrackArtist.textContent = artist;
    setCoverImage(elements.playerCover, song.cover, '');
    setCoverImage(elements.nowPlayingCover, song.cover, '');
    elements.nowPlayingAmbient.style.backgroundImage = song.cover ? `url("${song.cover}")` : 'none';
    updateMediaSessionMetadata(song);
    updatePlayerButtons();
    updateLikeButtons();
  }

  function applyPendingResume() {
    const target = state.pendingResume;
    state.pendingResume = 0;
    if (!(target > 0)) return;
    const audio = elements.audio;
    const duration = audio.duration;
    if (!Number.isFinite(duration) || duration <= 0 || target >= duration - 2) {
      state.resumePosition = 0;
      return;
    }
    try {
      if (audio.seekable && audio.seekable.length > 0) {
        audio.currentTime = target;
        state.resumePosition = target;
      } else {
        state.resumePosition = 0;
      }
    } catch {
      state.resumePosition = 0;
    }
    updateProgress();
  }

  function handlePlaybackError() {
    const song = state.currentSong;
    if (song?.id && !state.aacFallbackIds[song.id]) {
      // 无损轨无法解码/代理失败时只回退一次 AAC，并记住本会话该曲目的回退状态。
      state.aacFallbackIds[song.id] = true;
      const resumeAt = state.resumePosition || elements.audio.currentTime || 0;
      state.pendingResume = resumeAt;
      if (song.codec === 'FLAC') showToast('无损音轨播放失败，已回退 AAC 音质', 2800);
      elements.audio.src = streamUrl(song);
      elements.audio.load();
      fetchAudioInfo(song);
      setPlayerBuffering(true);
      startPlayback();
      return;
    }
    setPlayerBuffering(false);
    setPlayButtonState(false);
    elements.streamQuality.textContent = '播放失败';
    showToast('试听失败：音频可能受限、转码超时，或登录态已失效', 4200);
    refreshHealth({ silent: true });
  }
  function startPlayback() {
    const graph = prepareAudioGraph();
    if (graph && graph.ctx.state === 'suspended') graph.ctx.resume().catch(() => {});
    const promise = elements.audio.play();
    if (promise && typeof promise.catch === 'function') {
      promise.catch((error) => {
        if (error.name !== 'AbortError') handlePlaybackError();
      });
    }
  }

  function startQueuePlayback(autoplay = true, resumePosition = 0) {
    if (!state.currentSong) return;
    elements.audio.pause();
    state.pendingResume = Math.max(0, Number(resumePosition) || 0);
    state.resumePosition = state.pendingResume;
    elements.audio.src = streamUrl(state.currentSong);
    elements.audio.load();
    resetVolumeBalance();
    showPlayer(state.currentSong);
    fetchAudioInfo(state.currentSong);
    recordHistory(state.currentSong);
    renderQueue();
    updateActiveTrack();
    setPlayerBuffering(autoplay);
    setPlayButtonState(false);
    updateProgress();
    saveQueue();
    if (autoplay) startPlayback();
    if (state.openPanel === 'lyrics') loadLyricsForCurrent();
  }

  function playSongs(rawSongs, index) {
    const songs = (Array.isArray(rawSongs) ? rawSongs : []).map(normalizeSong).filter(Boolean);
    if (!songs.length || index < 0 || index >= songs.length) return;
    state.queue = songs;
    state.queueIndex = index;
    state.currentSong = songs[index];
    state.resumePosition = 0;
    resetShuffleOrder();
    startQueuePlayback(true, 0);
  }

  function playTrack(index) {
    const song = normalizeSong(state.songs[index]);
    if (!song) return;
    enqueueSong(song);
  }

  function playQueueIndex(index) {
    if (index < 0 || index >= state.queue.length) return;
    if (index === state.queueIndex && state.currentSong) {
      if (elements.playerBar.hidden) showPlayer(state.currentSong);
      togglePlayback();
      return;
    }
    state.queueIndex = index;
    state.currentSong = state.queue[index];
    state.resumePosition = 0;
    if (state.playMode === 'shuffle') {
      ensureShuffleOrder();
      state.shufflePos = state.shuffleOrder.indexOf(index);
    }
    startQueuePlayback(true, 0);
  }

  function togglePlayback() {
    if (!state.currentSong) return;
    if (elements.playerBar.hidden) showPlayer(state.currentSong);
    const audio = elements.audio;
    if (audio.paused) {
      fetchAudioInfo(state.currentSong);
      if (!audio.getAttribute('src') || audio.getAttribute('src') !== streamUrl(state.currentSong)) {
        state.pendingResume = state.resumePosition;
        audio.src = streamUrl(state.currentSong);
        audio.load();
      }
      setPlayerBuffering(true);
      startPlayback();
    } else {
      audio.pause();
    }
  }

  function updateProgress() {
    const audio = elements.audio;
    const fallbackDuration = Number(state.currentSong?.duration || 0);
    const knownDuration = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : fallbackDuration;
    const pending = state.pendingResume > 0 && audio.readyState < 1 ? state.pendingResume : 0;
    const current = pending || (Number.isFinite(audio.currentTime) ? audio.currentTime : 0);
    const ratio = knownDuration > 0 ? Math.min(1, Math.max(0, current / knownDuration)) : 0;

    const showActual = Number.isFinite(audio.duration) && audio.duration > 0;
    const currentLabel = formatTime(current);
    const durationLabel = knownDuration > 0 ? formatTime(knownDuration) : '--:--';
    const percent = String(Math.round(ratio * 100));
    const ariaText = `${currentLabel} / ${durationLabel}`;
    elements.currentTime.textContent = currentLabel;
    elements.durationTime.textContent = durationLabel;
    elements.nowPlayingCurrentTime.textContent = currentLabel;
    elements.nowPlayingDurationTime.textContent = durationLabel;
    elements.progressFill.style.width = `${(ratio * 100).toFixed(2)}%`;
    elements.nowPlayingProgressFill.style.width = `${(ratio * 100).toFixed(2)}%`;
    elements.progressTrack.setAttribute('aria-valuenow', percent);
    elements.progressTrack.setAttribute('aria-valuetext', ariaText);
    elements.nowPlayingProgressTrack.setAttribute('aria-valuenow', percent);
    elements.nowPlayingProgressTrack.setAttribute('aria-valuetext', ariaText);
    elements.progressFill.dataset.seekable = showActual ? 'true' : 'false';
    elements.nowPlayingProgressFill.dataset.seekable = showActual ? 'true' : 'false';
    if ('mediaSession' in navigator && showActual && typeof navigator.mediaSession.setPositionState === 'function') {
      try {
        navigator.mediaSession.setPositionState({
          duration: audio.duration,
          playbackRate: audio.playbackRate || 1,
          position: Math.min(audio.duration, Math.max(0, audio.currentTime || 0)),
        });
      } catch {}
    }
  }

  function seekToTime(seconds) {
    const audio = elements.audio;
    if (!state.currentSong) return;
    if (!Number.isFinite(audio.duration) || audio.duration <= 0) {
      showToast('首次播放还在转码缓存，稍后即可拖动进度');
      return;
    }
    audio.currentTime = Math.max(0, Math.min(audio.duration, Number(seconds) || 0));
    state.lyricsUserScrollUntil = 0;
    updateProgress();
    updateLyricsHighlight(true, 'smooth');
  }

  function seekToRatio(ratio) {
    const audio = elements.audio;
    if (!Number.isFinite(audio.duration) || audio.duration <= 0) {
      showToast('首次播放还在转码缓存，稍后即可拖动进度');
      return;
    }
    const clamped = Math.min(1, Math.max(0, ratio));
    seekToTime(clamped * audio.duration);
  }

  function closePlayer() {
    elements.audio.pause();
    elements.playerBar.hidden = true;
    document.body.classList.remove('has-player');
    setPlayButtonState(false);
    setPlayerBuffering(false);
    saveQueue();
  }

  function setVolume(value, { persist = true } = {}) {
    const volume = Math.max(0, Math.min(1, Number(value)));
    if (!Number.isFinite(volume)) return;
    state.volume = volume;
    if (volume > 0) state.lastNonzeroVolume = volume;
    const graph = state.audioGraph;
    if (graph && graph.ctx) {
      elements.audio.volume = 1;
      elements.audio.muted = false;
      graph.masterGain.gain.setTargetAtTime(volume, graph.ctx.currentTime, 0.02);
    } else {
      elements.audio.volume = volume;
    }
    const percent = Math.round(volume * 100);
    const muted = volume === 0;
    [elements.volumeSlider, elements.nowPlayingVolumeSlider].forEach((slider) => {
      slider.value = String(percent);
      slider.style.setProperty('--vol', `${percent}%`);
    });
    [elements.volumeControl, elements.nowPlayingVolumeControl].forEach((control) => {
      control.classList.toggle('is-muted', muted);
    });
    if (elements.muteBtn) {
      elements.muteBtn.setAttribute('aria-label', muted ? '音量（已静音）' : '音量');
      elements.muteBtn.title = muted ? '音量（已静音）' : '音量';
    }
    if (elements.nowPlayingMuteBtn) {
      elements.nowPlayingMuteBtn.setAttribute('aria-label', muted ? '音量（已静音）' : '音量');
      elements.nowPlayingMuteBtn.title = muted ? '音量（已静音）' : '音量';
    }
    if (elements.playerVolumeValue) {
      elements.playerVolumeValue.textContent = `${percent}%`;
    }
    if (elements.nowPlayingVolumeValue) {
      elements.nowPlayingVolumeValue.textContent = `${percent}%`;
    }
    if (persist) writeStorage(VOLUME_KEY, { volume, lastNonzero: state.lastNonzeroVolume });
  }

  function loadVolume() {
    const saved = readStorage(VOLUME_KEY, null);
    if (saved && Number.isFinite(Number(saved.volume))) {
      if (Number(saved.lastNonzero) > 0) state.lastNonzeroVolume = Number(saved.lastNonzero);
      setVolume(Number(saved.volume), { persist: false });
    } else {
      setVolume(0.8, { persist: false });
    }
  }

  function toggleMute() {
    if (state.volume > 0) setVolume(0);
    else setVolume(state.lastNonzeroVolume || 0.8);
  }

  function clearVolumePopoverTimer() {
    if (state.volumePopoverTimer) {
      clearTimeout(state.volumePopoverTimer);
      state.volumePopoverTimer = null;
    }
  }

  function scheduleVolumePopoverClose(delay = 1200) {
    clearVolumePopoverTimer();
    state.volumePopoverTimer = window.setTimeout(() => closeVolumePopover(), delay);
  }

  function openVolumePopover() {
    if (!elements.nowPlayingVolumeControl || !elements.nowPlayingVolumePopover || !elements.nowPlayingMuteBtn) return;
    const popoverHeight = elements.nowPlayingVolumePopover.offsetHeight || 156;
    const buttonRect = elements.nowPlayingMuteBtn.getBoundingClientRect();
    const spaceAbove = buttonRect.top;
    const spaceBelow = window.innerHeight - buttonRect.bottom;
    const openDown = spaceAbove < popoverHeight + 36 && spaceBelow > spaceAbove;
    state.volumePopoverOpen = true;
    elements.nowPlayingVolumeControl.classList.add('is-open');
    elements.nowPlayingVolumeControl.classList.toggle('is-popover-down', openDown);
    elements.nowPlayingVolumePopover.setAttribute('aria-hidden', 'false');
    elements.nowPlayingMuteBtn.setAttribute('aria-expanded', 'true');
    clearVolumePopoverTimer();
    state.volumePopoverTimer = window.setTimeout(() => closeVolumePopover(), 3200);
  }

  function closeVolumePopover() {
    clearVolumePopoverTimer();
    if (!state.volumePopoverOpen) return;
    state.volumePopoverOpen = false;
    if (elements.nowPlayingVolumeControl) elements.nowPlayingVolumeControl.classList.remove('is-open', 'is-popover-down');
    if (elements.nowPlayingVolumePopover) elements.nowPlayingVolumePopover.setAttribute('aria-hidden', 'true');
    if (elements.nowPlayingMuteBtn) elements.nowPlayingMuteBtn.setAttribute('aria-expanded', 'false');
  }

  function toggleVolumePopover() {
    if (state.volumePopoverOpen) closeVolumePopover();
    else openVolumePopover();
  }

  function clearPlayerVolumePopoverTimer() {
    if (state.playerVolumePopoverTimer) {
      clearTimeout(state.playerVolumePopoverTimer);
      state.playerVolumePopoverTimer = null;
    }
  }

  function schedulePlayerVolumePopoverClose(delay = 1200) {
    clearPlayerVolumePopoverTimer();
    state.playerVolumePopoverTimer = window.setTimeout(() => closePlayerVolumePopover(), delay);
  }

  function openPlayerVolumePopover() {
    if (!elements.volumeControl || !elements.playerVolumePopover || !elements.muteBtn) return;
    const popoverHeight = elements.playerVolumePopover.offsetHeight || 156;
    const buttonRect = elements.muteBtn.getBoundingClientRect();
    const spaceAbove = buttonRect.top;
    const spaceBelow = window.innerHeight - buttonRect.bottom;
    const openDown = spaceAbove < popoverHeight + 36 && spaceBelow > spaceAbove;
    state.playerVolumePopoverOpen = true;
    elements.volumeControl.classList.add('is-open');
    elements.volumeControl.classList.toggle('is-popover-down', openDown);
    elements.playerVolumePopover.setAttribute('aria-hidden', 'false');
    elements.muteBtn.setAttribute('aria-expanded', 'true');
    clearPlayerVolumePopoverTimer();
    state.playerVolumePopoverTimer = window.setTimeout(() => closePlayerVolumePopover(), 3200);
  }

  function closePlayerVolumePopover() {
    clearPlayerVolumePopoverTimer();
    if (!state.playerVolumePopoverOpen) return;
    state.playerVolumePopoverOpen = false;
    if (elements.volumeControl) elements.volumeControl.classList.remove('is-open', 'is-popover-down');
    if (elements.playerVolumePopover) elements.playerVolumePopover.setAttribute('aria-hidden', 'true');
    if (elements.muteBtn) elements.muteBtn.setAttribute('aria-expanded', 'false');
  }

  function togglePlayerVolumePopover() {
    if (state.playerVolumePopoverOpen) closePlayerVolumePopover();
    else openPlayerVolumePopover();
  }

  function applyCompressorMode() {
    const graph = state.audioGraph;
    if (!graph) return;
    const on = state.settings.volumeBalance !== false;
    const now = graph.ctx.currentTime;
    graph.compressor.threshold.setTargetAtTime(on ? -10 : 0, now, 0.02);
    graph.compressor.ratio.setTargetAtTime(on ? 4 : 1, now, 0.02);
    if (!on) graph.balanceGain.gain.setTargetAtTime(1, now, 0.04);
  }

  function prepareAudioGraph() {
    if (state.audioGraph) {
      if (state.audioGraph.ctx.state === 'suspended') state.audioGraph.ctx.resume().catch(() => {});
      return state.audioGraph;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    try {
      const ctx = new AudioCtx();
      const source = ctx.createMediaElementSource(elements.audio);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      analyser.smoothingTimeConstant = 0.35;
      const balanceGain = ctx.createGain();
      balanceGain.gain.value = 1;
      const compressor = ctx.createDynamicsCompressor();
      compressor.knee.value = 6;
      compressor.attack.value = 0.008;
      compressor.release.value = 0.25;
      const masterGain = ctx.createGain();
      masterGain.gain.value = state.volume;
      source.connect(analyser);
      source.connect(balanceGain);
      balanceGain.connect(compressor);
      compressor.connect(masterGain);
      masterGain.connect(ctx.destination);
      state.audioGraph = {
        ctx, source, analyser, balanceGain, compressor, masterGain,
        data: new Float32Array(analyser.fftSize),
        timer: 0,
        currentGain: 1,
      };
      elements.audio.volume = 1;
      elements.audio.muted = false;
      applyCompressorMode();
      updateBalanceButtons();
      return state.audioGraph;
    } catch {
      state.audioGraph = null;
      return null;
    }
  }

  function resetVolumeBalance() {
    const graph = state.audioGraph;
    if (!graph) return;
    graph.currentGain = 1;
    graph.balanceGain.gain.cancelScheduledValues(graph.ctx.currentTime);
    graph.balanceGain.gain.setTargetAtTime(1, graph.ctx.currentTime, 0.03);
    elements.audio.dataset.balanceGain = '1.00';
  }

  function updateVolumeBalance() {
    const graph = state.audioGraph;
    if (!graph || state.settings.volumeBalance === false || elements.audio.paused) return;
    graph.analyser.getFloatTimeDomainData(graph.data);
    let sum = 0;
    for (let i = 0; i < graph.data.length; i += 1) {
      const value = graph.data[i];
      sum += value * value;
    }
    const rms = Math.sqrt(sum / graph.data.length);
    const db = 20 * Math.log10(rms + 1e-7);
    if (db < -48 || db > -1) return;
    const desired = Math.max(
      VOLUME_BALANCE_MIN_GAIN,
      Math.min(VOLUME_BALANCE_MAX_GAIN, Math.pow(10, (VOLUME_BALANCE_TARGET_DB - db) / 20)),
    );
    const factor = desired < graph.currentGain ? 0.22 : 0.08;
    graph.currentGain += (desired - graph.currentGain) * factor;
    graph.balanceGain.gain.setTargetAtTime(graph.currentGain, graph.ctx.currentTime, 0.16);
    elements.audio.dataset.balanceGain = graph.currentGain.toFixed(2);
  }

  function startVolumeBalance() {
    const graph = state.audioGraph || prepareAudioGraph();
    if (!graph || state.settings.volumeBalance === false) return;
    applyCompressorMode();
    if (!graph.timer) graph.timer = window.setInterval(updateVolumeBalance, 140);
    elements.audio.dataset.volumeBalance = 'on';
  }

  function stopVolumeBalance() {
    const graph = state.audioGraph;
    if (graph && graph.timer) {
      window.clearInterval(graph.timer);
      graph.timer = 0;
    }
  }

  function updateBalanceButtons() {
    const on = state.settings.volumeBalance !== false;
    [elements.balanceBtn, elements.nowPlayingBalanceBtn].forEach((button) => {
      if (!button) return;
      button.classList.toggle('is-active', on);
      button.setAttribute('aria-pressed', on ? 'true' : 'false');
      button.title = on ? t('player.balanceOn', '音量平衡：开') : t('player.balanceOff', '音量平衡：关');
    });
    if (elements.volumeBalanceToggle) elements.volumeBalanceToggle.checked = on;
    elements.audio.dataset.volumeBalance = on ? 'on' : 'off';
  }

  function applyVolumeBalance() {
    const on = state.settings.volumeBalance !== false;
    updateBalanceButtons();
    const graph = state.audioGraph;
    if (!graph) return;
    applyCompressorMode();
    if (on) {
      if (!elements.audio.paused) startVolumeBalance();
    } else {
      stopVolumeBalance();
      resetVolumeBalance();
    }
  }

  function toggleVolumeBalance() {
    state.settings.volumeBalance = state.settings.volumeBalance === false;
    saveSettings();
    applyVolumeBalance();
    showToast(state.settings.volumeBalance ? '音量平衡已开启' : '音量平衡已关闭');
  }

  function restoreQueue() {
    loadQueueFromStorage();
    renderQueue();
    updatePlayerButtons();
    updateActiveTrack();
    if (!state.currentSong) {
      elements.playerBar.hidden = true;
      document.body.classList.remove('has-player');
      return;
    }
    showPlayer(state.currentSong);
    fetchAudioInfo(state.currentSong);
    state.pendingResume = state.resumePosition;
    elements.audio.src = streamUrl(state.currentSong);
    elements.audio.load();
    updateProgress();
  }
  function syncPureModeUi(active) {
    state.pureLyrics = Boolean(active);
    elements.lyricsPanel.classList.toggle('is-pure', state.pureLyrics);
    document.body.classList.toggle('has-pure-lyrics', state.pureLyrics);
    if (elements.pureModeBtn) {
      elements.pureModeBtn.setAttribute('aria-pressed', state.pureLyrics ? 'true' : 'false');
      elements.pureModeBtn.title = state.pureLyrics ? '退出纯享模式' : '进入纯享模式';
      elements.pureModeBtn.setAttribute('aria-label', state.pureLyrics ? '退出纯享模式' : '进入纯享模式');
    }
    if (elements.pureModeLabel) elements.pureModeLabel.textContent = state.pureLyrics ? '退出纯享' : '纯享';
  }

  function setPureLyricsMode(active) {
    const next = Boolean(active);
    if (state.pureLyrics === next) return;
    syncPureModeUi(next);
    if (elements.lyricsPanel.hidden) return;
    window.requestAnimationFrame(() => {
      updateLyricsPadding();
      updateLyricsHighlight(true, 'auto');
    });
  }

  function togglePureLyricsMode() {
    setPureLyricsMode(!state.pureLyrics);
  }

  function closePanels() {
    closeVolumePopover();
    closePlayerVolumePopover();
    clearLyricsFollowTimer();
    state.lyricsNeedsRecenter = false;
    state.lyricsUserScrollUntil = 0;
    syncPureModeUi(false);
    elements.queuePanel.hidden = true;
    elements.historyPanel.hidden = true;
    elements.lyricsPanel.hidden = true;
    elements.playlistPanel.hidden = true;
    document.body.classList.remove('has-now-playing');
    elements.queueBtn.setAttribute('aria-expanded', 'false');
    elements.queueOpenBtn.setAttribute('aria-expanded', 'false');
    elements.historyOpenBtn.setAttribute('aria-expanded', 'false');
    elements.playlistOpenBtn.setAttribute('aria-expanded', 'false');
    state.openPanel = null;
    document.querySelectorAll('.rail-nav a[data-open-panel]').forEach((link) => link.classList.remove('is-active'));
    const searchRail = document.querySelector('.rail-nav a[data-section="listen"]');
    if (searchRail) searchRail.classList.add('is-active');
  }

  function togglePanel(name) {
    if (state.openPanel === name) {
      closePanels();
      return;
    }
    closePanels();
    const panels = {
      queue: elements.queuePanel,
      history: elements.historyPanel,
      lyrics: elements.lyricsPanel,
      playlist: elements.playlistPanel,
    };
    const panel = panels[name];
    if (!panel) return;
    panel.hidden = false;
    state.openPanel = name;
    if (name === 'queue') {
      elements.queueBtn.setAttribute('aria-expanded', 'true');
      elements.queueOpenBtn.setAttribute('aria-expanded', 'true');
      renderQueue();
    } else if (name === 'history') {
      elements.historyOpenBtn.setAttribute('aria-expanded', 'true');
      renderHistory();
    } else if (name === 'lyrics') {
      document.body.classList.add('has-now-playing');
      loadLyricsForCurrent();
      window.requestAnimationFrame(() => {
        updateLyricsTools();
        updateLyricsPadding();
        updateLyricsHighlight(true, 'auto');
      });
    } else if (name === 'playlist') {
      elements.playlistOpenBtn.setAttribute('aria-expanded', 'true');
      renderPlaylists();
    }
  }

  function normalizeSettings(raw) {
    const valid = new Set(LYRICS_PROVIDERS.map((item) => item.id));
    const order = Array.isArray(raw?.lyricsProviders)
      ? raw.lyricsProviders.filter((id, index, arr) => valid.has(id) && arr.indexOf(id) === index)
      : [];
    LYRICS_PROVIDERS.forEach((item) => { if (!order.includes(item.id)) order.push(item.id); });
    let enabled = Array.isArray(raw?.lyricsEnabled)
      ? raw.lyricsEnabled.filter((id, index, arr) => valid.has(id) && arr.indexOf(id) === index)
      : [...DEFAULT_SETTINGS.lyricsEnabled];
    if (!enabled.length) enabled = [...DEFAULT_SETTINGS.lyricsEnabled];
    return {
      lyricsProviders: order,
      lyricsEnabled: enabled,
      lyricsAutoFollow: raw?.lyricsAutoFollow !== false,
      volumeBalance: raw?.volumeBalance !== false,
      theme: THEME_MODES.includes(raw?.theme) ? raw.theme : 'auto',
      locale: raw?.locale === 'en-US' ? 'en-US' : 'zh-CN',
    };
  }

  function loadSettings() {
    state.settings = normalizeSettings(readStorage(SETTINGS_KEY, null));
    renderSettings();
  }

  function saveSettings() {
    writeStorage(SETTINGS_KEY, state.settings);
  }

  function getThemeMode() {
    return THEME_MODES.includes(state.settings.theme) ? state.settings.theme : 'auto';
  }

  function getSystemTheme() {
    try {
      const media = window.matchMedia ? window.matchMedia('(prefers-color-scheme: light)') : null;
      return media && media.matches ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  }

  function resolveTheme() {
    const mode = getThemeMode();
    if (mode === 'light' || mode === 'dark') return mode;
    return getSystemTheme();
  }

  function themeModeLabel(mode) {
    if (mode === 'light') return '浅色';
    if (mode === 'dark') return '深色';
    return '跟随系统';
  }

  function updateThemeButton() {
    if (!elements.themeBtn) return;
    const mode = getThemeMode();
    const theme = resolveTheme();
    elements.themeBtn.dataset.mode = mode;
    const label = `主题：${themeModeLabel(mode)}${mode === 'auto' ? `（当前${theme === 'light' ? '浅色' : '深色'}）` : ''}`;
    elements.themeBtn.setAttribute('aria-label', label);
    elements.themeBtn.title = label;
  }

  function cycleThemeMode() {
    const current = getThemeMode();
    const next = THEME_MODES[(THEME_MODES.indexOf(current) + 1) % THEME_MODES.length];
    state.settings.theme = next;
    saveSettings();
    applyAppearance();
    showToast(`主题：${themeModeLabel(next)}${next === 'auto' ? '（跟随系统）' : ''}`);
  }

  // Theme/i18n hooks: CSS tokens are read from [data-theme]; i18n strings live in assets/i18n.js.
  function applyAppearance() {
    const theme = resolveTheme();
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    updateThemeButton();
    if (i18n) {
      i18n.setLocale(state.settings.locale || 'zh-CN');
      i18n.apply(document);
    }
  }

  function getEnabledLyricsProviders() {
    return state.settings.lyricsProviders.filter((id) => state.settings.lyricsEnabled.includes(id));
  }

  function applyLyricsProviderSettings() {
    state.lyricsSongId = '';
    if (state.openPanel === 'lyrics') loadLyricsForCurrent();
  }

  function renderSettings() {
    elements.lyricsProviderList.replaceChildren();
    state.settings.lyricsProviders.forEach((id, index) => {
      const provider = LYRICS_PROVIDERS.find((item) => item.id === id);
      if (!provider) return;
      const enabled = state.settings.lyricsEnabled.includes(id);
      const row = document.createElement('div');
      row.className = `lyrics-provider-row${enabled ? '' : ' is-disabled'}`;
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.className = 'lyrics-provider-check';
      checkbox.checked = enabled;
      checkbox.setAttribute('aria-label', `启用 ${provider.name}`);
      checkbox.addEventListener('change', () => {
        if (checkbox.checked) {
          if (!state.settings.lyricsEnabled.includes(id)) state.settings.lyricsEnabled.push(id);
        } else {
          const next = state.settings.lyricsEnabled.filter((item) => item !== id);
          if (!next.length) {
            checkbox.checked = true;
            showToast('至少保留一个歌词来源');
            return;
          }
          state.settings.lyricsEnabled = next;
        }
        saveSettings();
        renderSettings();
        applyLyricsProviderSettings();
      });
      const main = document.createElement('div');
      main.className = 'lyrics-provider-main';
      const name = document.createElement('strong');
      name.textContent = provider.name;
      const desc = document.createElement('small');
      desc.textContent = provider.desc;
      main.append(name, desc);
      const order = document.createElement('div');
      order.className = 'lyrics-provider-order';
      const makeMove = (delta, label, path) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.setAttribute('aria-label', label);
        button.disabled = delta < 0 ? index === 0 : index === state.settings.lyricsProviders.length - 1;
        button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;
        button.addEventListener('click', () => {
          const from = state.settings.lyricsProviders.indexOf(id);
          const to = from + delta;
          if (from < 0 || to < 0 || to >= state.settings.lyricsProviders.length) return;
          const next = [...state.settings.lyricsProviders];
          [next[from], next[to]] = [next[to], next[from]];
          state.settings.lyricsProviders = next;
          saveSettings();
          renderSettings();
          applyLyricsProviderSettings();
        });
        return button;
      };
      order.append(
        makeMove(-1, '上移', 'm6 15 6-6 6 6'),
        makeMove(1, '下移', 'm6 9 6 6 6-6'),
      );
      row.append(checkbox, main, order);
      elements.lyricsProviderList.appendChild(row);
    });
    elements.lyricsAutoFollow.checked = state.settings.lyricsAutoFollow !== false;
    elements.volumeBalanceToggle.checked = state.settings.volumeBalance !== false;
  }

  function openSettingsDialog() {
    renderSettings();
    if (typeof elements.settingsDialog.showModal === 'function') {
      if (!elements.settingsDialog.open) elements.settingsDialog.showModal();
    } else {
      elements.settingsDialog.setAttribute('open', '');
    }
  }

  function closeSettingsDialog() {
    if (typeof elements.settingsDialog.close === 'function' && elements.settingsDialog.open) {
      elements.settingsDialog.close();
    } else {
      elements.settingsDialog.removeAttribute('open');
    }
  }

  function resetSettings() {
    state.settings = normalizeSettings(DEFAULT_SETTINGS);
    saveSettings();
    applyAppearance();
    applyVolumeBalance();
    renderSettings();
    applyLyricsProviderSettings();
    if (state.openPanel === 'lyrics') updateLyricsHighlight(true);
    showToast('已恢复默认设置');
  }

  function setLyricsPlaceholder(title, text) {
    elements.lyricsEmpty.hidden = false;
    elements.lyricsLines.hidden = true;
    elements.lyricsLines.classList.remove('is-static');
    elements.lyricsLines.replaceChildren();
    elements.lyricsEmptyTitle.textContent = title;
    elements.lyricsEmptyText.textContent = text;
    state.lyricsLines = [];
    state.lyricsSynced = false;
    state.lyricsActiveIndex = -1;
    state.lyricsSourceDuration = 0;
    clearLyricsFollowTimer();
    state.lyricsNeedsRecenter = false;
    state.lyricsUserScrollUntil = 0;
    updateLyricsTools();
  }

  function parseLyrics(syncedText, plainText) {
    const raw = String(syncedText || '');
    const offsetMatch = raw.match(/\[offset:\s*([+-]?\d+)\s*\]/i);
    const lrcOffsetMs = offsetMatch ? Number(offsetMatch[1]) || 0 : 0;
    // LRC 规范：offset 为正值时歌词更早出现，因此转换为负的时间位移。
    const offsetSec = lrcOffsetMs ? -lrcOffsetMs / 1000 : 0;
    const synced = [];
    const timeRegex = /\[(\d{1,3}):(\d{2})(?:[.:](\d{1,3}))?\]/g;
    for (const rawLine of raw.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line) continue;
      const matches = [...line.matchAll(timeRegex)];
      if (!matches.length) continue;
      const text = line.replace(timeRegex, '').trim();
      if (!text) continue;
      for (const match of matches) {
        const fraction = match[3] ? Number(`${match[3]}000`.slice(0, 3)) / 1000 : 0;
        synced.push({ time: Number(match[1]) * 60 + Number(match[2]) + fraction, text });
      }
    }
    const unique = [];
    const seen = new Set();
    synced.sort((a, b) => a.time - b.time).forEach((line) => {
      const key = `${line.time.toFixed(3)}|${line.text}`;
      if (!seen.has(key)) { seen.add(key); unique.push(line); }
    });
    if (unique.length) return { lines: unique, synced: true, offsetSec };
    const plain = String(plainText || '').split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
    return { lines: plain.map((text) => ({ time: null, text })), synced: false, offsetSec: 0 };
  }

  function renderLyricsLines(lines, synced) {
    state.lyricsLines = lines;
    state.lyricsSynced = synced;
    state.lyricsActiveIndex = -1;
    elements.lyricsEmpty.hidden = true;
    elements.lyricsLines.hidden = false;
    elements.lyricsLines.classList.toggle('is-static', !synced);
    elements.lyricsLines.replaceChildren();
    const fragment = document.createDocumentFragment();

    lines.forEach((line, index) => {
      const node = synced && Number.isFinite(line.time) ? document.createElement('button') : document.createElement('p');
      node.className = `lyric-line${synced ? '' : ' is-static'}`;
      node.setAttribute('role', 'listitem');
      node.textContent = line.text;
      if (node.tagName === 'BUTTON') {
        node.type = 'button';
        node.dataset.index = String(index);
        node.setAttribute('aria-label', `跳到 ${line.text}`);
        node.addEventListener('click', () => {
          seekToTime(effectiveLyricTime(line));
          clearLyricsFollowTimer();
          state.lyricsUserScrollUntil = 0;
          state.lyricsNeedsRecenter = false;
          window.requestAnimationFrame(() => scrollLyricsToActive('smooth'));
        });
      }
      fragment.appendChild(node);
    });

    elements.lyricsLines.appendChild(fragment);
    elements.lyricsBody.scrollTop = 0;
    window.requestAnimationFrame(() => {
      updateLyricsPadding();
      updateLyricsHighlight(true, 'auto');
      if (!state.settings.lyricsAutoFollow) scrollLyricsToActive('auto');
    });
    updateLyricsTools();
  }

  function effectiveLyricTime(line) {
    return Math.max(0, Number(line.time || 0) + state.lyricsBaseShiftSec + state.lyricsManualShiftSec);
  }

  function updateLyricsTools() {
    if (!elements.lyricsSyncBar) return;
    const synced = state.lyricsSynced && state.lyricsLines.length > 0;
    elements.lyricsSyncBar.hidden = !synced;
    if (!synced) return;
    const manual = Number(state.lyricsManualShiftSec) || 0;
    elements.lyricsOffsetValue.textContent = `${manual > 0 ? '+' : ''}${manual.toFixed(1)}s`;
    elements.lyricsOffsetReset.disabled = Math.abs(manual) < 0.05;
    const lyricDuration = Number(state.lyricsSourceDuration) || 0;
    const audioDuration = Number.isFinite(elements.audio.duration) && elements.audio.duration > 0
      ? elements.audio.duration
      : Number(state.currentSong?.duration) || 0;
    const parts = [];
    if (lyricDuration > 0 && audioDuration > 0) {
      const diff = Math.abs(audioDuration - lyricDuration);
      if (diff >= 2) parts.push(`歌词时长与歌曲相差 ${Math.round(diff)} 秒`);
    }
    if (state.lyricsBaseShiftSec) {
      parts.push(`LRC 偏移 ${state.lyricsBaseShiftSec > 0 ? '+' : ''}${state.lyricsBaseShiftSec.toFixed(2)}s`);
    }
    if (manual) parts.push(`手动${manual > 0 ? '延后' : '提前'} ${Math.abs(manual).toFixed(1)}s`);
    elements.lyricsSyncHint.textContent = parts.length ? parts.join(' · ') : '时轴一致，可手动微调';
    elements.lyricsSyncHint.classList.toggle('is-warn', parts.length > 0);
  }

  function setLyricsManualShift(value) {
    if (!state.currentSong) return;
    const next = Math.max(-20, Math.min(20, Math.round(Number(value) * 10) / 10));
    state.lyricsManualShiftSec = next;
    if (Math.abs(next) < 0.05) delete state.lyricsOffsets[state.currentSong.id];
    else state.lyricsOffsets[state.currentSong.id] = next;
    writeStorage(LYRICS_OFFSET_KEY, state.lyricsOffsets);
    updateLyricsTools();
    if (state.openPanel === 'lyrics') {
      state.lyricsUserScrollUntil = 0;
      updateLyricsHighlight(true, 'auto');
    }
  }

  async function loadLyricsForCurrent() {
    const song = state.currentSong;
    elements.lyricsTrackTitle.textContent = song?.title || '还没有播放歌曲';
    elements.lyricsTrackArtist.textContent = song?.artist || '正在播放时会自动匹配同步歌词';
    if (!song) {
      state.lyricsBaseShiftSec = 0;
      state.lyricsManualShiftSec = 0;
      setLyricsPlaceholder('歌词会显示在这里', '匹配结果来自 LRCLIB，没有歌词时会明确提示。');
      return;
    }
    if (state.lyricsSongId === song.id && elements.lyricsLines.childElementCount) return;
    state.lyricsBaseShiftSec = 0;
    state.lyricsManualShiftSec = Number(state.lyricsOffsets[song.id] || 0);
    state.lyricsSourceDuration = 0;
    if (state.lyricsAbort) state.lyricsAbort.abort();
    const controller = new AbortController();
    state.lyricsAbort = controller;
    setLyricsPlaceholder('正在匹配歌词…', `正在为“${song.title}”查找同步歌词。`);
    elements.lyricsSource.textContent = '歌词来源 多源匹配';

    try {
      const params = new URLSearchParams({
        title: song.title || '',
        artist: song.artist || '',
        duration: String(Math.round(song.duration || 0)),
        providers: getEnabledLyricsProviders().join(','),
      });
      const response = await fetch(`/api/lyrics?${params}`, { signal: controller.signal, cache: 'no-store' });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || data.error) throw new Error(data.error || `HTTP ${response.status}`);
      if (state.currentSong?.id !== song.id) return;
      const parsed = parseLyrics(data.syncedLyrics, data.plainLyrics);
      state.lyricsSongId = song.id;
      state.lyricsBaseShiftSec = Number(parsed.offsetSec) || 0;
      state.lyricsManualShiftSec = Number(state.lyricsOffsets[song.id] || 0);
      state.lyricsSourceDuration = Number(data.duration) || 0;
      if (!parsed.lines.length) {
        elements.lyricsSource.textContent = '歌词来源 未匹配';
        setLyricsPlaceholder('没有找到这首歌的歌词', '可以换一首歌，或检查歌名与歌手是否匹配。');
        return;
      }
      renderLyricsLines(parsed.lines, parsed.synced);
      elements.lyricsSource.textContent = `歌词来源 ${data.source || 'LRCLIB'}`;
      updateLyricsTools();
    } catch (error) {
      if (error.name === 'AbortError') return;
      if (state.currentSong?.id !== song.id) return;
      state.lyricsSongId = song.id;
      elements.lyricsSource.textContent = '歌词来源 暂不可用';
      setLyricsPlaceholder('歌词服务暂时不可用', error.message || '稍后再试，或继续正常播放。');
    } finally {
      if (state.lyricsAbort === controller) state.lyricsAbort = null;
    }
  }

  function updateLyricsPadding() {
    if (elements.lyricsPanel.hidden) return;
    const body = elements.lyricsBody;
    const lines = elements.lyricsLines;
    if (!body || !lines || lines.hidden) return;
    if (lines.classList.contains('is-static')) {
      lines.style.removeProperty('--lyrics-pad');
      return;
    }
    const pad = Math.max(100, Math.round(body.clientHeight / 2 - 28));
    lines.style.setProperty('--lyrics-pad', `${pad}px`);
  }

  function clearLyricsFollowTimer() {
    if (state.lyricsFollowTimer) {
      clearTimeout(state.lyricsFollowTimer);
      state.lyricsFollowTimer = null;
    }
  }

  function noteManualLyricsScroll() {
    if (elements.lyricsPanel.hidden || !state.settings.lyricsAutoFollow) return;
    state.lyricsNeedsRecenter = true;
    state.lyricsUserScrollUntil = Date.now() + LYRICS_SCROLL_GRACE_MS;
    clearLyricsFollowTimer();
    state.lyricsFollowTimer = window.setTimeout(() => {
      state.lyricsFollowTimer = null;
      if (elements.lyricsPanel.hidden || !state.settings.lyricsAutoFollow) return;
      state.lyricsUserScrollUntil = 0;
      state.lyricsNeedsRecenter = false;
      scrollLyricsToActive('smooth');
    }, LYRICS_SCROLL_GRACE_MS);
  }

  function resumeLyricsAutoFollowIfReady() {
    if (elements.lyricsPanel.hidden || !state.settings.lyricsAutoFollow || !state.lyricsNeedsRecenter) return;
    if (Date.now() < state.lyricsUserScrollUntil) return;
    clearLyricsFollowTimer();
    state.lyricsUserScrollUntil = 0;
    state.lyricsNeedsRecenter = false;
    scrollLyricsToActive('smooth');
  }

  function scrollLyricsToActive(behavior = 'smooth') {
    if (elements.lyricsPanel.hidden || !state.lyricsSynced) return;
    const body = elements.lyricsBody;
    const lines = elements.lyricsLines;
    if (!body || !lines) return;
    const nodes = lines.querySelectorAll('.lyric-line');
    if (!nodes.length) return;
    const index = state.lyricsActiveIndex >= 0 && state.lyricsActiveIndex < nodes.length ? state.lyricsActiveIndex : 0;
    const target = nodes[index];
    const bodyRect = body.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    const targetCenter = targetRect.top - bodyRect.top + body.scrollTop + targetRect.height / 2;
    const desired = targetCenter - body.clientHeight / 2;
    const maxScroll = Math.max(0, body.scrollHeight - body.clientHeight);
    const top = Math.min(maxScroll, Math.max(0, desired));
    state.lyricsProgrammaticUntil = Date.now() + (behavior === 'auto' ? 180 : 900);
    if (behavior === 'auto') {
      const previous = body.style.scrollBehavior;
      body.style.scrollBehavior = 'auto';
      body.scrollTop = top;
      body.style.scrollBehavior = previous;
    } else {
      body.scrollTo({ top, behavior: 'smooth' });
    }
  }

  function updateLyricsHighlight(force = false, scrollBehavior = 'smooth') {
    if (elements.lyricsPanel.hidden || !state.lyricsSynced || !state.lyricsLines.length) return;
    const time = Number(elements.audio.currentTime) || 0;
    let activeIndex = -1;
    for (let i = 0; i < state.lyricsLines.length; i += 1) {
      if (effectiveLyricTime(state.lyricsLines[i]) <= time + 0.12) activeIndex = i;
      else break;
    }
    const changed = activeIndex !== state.lyricsActiveIndex;
    if (!force && !changed) {
      resumeLyricsAutoFollowIfReady();
      return;
    }
    state.lyricsActiveIndex = activeIndex;
    const nodes = elements.lyricsLines.querySelectorAll('.lyric-line');
    nodes.forEach((node, index) => {
      node.classList.toggle('is-active', index === activeIndex);
      node.classList.toggle('is-past', index < activeIndex);
      node.classList.toggle('is-near', activeIndex >= 0 && index !== activeIndex && Math.abs(index - activeIndex) <= 2);
    });
    if (!state.settings.lyricsAutoFollow) return;
    if (force || Date.now() >= state.lyricsUserScrollUntil) {
      state.lyricsNeedsRecenter = false;
      if (force) state.lyricsUserScrollUntil = 0;
      scrollLyricsToActive(scrollBehavior);
    } else {
      state.lyricsNeedsRecenter = true;
    }
  }
  function makeLocalId() {
    return `pl_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  }

  function ensureLikedPlaylist() {
    const liked = state.playlists.find((item) => item.id === LIKED_PLAYLIST_ID);
    if (liked) {
      liked.name = LIKED_PLAYLIST_NAME;
      liked.system = true;
      state.playlists = [liked, ...state.playlists.filter((item) => item.id !== LIKED_PLAYLIST_ID)];
      return liked;
    }
    const created = { id: LIKED_PLAYLIST_ID, name: LIKED_PLAYLIST_NAME, createdAt: 0, system: true, songs: [] };
    state.playlists.unshift(created);
    return created;
  }

  function loadPlaylistsFromStorage() {
    const saved = readStorage(PLAYLIST_KEY, []);
    if (Array.isArray(saved)) {
      state.playlists = saved
        .filter((item) => item && typeof item.name === 'string' && Array.isArray(item.songs))
        .slice(0, 30)
        .map((item) => ({
          id: String(item.id || makeLocalId()),
          name: item.name.trim().slice(0, 30) || '未命名歌单',
          system: item.system === true,
          createdAt: Number(item.createdAt) || Date.now(),
          songs: item.songs.map(normalizeSong).filter(Boolean).slice(0, MAX_PLAYLIST_SONGS),
        }));
    }
    ensureLikedPlaylist();
    if (state.playlists.length && !state.playlists.some((item) => item.id === state.activePlaylistId)) {
      state.activePlaylistId = state.playlists[0].id;
    }
    updatePlaylistCounts();
  }

  function savePlaylists() {
    writeStorage(PLAYLIST_KEY, state.playlists);
    updatePlaylistCounts();
  }

  function updatePlaylistCounts() {
    elements.playlistCountInline.textContent = String(state.playlists.length);
  }

  function getActivePlaylist() {
    return state.playlists.find((item) => item.id === state.activePlaylistId) || null;
  }

  function resetPlaylistDeleteButton() {
    clearTimeout(state.playlistDeleteTimer);
    state.playlistDeleteTimer = null;
    state.playlistDeleteArmed = false;
    elements.playlistDeleteBtn.textContent = '删除歌单';
    elements.playlistDeleteBtn.classList.remove('is-danger');
  }

  function createPlaylist(rawName, firstSong = null) {
    const name = String(rawName || '').trim().replace(/\s+/g, ' ').slice(0, 30);
    if (!name) {
      showToast('请输入歌单名称');
      return null;
    }
    if (name === LIKED_PLAYLIST_NAME) {
      showToast(`“${LIKED_PLAYLIST_NAME}”是系统歌单`);
      return null;
    }
    if (state.playlists.some((item) => item.name.toLowerCase() === name.toLowerCase())) {
      showToast('已经有同名歌单');
      return null;
    }
    const playlist = { id: makeLocalId(), name, createdAt: Date.now(), songs: [] };
    const song = normalizeSong(firstSong);
    if (song) playlist.songs.push(song);
    state.playlists.push(playlist);
    state.activePlaylistId = playlist.id;
    resetPlaylistDeleteButton();
    savePlaylists();
    renderPlaylists();
    showToast(song ? `已新建歌单“${name}”并保存` : `已新建歌单“${name}”`);
    return playlist;
  }

  function addSongToPlaylist(playlistId, rawSong) {
    const playlist = state.playlists.find((item) => item.id === playlistId);
    const song = normalizeSong(rawSong);
    if (!playlist || !song) return false;
    if (playlist.songs.some((item) => item.id === song.id)) {
      showToast(`“${song.title}”已经在“${playlist.name}”中`);
      return true;
    }
    if (playlist.songs.length >= MAX_PLAYLIST_SONGS) {
      showToast(`“${playlist.name}”已满 ${MAX_PLAYLIST_SONGS} 首`);
      return false;
    }
    playlist.songs.push(song);
    savePlaylists();
    renderPlaylists();
    showToast(`已保存到“${playlist.name}”`);
    return true;
  }

  function toggleSongInPlaylist(playlistId, rawSong) {
    const playlist = state.playlists.find((item) => item.id === playlistId);
    const song = normalizeSong(rawSong);
    if (!playlist || !song) return false;
    const index = playlist.songs.findIndex((item) => item.id === song.id);
    if (index >= 0) {
      playlist.songs.splice(index, 1);
      savePlaylists();
      renderPlaylists();
      renderPlaylistDialogList();
      updateLikeButtons();
      showToast(`已从“${playlist.name}”移除`);
      return false;
    }
    if (playlist.songs.length >= MAX_PLAYLIST_SONGS) {
      showToast(`“${playlist.name}”已满 ${MAX_PLAYLIST_SONGS} 首`);
      return false;
    }
    playlist.songs.push(song);
    savePlaylists();
    renderPlaylists();
    renderPlaylistDialogList();
    updateLikeButtons();
    showToast(`已保存到“${playlist.name}”`);
    return true;
  }

  function updateLikeButtons() {
    const liked = state.playlists.find((item) => item.id === LIKED_PLAYLIST_ID);
    const likedIds = new Set((liked?.songs || []).map((item) => item.id));
    document.querySelectorAll('[data-like-id]').forEach((button) => {
      const likedSong = likedIds.has(button.dataset.likeId);
      button.classList.toggle('is-liked', likedSong);
      button.setAttribute('aria-pressed', likedSong ? 'true' : 'false');
      button.title = likedSong ? t('player.unlike', '取消喜欢') : t('player.like', '喜欢');
    });
    if (elements.nowPlayingLikeBtn) {
      const currentLiked = Boolean(state.currentSong && likedIds.has(state.currentSong.id));
      elements.nowPlayingLikeBtn.classList.toggle('is-liked', currentLiked);
      elements.nowPlayingLikeBtn.setAttribute('aria-pressed', currentLiked ? 'true' : 'false');
      const label = elements.nowPlayingLikeBtn.querySelector('span');
      if (label) label.textContent = currentLiked ? '已喜欢' : '喜欢';
    }
  }

  function toggleLike(rawSong) {
    const song = normalizeSong(rawSong);
    const liked = state.playlists.find((item) => item.id === LIKED_PLAYLIST_ID) || ensureLikedPlaylist();
    if (!song || !liked) return false;
    const index = liked.songs.findIndex((item) => item.id === song.id);
    if (index >= 0) {
      liked.songs.splice(index, 1);
      savePlaylists();
      renderPlaylists();
      updateLikeButtons();
      showToast(`已取消喜欢：${song.title}`);
      return false;
    }
    if (liked.songs.length >= MAX_PLAYLIST_SONGS) {
      showToast(`“${LIKED_PLAYLIST_NAME}”已满 ${MAX_PLAYLIST_SONGS} 首`);
      return false;
    }
    liked.songs.unshift(song);
    savePlaylists();
    renderPlaylists();
    updateLikeButtons();
    showToast(`已添加到“${LIKED_PLAYLIST_NAME}”`);
    return true;
  }

  function removeSongFromPlaylist(playlistId, songIndex) {
    const playlist = state.playlists.find((item) => item.id === playlistId);
    if (!playlist || songIndex < 0 || songIndex >= playlist.songs.length) return;
    playlist.songs.splice(songIndex, 1);
    savePlaylists();
    renderPlaylists();
  }

  function renderPlaylists() {
    updatePlaylistCounts();
    const hasPlaylists = state.playlists.length > 0;
    elements.playlistEmpty.hidden = hasPlaylists;
    elements.playlistContent.hidden = !hasPlaylists;
    elements.playlistTabs.replaceChildren();
    elements.playlistSongs.replaceChildren();
    if (!hasPlaylists) return;

    if (!getActivePlaylist()) state.activePlaylistId = state.playlists[0].id;
    const playlist = getActivePlaylist();
    const isLikedPlaylist = playlist.id === LIKED_PLAYLIST_ID;

    state.playlists.forEach((item) => {
      const tab = document.createElement('button');
      tab.type = 'button';
      tab.className = `playlist-tab${item.id === state.activePlaylistId ? ' is-active' : ''}${item.id === LIKED_PLAYLIST_ID ? ' is-liked' : ''}`;
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-selected', item.id === state.activePlaylistId ? 'true' : 'false');
      const name = document.createElement('span');
      name.textContent = item.id === LIKED_PLAYLIST_ID ? `♥ ${item.name}` : item.name;
      const count = document.createElement('b');
      count.textContent = String(item.songs.length);
      tab.append(name, count);
      tab.addEventListener('click', () => {
        state.activePlaylistId = item.id;
        resetPlaylistDeleteButton();
        renderPlaylists();
      });
      elements.playlistTabs.appendChild(tab);
    });

    elements.playlistDetailName.textContent = playlist.name;
    elements.playlistDetailMeta.textContent = `${playlist.songs.length} 首 · 保存在这台浏览器`;
    elements.playlistPlayAllBtn.disabled = playlist.songs.length === 0;
    elements.playlistEnqueueAllBtn.disabled = playlist.songs.length === 0;
    elements.playlistDeleteBtn.hidden = isLikedPlaylist;
    elements.playlistDeleteBtn.disabled = isLikedPlaylist;
    if (!state.playlistDeleteArmed) elements.playlistDeleteBtn.textContent = '删除歌单';

    if (!playlist.songs.length) {
      const blank = document.createElement('div');
      blank.className = 'playlist-blank';
      blank.textContent = isLikedPlaylist
        ? '还没有喜欢的歌曲。点击歌曲右侧的红心，或正在播放页的“喜欢”，就能收藏到这里。'
        : '这个歌单还是空的。搜索歌曲后点“保存到歌单”，或把歌曲加入喜欢。';
      elements.playlistSongs.appendChild(blank);
      updateLikeButtons();
      return;
    }

    const fragment = document.createDocumentFragment();
    playlist.songs.forEach((song, index) => {
      const row = document.createElement('div');
      row.className = 'playlist-song';
      row.setAttribute('role', 'listitem');

      const hit = document.createElement('button');
      hit.type = 'button';
      hit.className = 'playlist-song-hit';
      hit.setAttribute('aria-label', `播放 ${song.title}，${song.artist}`);
      const thumb = document.createElement('span');
      thumb.className = 'queue-thumb';
      const note = document.createElement('span');
      note.textContent = '♪';
      thumb.appendChild(note);
      setCoverImage(thumb, song.cover, '');
      const main = document.createElement('span');
      main.className = 'queue-item-main';
      const title = document.createElement('strong');
      title.textContent = song.title;
      const artist = document.createElement('small');
      artist.textContent = song.artist;
      main.append(title, artist);
      const duration = document.createElement('span');
      duration.className = 'playlist-song-duration';
      duration.textContent = formatTime(song.duration);
      hit.append(thumb, main, duration);
      hit.addEventListener('click', () => playSongs(playlist.songs, index));

      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'playlist-remove-btn';
      remove.setAttribute('aria-label', `从歌单移除 ${song.title}`);
      remove.title = '移除';
      remove.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>';
      remove.addEventListener('click', () => removeSongFromPlaylist(playlist.id, index));

      row.append(hit, remove);
      fragment.appendChild(row);
    });
    elements.playlistSongs.appendChild(fragment);
    updateLikeButtons();
  }

  function deleteActivePlaylist() {
    const playlist = getActivePlaylist();
    if (!playlist) return;
    if (playlist.id === LIKED_PLAYLIST_ID) {
      showToast(`“${LIKED_PLAYLIST_NAME}”不能删除`);
      return;
    }
    if (!state.playlistDeleteArmed) {
      state.playlistDeleteArmed = true;
      elements.playlistDeleteBtn.textContent = '再点一次删除';
      elements.playlistDeleteBtn.classList.add('is-danger');
      state.playlistDeleteTimer = setTimeout(resetPlaylistDeleteButton, 3000);
      return;
    }
    const removedName = playlist.name;
    state.playlists = state.playlists.filter((item) => item.id !== playlist.id);
    state.activePlaylistId = state.playlists[0]?.id || '';
    resetPlaylistDeleteButton();
    savePlaylists();
    renderPlaylists();
    showToast(`已删除歌单“${removedName}”`);
  }

  function appendSongToQueue(song) {
    const index = state.queue.length;
    state.queue.push(song);
    if (state.shuffleOrder.length) {
      if (state.shuffleOrder.length === index) state.shuffleOrder.push(index);
      else resetShuffleOrder();
    }
    return index;
  }

  function addToQueue(rawSong, { silent = false } = {}) {
    const song = normalizeSong(rawSong);
    if (!song) return false;
    appendSongToQueue(song);
    renderQueue();
    updatePlayerButtons();
    const saved = saveQueue();
    if (!silent) showToast(saved ? `已添加到播放队列：${song.title}` : `已添加到播放队列：${song.title}（存储空间不足，刷新后可能丢失）`);
    return true;
  }

  function insertAfterCurrent(song) {
    const playing = state.queueIndex >= 0 && state.queueIndex < state.queue.length;
    if (!playing) {
      state.queue.unshift(song);
      resetShuffleOrder();
      return 0;
    }
    if (state.playMode === 'shuffle' && state.shuffleOrder.length !== state.queue.length) ensureShuffleOrder();
    const at = state.queueIndex + 1;
    const hadShuffle = state.shuffleOrder.length === state.queue.length;
    state.queue.splice(at, 0, song);
    if (hadShuffle) {
      state.shuffleOrder = state.shuffleOrder.map((idx) => (idx >= at ? idx + 1 : idx));
      const currentPos = state.shuffleOrder.indexOf(state.queueIndex);
      if (currentPos >= 0) {
        state.shuffleOrder.splice(currentPos + 1, 0, at);
        state.shufflePos = currentPos;
        return at;
      }
    }
    resetShuffleOrder();
    return at;
  }

  function addNextUp(rawSong) {
    const song = normalizeSong(rawSong);
    if (!song) return false;
    insertAfterCurrent(song);
    renderQueue();
    updatePlayerButtons();
    const saved = saveQueue();
    showToast(saved ? `已设为下一首播放：${song.title}` : `已设为下一首播放：${song.title}（存储空间不足，刷新后可能丢失）`);
    return true;
  }

  function findUpcomingQueueIndex(songId) {
    if (!songId) return -1;
    if (state.queueIndex < 0) {
      for (let index = 0; index < state.queue.length; index += 1) {
        if (state.queue[index] && state.queue[index].id === songId) return index;
      }
      return -1;
    }
    if (state.playMode === 'shuffle') {
      ensureShuffleOrder();
      for (let pos = state.shufflePos + 1; pos < state.shuffleOrder.length; pos += 1) {
        const index = state.shuffleOrder[pos];
        if (state.queue[index] && state.queue[index].id === songId) return index;
      }
      return -1;
    }
    for (let index = state.queueIndex + 1; index < state.queue.length; index += 1) {
      if (state.queue[index] && state.queue[index].id === songId) return index;
    }
    return -1;
  }

  function enqueueSong(rawSong) {
    const song = normalizeSong(rawSong);
    if (!song) return;
    if (state.currentSong && state.currentSong.id === song.id) {
      if (elements.playerBar.hidden) showPlayer(state.currentSong);
      togglePlayback();
      return;
    }
    const upcomingIndex = findUpcomingQueueIndex(song.id);
    if (upcomingIndex >= 0) {
      playQueueIndex(upcomingIndex);
      return;
    }
    state.queueIndex = appendSongToQueue(song);
    state.currentSong = song;
    state.resumePosition = 0;
    if (state.playMode === 'shuffle') {
      ensureShuffleOrder();
      state.shufflePos = state.shuffleOrder.indexOf(state.queueIndex);
    }
    startQueuePlayback(true, 0);
  }

  function enqueueActivePlaylist() {
    const playlist = getActivePlaylist();
    if (!playlist || !playlist.songs.length) return;
    const songs = playlist.songs.map(normalizeSong).filter(Boolean);
    let added = 0;
    for (const song of songs) {
      if (addToQueue(song, { silent: true })) added += 1;
    }
    if (added) {
      const storageFailed = Date.now() - state.lastStorageErrorAt < 1500;
      showToast(storageFailed ? `已把 ${added} 首加入播放队列，但浏览器存储空间不足，刷新后可能丢失` : `已把 ${added} 首加入播放队列`);
    }
  }

  function playActivePlaylist() {
    const playlist = getActivePlaylist();
    if (!playlist || !playlist.songs.length) return;
    const songs = playlist.songs.map(normalizeSong).filter(Boolean);
    if (!songs.length) return;
    playSongs(songs, 0);
    showToast(`已开始播放“${playlist.name}” · ${songs.length} 首`);
  }

  function renderPlaylistDialogList() {
    elements.playlistDialogList.replaceChildren();
    const candidates = state.playlists.filter((item) => item.id !== LIKED_PLAYLIST_ID);
    if (!candidates.length) {
      const hint = document.createElement('div');
      hint.className = 'dialog-blank';
      hint.textContent = '还没有歌单，在下方输入名称新建一个；喜欢歌曲可直接点红心。';
      elements.playlistDialogList.appendChild(hint);
      return;
    }
    candidates.forEach((playlist) => {
      const saved = Boolean(state.dialogSong && playlist.songs.some((item) => item.id === state.dialogSong.id));
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `dialog-playlist-btn${saved ? ' is-saved' : ''}`;
      button.setAttribute('aria-pressed', saved ? 'true' : 'false');
      const main = document.createElement('span');
      main.className = 'queue-item-main';
      const name = document.createElement('strong');
      name.textContent = playlist.name;
      const meta = document.createElement('small');
      meta.textContent = `${playlist.songs.length} 首`;
      main.append(name, meta);
      const action = document.createElement('span');
      action.className = 'dialog-playlist-action';
      action.textContent = saved ? '已保存' : '保存';
      button.append(main, action);
      button.addEventListener('click', () => {
        toggleSongInPlaylist(playlist.id, state.dialogSong);
        state.activePlaylistId = playlist.id;
        renderPlaylists();
      });
      elements.playlistDialogList.appendChild(button);
    });
  }

  function openPlaylistDialog(rawSong) {
    const song = normalizeSong(rawSong);
    if (!song) return;
    state.dialogSong = song;
    elements.playlistDialogTrack.replaceChildren();
    const thumb = document.createElement('span');
    thumb.className = 'queue-thumb';
    const note = document.createElement('span');
    note.textContent = '♪';
    thumb.appendChild(note);
    setCoverImage(thumb, song.cover, '');
    const main = document.createElement('span');
    main.className = 'queue-item-main';
    const title = document.createElement('strong');
    title.textContent = song.title;
    const artist = document.createElement('small');
    artist.textContent = song.artist;
    main.append(title, artist);
    elements.playlistDialogTrack.append(thumb, main);
    elements.playlistDialogInput.value = '';
    renderPlaylistDialogList();
    if (typeof elements.playlistDialog.showModal === 'function') {
      if (!elements.playlistDialog.open) elements.playlistDialog.showModal();
    } else {
      elements.playlistDialog.setAttribute('open', '');
    }
  }

  function closePlaylistDialog() {
    if (typeof elements.playlistDialog.close === 'function' && elements.playlistDialog.open) {
      elements.playlistDialog.close();
    } else {
      elements.playlistDialog.removeAttribute('open');
    }
    state.dialogSong = null;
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

  function updateHeroCopyVisibility() {
    if (state.heroCopyDismissed) return;
    if (window.innerWidth <= 900) return; // 桌面端专属的入场文案收起动效
    if (window.scrollY <= 24) return;
    const copy = elements.heroCopy;
    const dock = elements.searchForm;
    if (!copy || !dock) return;
    if (dock.getBoundingClientRect().top <= 160) {
      state.heroCopyDismissed = true;
      document.body.classList.add('hero-copy-dismissed');
    }
  }

  function updateActiveNav() {
    const y = window.scrollY + 140;
    const sections = Array.from(document.querySelectorAll('[data-observe]'));
    let activeId = sections[0]?.id || 'overview';
    for (const section of sections) {
      const top = section.getBoundingClientRect().top + window.scrollY;
      if (top <= y) activeId = section.id;
    }
    document.querySelectorAll('.rail-nav a[data-section]').forEach((link) => {
      link.classList.toggle('is-active', link.dataset.section === activeId);
    });
  }

  function bindEvents() {
    setupMediaSession();
    elements.queueList.addEventListener('scroll', () => {
      if (state.openPanel !== 'queue' || state.queueScrollRaf) return;
      state.queueScrollRaf = window.requestAnimationFrame(() => {
        state.queueScrollRaf = 0;
        if (state.openPanel !== 'queue' || !state.queue.length) return;
        const { start, end } = computeQueueWindow(state.queue.length);
        if (start !== state.queueWindowStart || end !== state.queueWindowEnd) renderQueueWindow();
      });
    }, { passive: true });
    elements.refreshBtn.addEventListener('click', () => refreshHealth());
    if (elements.railToggleBtn) elements.railToggleBtn.addEventListener('click', toggleRailCollapsed);
    if (elements.themeBtn) elements.themeBtn.addEventListener('click', cycleThemeMode);
    try {
      const media = window.matchMedia ? window.matchMedia('(prefers-color-scheme: light)') : null;
      if (media) {
        const onSystemThemeChange = () => { if (getThemeMode() === 'auto') applyAppearance(); };
        if (typeof media.addEventListener === 'function') media.addEventListener('change', onSystemThemeChange);
        else if (typeof media.addListener === 'function') media.addListener(onSystemThemeChange);
      }
    } catch {}

    elements.searchForm.addEventListener('submit', (event) => {
      event.preventDefault();
      runSearch(elements.searchInput.value);
    });

    document.querySelectorAll('.chip[data-query]').forEach((chip) => {
      chip.addEventListener('click', () => runSearch(chip.dataset.query || chip.textContent));
    });

    elements.playAllResultsBtn.addEventListener('click', () => {
      if (state.songs.length) playSongs(state.songs, 0);
    });

    const goPrev = () => playPrevious();
    const goNext = () => playNext(false);
    elements.playPauseBtn.addEventListener('click', togglePlayback);
    elements.nowPlayingPlayPauseBtn.addEventListener('click', togglePlayback);
    elements.prevBtn.addEventListener('click', goPrev);
    elements.nowPlayingPrevBtn.addEventListener('click', goPrev);
    elements.nextBtn.addEventListener('click', goNext);
    elements.nowPlayingNextBtn.addEventListener('click', goNext);
    elements.playModeBtn.addEventListener('click', cyclePlayMode);
    elements.nowPlayingModeBtn.addEventListener('click', cyclePlayMode);
    elements.nowPlayingQueueBtn.addEventListener('click', () => togglePanel('queue'));
    elements.closePlayerBtn.addEventListener('click', closePlayer);
    elements.nowPlayingLikeBtn.addEventListener('click', () => {
      if (state.currentSong) toggleLike(state.currentSong);
    });
    elements.playerDetailsBtn.addEventListener('click', () => togglePanel('lyrics'));
    elements.playerDetailsBtn.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      togglePanel('lyrics');
    });
    elements.lyricsOffsetEarlier.addEventListener('click', () => setLyricsManualShift(state.lyricsManualShiftSec - 0.5));
    elements.lyricsOffsetLater.addEventListener('click', () => setLyricsManualShift(state.lyricsManualShiftSec + 0.5));
    elements.lyricsOffsetReset.addEventListener('click', () => setLyricsManualShift(0));

    const bindProgressTrack = (track) => {
      track.addEventListener('click', (event) => {
        const rect = track.getBoundingClientRect();
        if (!rect.width) return;
        seekToRatio((event.clientX - rect.left) / rect.width);
      });
      track.addEventListener('keydown', (event) => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        const audio = elements.audio;
        if (!Number.isFinite(audio.duration) || audio.duration <= 0) {
          showToast('首次播放还在转码缓存，稍后即可调节进度');
          return;
        }
        const delta = event.key === 'ArrowRight' ? 5 : -5;
        seekToTime(audio.currentTime + delta);
      });
    };
    bindProgressTrack(elements.progressTrack);
    bindProgressTrack(elements.nowPlayingProgressTrack);

    const markManualLyricsScroll = () => noteManualLyricsScroll();
    elements.lyricsBody.addEventListener('wheel', markManualLyricsScroll, { passive: true });
    elements.lyricsBody.addEventListener('touchstart', markManualLyricsScroll, { passive: true });
    elements.lyricsBody.addEventListener('touchmove', markManualLyricsScroll, { passive: true });
    elements.lyricsBody.addEventListener('pointerdown', (event) => {
      if (event.target === elements.lyricsBody) markManualLyricsScroll();
    }, { passive: true });
    elements.lyricsBody.addEventListener('scroll', () => {
      if (Date.now() < state.lyricsProgrammaticUntil) return;
      markManualLyricsScroll();
    }, { passive: true });
    elements.lyricsBody.addEventListener('keydown', (event) => {
      if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(event.key)) markManualLyricsScroll();
    });
    elements.lyricsPanel.addEventListener('click', (event) => {
      if (event.target === elements.lyricsPanel) closePanels();
    });
    if ('ResizeObserver' in window) {
      state.lyricsResizeObserver = new ResizeObserver(() => {
        if (elements.lyricsPanel.hidden) return;
        window.cancelAnimationFrame(state.lyricsScrollFrame);
        state.lyricsScrollFrame = window.requestAnimationFrame(() => {
          updateLyricsPadding();
          scrollLyricsToActive('auto');
        });
      });
      state.lyricsResizeObserver.observe(elements.lyricsBody);
    }

    elements.volumeSlider.addEventListener('input', () => {
      setVolume(Number(elements.volumeSlider.value) / 100);
      if (state.playerVolumePopoverOpen) schedulePlayerVolumePopoverClose(1200);
    });
    elements.volumeSlider.addEventListener('pointerdown', clearPlayerVolumePopoverTimer, { passive: true });
    elements.volumeSlider.addEventListener('pointerup', () => {
      if (state.playerVolumePopoverOpen) schedulePlayerVolumePopoverClose(900);
    }, { passive: true });
    elements.volumeSlider.addEventListener('change', () => {
      if (state.playerVolumePopoverOpen) schedulePlayerVolumePopoverClose(900);
    });
    elements.nowPlayingVolumeSlider.addEventListener('input', () => {
      setVolume(Number(elements.nowPlayingVolumeSlider.value) / 100);
      if (state.volumePopoverOpen) scheduleVolumePopoverClose(1200);
    });
    elements.nowPlayingVolumeSlider.addEventListener('pointerdown', clearVolumePopoverTimer, { passive: true });
    elements.nowPlayingVolumeSlider.addEventListener('pointerup', () => {
      if (state.volumePopoverOpen) scheduleVolumePopoverClose(900);
    }, { passive: true });
    elements.nowPlayingVolumeSlider.addEventListener('change', () => {
      if (state.volumePopoverOpen) scheduleVolumePopoverClose(900);
    });
    elements.muteBtn.addEventListener('click', togglePlayerVolumePopover);
    elements.nowPlayingMuteBtn.addEventListener('click', toggleVolumePopover);
    document.addEventListener('pointerdown', (event) => {
      if (state.volumePopoverOpen && elements.nowPlayingVolumeControl && !elements.nowPlayingVolumeControl.contains(event.target)) {
        closeVolumePopover();
      }
      if (state.playerVolumePopoverOpen && elements.volumeControl && !elements.volumeControl.contains(event.target)) {
        closePlayerVolumePopover();
      }
    });
    elements.balanceBtn.addEventListener('click', toggleVolumeBalance);
    elements.nowPlayingBalanceBtn.addEventListener('click', toggleVolumeBalance);
    elements.volumeBalanceToggle.addEventListener('change', () => {
      state.settings.volumeBalance = elements.volumeBalanceToggle.checked;
      saveSettings();
      applyVolumeBalance();
      showToast(state.settings.volumeBalance ? '音量平衡已开启' : '音量平衡已关闭');
    });

    elements.queueBtn.addEventListener('click', () => togglePanel('queue'));
    elements.queueOpenBtn.addEventListener('click', () => togglePanel('queue'));
    elements.closeQueueBtn.addEventListener('click', closePanels);
    elements.historyOpenBtn.addEventListener('click', () => togglePanel('history'));
    elements.closeHistoryBtn.addEventListener('click', closePanels);
    elements.clearHistoryBtn.addEventListener('click', clearHistory);
    elements.closeLyricsBtn.addEventListener('click', closePanels);
    if (elements.pureModeBtn) elements.pureModeBtn.addEventListener('click', togglePureLyricsMode);
    elements.playlistOpenBtn.addEventListener('click', () => togglePanel('playlist'));
    elements.closePlaylistBtn.addEventListener('click', closePanels);
    elements.settingsBtn.addEventListener('click', openSettingsDialog);
    elements.closeSettingsBtn.addEventListener('click', closeSettingsDialog);
    elements.closeSettingsBtn2.addEventListener('click', closeSettingsDialog);
    elements.resetSettingsBtn.addEventListener('click', resetSettings);
    elements.lyricsAutoFollow.addEventListener('change', () => {
      state.settings.lyricsAutoFollow = elements.lyricsAutoFollow.checked;
      saveSettings();
      if (state.openPanel === 'lyrics') {
        clearLyricsFollowTimer();
        state.lyricsUserScrollUntil = 0;
        state.lyricsNeedsRecenter = false;
        updateLyricsHighlight(true, 'smooth');
      }
    });
    elements.settingsDialog.addEventListener('click', (event) => {
      if (event.target === elements.settingsDialog) closeSettingsDialog();
    });
    elements.settingsDialog.addEventListener('cancel', (event) => {
      event.preventDefault();
      closeSettingsDialog();
    });

    elements.clearQueueBtn.addEventListener('click', () => {
      if (!state.currentSong || state.queueIndex < 0) {
        state.queue = [];
        state.queueIndex = -1;
        state.resumePosition = 0;
        resetShuffleOrder();
        renderQueue();
        updatePlayerButtons();
        saveQueue();
        showToast('已清空播放队列');
        return;
      }
      const current = state.queue[state.queueIndex];
      state.queue = [current];
      state.queueIndex = 0;
      state.resumePosition = Number.isFinite(elements.audio.currentTime)
        ? elements.audio.currentTime
        : state.resumePosition;
      resetShuffleOrder();
      renderQueue();
      updatePlayerButtons();
      updateActiveTrack();
      saveQueue();
      showToast('已清空播放队列，当前歌曲保留');
    });

    elements.playlistForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const playlist = createPlaylist(elements.playlistNameInput.value);
      if (playlist) elements.playlistNameInput.value = '';
    });
    elements.playlistPlayAllBtn.addEventListener('click', playActivePlaylist);
    elements.playlistEnqueueAllBtn.addEventListener('click', enqueueActivePlaylist);
    elements.playlistDeleteBtn.addEventListener('click', deleteActivePlaylist);

    elements.closePlaylistDialogBtn.addEventListener('click', closePlaylistDialog);
    elements.playlistDialogForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const playlist = createPlaylist(elements.playlistDialogInput.value, state.dialogSong);
      if (playlist) closePlaylistDialog();
    });
    elements.playlistDialog.addEventListener('click', (event) => {
      if (event.target === elements.playlistDialog) closePlaylistDialog();
    });
    elements.playlistDialog.addEventListener('cancel', (event) => {
      event.preventDefault();
      closePlaylistDialog();
    });

    const audio = elements.audio;
    audio.addEventListener('loadedmetadata', () => {
      applyPendingResume();
      updateProgress();
      updateLyricsTools();
      updateLyricsHighlight(true);
    });
    audio.addEventListener('durationchange', () => {
      updateProgress();
      updateLyricsTools();
    });
    audio.addEventListener('timeupdate', () => {
      updateProgress();
      updateLyricsHighlight();
      if (!audio.paused && Date.now() - state.lastQueueSaveAt > 5000) saveQueue();
    });
    audio.addEventListener('seeked', () => {
      updateProgress();
      updateLyricsHighlight(true);
    });
    audio.addEventListener('play', () => setPlayButtonState(true));
    audio.addEventListener('playing', () => {
      setPlayerBuffering(false);
      setPlayButtonState(true);
      updateProgress();
      updateLyricsHighlight(true);
      if (state.settings.volumeBalance !== false) startVolumeBalance();
      saveQueue();
      refreshHealth({ silent: true });
    });
    audio.addEventListener('waiting', () => {
      if (!audio.paused) setPlayerBuffering(true);
    });
    audio.addEventListener('pause', () => {
      stopVolumeBalance();
      setPlayerBuffering(false);
      setPlayButtonState(false);
      saveQueue();
    });
    audio.addEventListener('ended', () => {
      stopVolumeBalance();
      if (playNext(true)) return;
      setPlayButtonState(false);
      setPlayerBuffering(false);
      state.pendingResume = 0;
      state.resumePosition = 0;
      elements.progressFill.style.width = '100%';
      elements.nowPlayingProgressFill.style.width = '100%';
      updatePlayerButtons();
      saveQueue();
    });
    audio.addEventListener('error', () => {
      if (state.currentSong) handlePlaybackError();
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        if (elements.settingsDialog.open) {
          closeSettingsDialog();
          return;
        }
        if (elements.playlistDialog.open) {
          closePlaylistDialog();
          return;
        }
        if (state.volumePopoverOpen) {
          closeVolumePopover();
          return;
        }
        if (state.playerVolumePopoverOpen) {
          closePlayerVolumePopover();
          return;
        }
        if (state.openPanel === 'lyrics' && state.pureLyrics) {
          setPureLyricsMode(false);
          return;
        }
        if (state.openPanel) closePanels();
        return;
      }
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target;
      const tag = target?.tagName?.toLowerCase();
      const isTyping = tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable;
      if (event.key === '/') {
        if (isTyping) return;
        event.preventDefault();
        elements.searchInput.focus();
        elements.searchInput.select();
        return;
      }
      if (elements.playlistDialog.open || elements.settingsDialog.open || isTyping) return;
      const interactive = tag === 'button' || tag === 'a' || target?.getAttribute?.('role') === 'slider' || target?.getAttribute?.('role') === 'button';
      if (interactive) return;
      const audio = elements.audio;
      switch (event.code) {
        case 'Space':
          if (!state.currentSong) break;
          event.preventDefault();
          togglePlayback();
          break;
        case 'ArrowLeft':
          if (!state.currentSong) break;
          event.preventDefault();
          seekToTime((Number(audio.currentTime) || 0) - 5);
          break;
        case 'ArrowRight':
          if (!state.currentSong) break;
          event.preventDefault();
          seekToTime((Number(audio.currentTime) || 0) + 5);
          break;
        case 'ArrowUp':
          event.preventDefault();
          setVolume(Math.min(1, state.volume + 0.05));
          break;
        case 'ArrowDown':
          event.preventDefault();
          setVolume(Math.max(0, state.volume - 0.05));
          break;
        case 'KeyM':
          toggleMute();
          break;
        case 'KeyL':
          togglePanel('lyrics');
          break;
        case 'KeyF':
          if (state.openPanel === 'lyrics') {
            event.preventDefault();
            togglePureLyricsMode();
          }
          break;
        case 'KeyQ':
          togglePanel('queue');
          break;
        case 'KeyH':
          togglePanel('history');
          break;
        case 'KeyP':
          togglePanel('playlist');
          break;
        default:
          break;
      }
    });

    let scrollFrame = 0;
    window.addEventListener('scroll', () => {
      if (scrollFrame) return;
      scrollFrame = window.requestAnimationFrame(() => {
        scrollFrame = 0;
        updateHeroCopyVisibility();
        updateActiveNav();
      });
    }, { passive: true });

    document.querySelectorAll('.rail-nav a[data-section]').forEach((link) => {
      link.addEventListener('click', () => {
        document.querySelectorAll('.rail-nav a[data-section]').forEach((item) => item.classList.remove('is-active'));
        link.classList.add('is-active');
      });
    });
    document.querySelectorAll('[data-open-panel]').forEach((link) => {
      link.addEventListener('click', (event) => {
        event.preventDefault();
        const name = link.dataset.openPanel;
        togglePanel(name);
        document.querySelectorAll('.rail-nav a[data-open-panel]').forEach((item) => {
          item.classList.toggle('is-active', state.openPanel === item.dataset.openPanel);
        });
      });
    });

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) refreshHealth({ silent: true });
    });
    window.addEventListener('pagehide', saveQueue);
    window.addEventListener('beforeunload', saveQueue);
  }

  async function init() {
    loadSettings();
    applyAppearance();
    {
      const savedOffsets = readStorage(LYRICS_OFFSET_KEY, {});
      state.lyricsOffsets = savedOffsets && typeof savedOffsets === 'object' && !Array.isArray(savedOffsets) ? savedOffsets : {};
    }
    loadPlayMode();
    loadHistoryFromStorage();
    loadVolume();
    loadPlaylistsFromStorage();
    applyVolumeBalance();
    applyRailCollapsed(readStorage(RAIL_COLLAPSED_KEY, false), { persist: false });
    bindEvents();
    restoreQueue();
    renderPlaylists();
    renderHistory();
    updateLikeButtons();
    updateActiveNav();
    updateHeroCopyVisibility();
    updatePlayerButtons();
    await refreshHealth({ silent: true });

    const initialQuery = new URLSearchParams(window.location.search).get('q');
    if (initialQuery && initialQuery.trim()) {
      elements.searchInput.value = initialQuery.trim();
      runSearch(initialQuery);
    } else {
      resetEmptyState();
    }

    setInterval(() => {
      if (!document.hidden) refreshHealth({ silent: true });
    }, 15000);
  }

  init();
})();
