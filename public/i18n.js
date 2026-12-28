(() => {
  'use strict';

  // i18n scaffold: add locales here and mark static nodes with data-i18n / data-i18n-aria-label.
  const messages = {
    'zh-CN': {
      'nav.overview': '播放器',
      'nav.search': '搜索播放',
      'nav.access': '服务与接入',
      'player.prev': '上一首',
      'player.play': '播放',
      'player.pause': '暂停',
      'player.next': '下一首',
      'player.like': '喜欢',
      'player.unlike': '取消喜欢',
      'player.balanceOn': '音量平衡：开',
      'player.balanceOff': '音量平衡：关',
      'action.playAll': '播放全部',
      'action.addQueue': '添加到播放队列',
      'action.playNext': '下一首播放',
      'action.saveToPlaylist': '保存到歌单',
      'playlist.liked': '我喜欢的音乐',
      'settings.volumeBalance': '音量平衡（自动响度补偿）',
    },
  };

  let locale = 'zh-CN';

  function t(key, fallback) {
    const table = messages[locale] || messages['zh-CN'];
    if (Object.prototype.hasOwnProperty.call(table, key)) return table[key];
    return fallback === undefined ? key : fallback;
  }

  function apply(root = document) {
    root.querySelectorAll('[data-i18n]').forEach((node) => {
      const value = t(node.dataset.i18n, node.textContent);
      if (value) node.textContent = value;
    });
    root.querySelectorAll('[data-i18n-aria-label]').forEach((node) => {
      const value = t(node.dataset.i18nAriaLabel, node.getAttribute('aria-label') || '');
      if (value) node.setAttribute('aria-label', value);
    });
  }

  window.BiliMusicI18n = {
    get locale() { return locale; },
    setLocale(next) {
      if (messages[next]) {
        locale = next;
        document.documentElement.lang = next;
      }
      return locale;
    },
    t,
    apply,
    messages,
  };
})();
