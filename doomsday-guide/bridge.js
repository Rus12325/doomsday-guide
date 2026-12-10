/* ============ Android-мост (APK) ============
   Определяет window.pywebview через AndroidBridge, если приложение
   открыто в Android WebView. В exe/браузере ничего не делает. */
(function () {
  if (typeof AndroidBridge === 'undefined') return;
  if (window.pywebview && window.pywebview.api) return;

  function call(name) {
    const args = [].slice.call(arguments, 1);
    try {
      return Promise.resolve(AndroidBridge[name].apply(AndroidBridge, args));
    } catch (e) {
      return Promise.reject(e);
    }
  }

  window.pywebview = {
    api: {
      get_app_version: function () { return call('getAppVersion'); },
      tg_config: function () { return call('tgConfig'); },
      ai_key: function () { return call('aiKey'); },
      check_release: function (repo) { return call('checkRelease', String(repo || 'Rus12325/doomsday-guide')); },
      install_update: function () { return call('installUpdate'); },
      open_external: function (url) { return call('openUrl', String(url || '')); },
      cloud_files: function (weblink) { return call('cloudFiles', String(weblink || '')); }
    }
  };

  // внешние ссылки (в т.ч. target="_blank") — в браузер устройства
  document.addEventListener('click', function (e) {
    const a = e.target && e.target.closest && e.target.closest('a[target="_blank"], a.updl, a.upl');
    if (a && a.href && !a.href.startsWith('file:')) {
      e.preventDefault();
      AndroidBridge.openUrl(a.href);
    }
  }, true);
})();
