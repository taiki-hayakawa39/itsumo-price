'use strict';
(() => {
  const status = document.getElementById('pwa-status');
  const offline = document.getElementById('offline-status');
  const install = document.getElementById('install-app');
  const help = document.getElementById('install-help');
  const standalone = matchMedia('(display-mode: standalone)');
  let promptEvent = null, ready = false, failed = false, waiting = false;
  function refresh() {
    const installed = standalone.matches || navigator.standalone === true;
    install.hidden = installed || !promptEvent;
    status.textContent = installed ? 'ホーム画面アプリとして起動中です。' : !isSecureContext || location.protocol === 'file:' ? 'インストールにはHTTPSでの公開（またはlocalhost）が必要です。' : promptEvent ? 'ホーム画面からすぐに開けるようにできます。' : 'ブラウザのメニューからホーム画面に追加できます。';
    offline.textContent = [navigator.onLine ? 'オンライン' : 'オフライン', waiting ? '更新あり：アプリと開いているタブをすべて閉じてから開き直してください。' : ready ? 'オフライン利用の準備完了' : failed ? 'オフライン準備ができません。オンラインで開き直してください。' : 'オフライン利用の準備中'].join(' · ');
    if (installed) help.open = false;
  }
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); promptEvent = e; refresh(); });
  window.addEventListener('appinstalled', () => { promptEvent = null; refresh(); });
  install.addEventListener('click', async () => {
    const event = promptEvent;
    if (!event) return;
    promptEvent = null; refresh();
    try { await event.prompt(); await event.userChoice; } catch { help.open = true; }
    refresh();
  });
  window.addEventListener('online', refresh);
  window.addEventListener('offline', refresh);
  standalone.addEventListener?.('change', refresh);
  if ('serviceWorker' in navigator && isSecureContext && location.protocol !== 'file:') {
    navigator.serviceWorker.register('./sw.js').then(reg => {
      const inspect = () => { waiting = !!reg.waiting && !!navigator.serviceWorker.controller; refresh(); };
      reg.addEventListener('updatefound', () => { reg.installing?.addEventListener('statechange', inspect); });
      navigator.serviceWorker.addEventListener('controllerchange', () => { waiting = false; refresh(); });
      inspect();
      navigator.serviceWorker.ready.then(() => { ready = true; refresh(); });
    }).catch(() => { failed = true; refresh(); });
  } else { failed = true; }
  refresh();
})();
