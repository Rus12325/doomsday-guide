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

  function hasMethod(name) {
    return typeof AndroidBridge[name] === 'function';
  }

  window.pywebview = {
    api: {
      get_app_version: function () { return call('getAppVersion'); },
      check_release: function (repo) { return call('checkRelease', String(repo || 'Rus12325/doomsday-guide')); },
      install_update: function () { return call('installUpdate'); },
      open_external: function (url) { return call('openUrl', String(url || '')); },
      cloud_files: function (weblink) { return call('cloudFiles', String(weblink || '')); }
    }
  };

  // Новые методы для отправки без секретов в JS.
  // Доступны только если AndroidBridge их реально предоставляет.
  if (hasMethod('tgSend')) {
    window.pywebview.api.tg_send = function (text) { return call('tgSend', String(text || '')); };
  }
  if (hasMethod('aiChat')) {
    window.pywebview.api.ai_chat = function (messages, model) {
      return call('aiChat', JSON.stringify(messages || []), String(model || ''));
    };
  }

  // внешние ссылки (в т.ч. target="_blank") — в браузере устройства
  document.addEventListener('click', function (e) {
    const a = e.target && e.target.closest && e.target.closest('a[target="_blank"], a.updl, a.upl');
    if (a && a.href && !a.href.startsWith('file:')) {
      e.preventDefault();
      AndroidBridge.openUrl(a.href);
    }
  }, true);
})();
