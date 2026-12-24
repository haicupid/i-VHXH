import { setupShell, appCard, link } from './ui.js';
import { searchApps, safeUrl } from './model.js';
import { getStore, mode } from './store-v2.js?v=20261224-village-stories';

setupShell();
const home = document.body.dataset.page === 'home' && document.body.hasAttribute('data-home-loading');
if (home) {
  const main = document.querySelector('#main');
  const status = document.querySelector('#home-startup-status');
  const slow = setTimeout(() => {
    if (document.body.hasAttribute('data-home-loading'))
      status.textContent = 'Kết nối đang chậm. Anh/chị có thể tải lại hoặc mở danh mục ứng dụng.';
  }, 8000);
  const ready = () => { clearTimeout(slow); document.body.removeAttribute('data-home-loading'); };
  const unavailable = () => {
    clearTimeout(slow);
    if (document.body.hasAttribute('data-home-loading')) {
      status.textContent = 'Chưa thể tải giao diện đã công bố. Vui lòng tải lại hoặc mở danh mục ứng dụng.';
      main.querySelector('.home-startup-progress')?.setAttribute('hidden', '');
    }
  };
  const legacy = () => {
    main.replaceChildren(document.querySelector('#home-legacy').content.cloneNode(true));
    ready();
    initializeCatalog();
  };
  // Resolve the published configuration before showing any homepage. Load the renderer in parallel.
  Promise.all([getStore(), import('./cms-render.js?v=20261224-village-stories')]).then(([store, cms]) => {
    if (!store?.watchSitePublished) { legacy(); return; }
    return cms.setupPublicCMS(store, { onHomeReady: ready, onHomeEmpty: legacy, onHomeError: unavailable });
  }).catch(unavailable);
} else {
  if (document.body.dataset.page !== 'admin')
    Promise.all([getStore(), import('./cms-render.js?v=20261224-village-stories')]).then(([store, cms]) => cms.setupPublicCMS(store)).catch(()=>{});
  if (document.querySelector('#app-grid, #app-links, #guide-links')) initializeCatalog();
}
if (document.body.dataset.page === 'admin') {
  import('./admin-v2.js?v=20261224-village-stories')
    .then((module) => module.setupAdmin())
    .catch(() => {
      document.querySelector('#admin-status').textContent =
        'Không thể tải trang quản trị. Hãy kiểm tra kết nối rồi tải lại trang.';
    });
}

async function initializeCatalog() {
  const catalog = document.querySelector('#app-grid');
  const details = document.querySelector('#app-links');
  const guides = document.querySelector('#guide-links');
  const status = document.querySelector('#catalog-status');
  const search = document.querySelector('#app-search');
  const demoNotice = document.querySelector('#preview-note');
  let apps = [];
  let cached = false;
  let failed = false;
  if (demoNotice) demoNotice.hidden = mode !== 'demo';
  function render() {
    if (document.documentElement.dataset.cmsActive === "true") return;
    if (guides) {
      const entries = apps.flatMap((app) => {
        const url = safeUrl(app.guideUrl);
        if (!url) return [];
        const row = document.createElement('li');
        const item = link(app.name, url);
        item.rel = 'noopener noreferrer';
        row.append(item);
        return [row];
      });
      guides.replaceChildren(...entries);
      document.querySelector('#published-guides').hidden = !entries.length;
      return;
    }
    if (details) {
      const app = apps.find((item) => item.id === 'i-tdhvb');
      const buttons = app
        ? [
            [app.showAccess, app.accessUrl, 'Truy cập Web App'],
            [app.showDownload, app.downloadUrl, 'Tải phần mềm Windows'],
            [true, app.guideUrl, 'Hướng dẫn của ứng dụng'],
          ].flatMap(([enabled, value, label]) => {
            const url = enabled && safeUrl(value);
            if (!url) return [];
            const item = link(label, url, 'button', 'external');
            item.rel = 'noopener noreferrer';
            return [item];
          })
        : [];
      details.replaceChildren(...buttons);
      status.textContent = failed
        ? 'Tạm thời không thể kết nối danh mục.'
        : cached || !navigator.onLine
          ? 'Đang ngoại tuyến. Liên kết có thể chưa được cập nhật.'
          : buttons.length
            ? ''
            : 'Liên kết sẽ xuất hiện sau khi được nhà phát triển cung cấp và công bố.';
      return;
    }
    const result = searchApps(apps, search?.value || '');
    catalog.replaceChildren(
      ...result.map((app) => appCard(app, { showMissing: mode === 'demo' })),
    );
    if (failed)
      status.textContent =
        'Không thể kết nối danh mục. Vui lòng thử tải lại trang.';
    else if (cached || !navigator.onLine)
      status.textContent =
        'Đang ngoại tuyến hoặc chờ kết nối. Danh mục có thể chưa được cập nhật.';
    else if (result.length)
      status.textContent = search ? `${result.length} ứng dụng` : '';
    else
      status.textContent = search?.value.trim()
        ? 'Không tìm thấy ứng dụng phù hợp.'
        : 'Danh mục chưa có ứng dụng được công bố.';
  }
  const onError = () => {
    failed = true;
    render();
  };
  search?.addEventListener('input', render);
  window.addEventListener('offline', render);
  window.addEventListener('online', render);
  try {
    const store = await getStore();
    if (!store) return render();
    if (document.documentElement.dataset.cmsActive === "true") return;
    const unsubscribe = store.watchPublic((next, fromCache) => {
      apps = next;
      cached = fromCache;
      failed = false;
      render();
    }, onError);
    document.addEventListener('ivhxh-cms-active', unsubscribe, {once:true});
    window.addEventListener(
      'pagehide',
      (event) => {
        if (!event.persisted) unsubscribe();
      },
      { once: true },
    );
  } catch {
    onError();
  }
}
