import {
  banners,
  colors,
  emptyApp,
  icons,
  parseBackup,
  validateApp,
} from './model.js';
import { getStore, mode } from './store-v2.js?v=20261224-village-stories';
import { appCard, node } from './ui.js';
import { setupCmsAdmin } from './cms-admin.js?v=20261224-village-stories';

const byId = (id) => document.getElementById(id);
const iconLabels = [
  'Văn bản và đồng hồ',
  'Hộp thư',
  'Thiết chế văn hóa',
  'Di sản',
  'Lưới ứng dụng',
];
const colorLabels = ['Cyan', 'Đỏ', 'Vàng', 'Xanh lục', 'Xanh dương', 'Tím'];
const bannerLabels = ['i-TDHVB', 'i-PAGD', 'i-TCVH', 'i-DSVH'];
const maxFileBytes = 2 * 1024 * 1024;

function fillOptions(select, keys, labels) {
  select.replaceChildren(
    ...keys.map((key, index) => {
      const option = node('option', '', labels[index]);
      option.value = key;
      return option;
    }),
  );
}
function action(label, callback, variant = '') {
  const button = node('button', `button ${variant}`, label);
  button.type = 'button';
  button.addEventListener('click', callback);
  return button;
}
function notify(el, message, error = false) {
  el.textContent = message;
  el.classList.toggle('error', error);
}
function humanError(error) {
  const messages = {
    'auth/popup-blocked': 'Trình duyệt đã chặn cửa sổ đăng nhập Google.',
    'auth/popup-closed-by-user':
      'Cửa sổ đăng nhập đã đóng. Bạn có thể thử lại.',
    'auth/unauthorized-domain':
      'Tên miền hiện tại chưa được cho phép trong Firebase Authentication.',
    'auth/network-request-failed': 'Không thể kết nối dịch vụ đăng nhập.',
    'permission-denied': 'Tài khoản không có quyền thực hiện thao tác này.',
    unavailable: 'Không thể kết nối Firestore. Vui lòng thử lại khi có mạng.',
  };
  return (
    messages[error.code] ??
    (error.code ? 'Thao tác chưa hoàn tất. Vui lòng thử lại.' : error.message)
  );
}

export async function setupAdmin() {
  const status = byId('admin-status');
  const message = byId('admin-message');
  const formMessage = byId('form-message');
  const dashboard = byId('dashboard');
  const editor = byId('editor');
  const form = byId('app-form');
  const field = (name) => form.elements.namedItem(name);
  const login = byId('login');
  const logout = byId('logout');
  const list = byId('admin-list');
  const backupFile = byId('backup-file');
  const confirmDialog = byId('confirm-dialog');
  const store = await getStore();
  let current = [];
  let existing = null;
  let stopCatalog;
  let stopAdmin;
  let busy = false;
  let canWrite = false;

  if (!store) {
    notify(
      status,
      'Trang quản trị cần cấu hình Firebase Authentication và Cloud Firestore.',
    );
    return;
  }

  fillOptions(field('icon'), icons, iconLabels);
  fillOptions(field('color'), colors, colorLabels);
  fillOptions(
    field('bannerPreset'),
    ['', ...banners],
    ['Không chọn', ...bannerLabels],
  );
  function readForm() {
    const record = { id: field('id').value };
    for (const key of Object.keys(emptyApp)) {
      const control = field(key);
      if (key === 'banner')
        record.banner =
          field('bannerUrl').value.trim() || field('bannerPreset').value;
      else if (control.type === 'checkbox') record[key] = control.checked;
      else if (control.type === 'number') record[key] = control.valueAsNumber;
      else record[key] = control.value.trim();
    }
    return record;
  }

  let pastPreview;
  function renderPreview() {
    const record = readForm();
    const signature = JSON.stringify([
      record.id,
      record.short,
      record.name,
      record.description,
      record.version,
      record.icon,
      record.color,
      record.banner,
      record.showAccess,
      record.showDownload,
      record.accessUrl,
      record.downloadUrl,
    ]);
    if (signature === pastPreview) return;
    pastPreview = signature;
    byId('card-preview').replaceChildren(
      appCard(record, { showMissing: true }),
    );
  }
  function edit(app) {
    existing = app ?? null;
    const values = app ?? {
      ...emptyApp,
      id: '',
      order: Math.min(999999, (current.at(-1)?.order ?? 0) + 10),
    };
    form.reset();
    field('id').value = values.id;
    field('id').readOnly = Boolean(app);
    for (const [key, value] of Object.entries(values)) {
      if (key === 'banner') {
        const isPreset = banners.includes(value);
        field('bannerPreset').value = isPreset ? value : '';
        field('bannerUrl').value = isPreset ? '' : value;
      } else if (field(key)?.type === 'checkbox') field(key).checked = value;
      else if (field(key)) field(key).value = value;
    }
    byId('form-heading').textContent = app
      ? `Chỉnh sửa ${app.short}`
      : 'Thêm ứng dụng';
    notify(formMessage, '');
    editor.hidden = false;
    renderPreview();
    field(app ? 'short' : 'id').focus();
  }

  function confirm(text, label) {
    if (confirmDialog.open) return Promise.resolve(false);
    byId('confirm-copy').textContent = text;
    byId('confirm-action').textContent = label;
    confirmDialog.returnValue = 'cancel';
    return new Promise((resolve) => {
      confirmDialog.addEventListener(
        'close',
        () => resolve(confirmDialog.returnValue === 'confirm'),
        { once: true },
      );
      confirmDialog.showModal();
    });
  }

  async function run(target, operation) {
    if (!canWrite || busy) return;
    busy = true;
    byId('save-app').disabled = true;
    notify(target, 'Đang xử lý…');
    try {
      notify(target, await operation());
    } catch (error) {
      notify(target, humanError(error), true);
    } finally {
      busy = false;
      byId('save-app').disabled = false;
    }
  }

  function renderList(apps) {
    current = apps;
    byId('export-apps').disabled = !apps.length;
    list.replaceChildren(
      ...apps.map((app) => {
        const row = node('li', 'admin-row');
        const details = node('div');
        details.append(
          node('strong', '', `${app.short} · ${app.name}`),
          node(
            'small',
            '',
            `Thứ tự ${app.order} · ${app.published ? 'Đã công bố' : 'Đang ẩn'}${app.version ? ` · ${app.version}` : ''}`,
          ),
        );
        const controls = node('div', 'row-actions');
        controls.append(
          action('Sửa', () => edit(app)),
          action(app.published ? 'Ẩn' : 'Công bố', () =>
            run(message, async () => {
              const updated = validateApp(
                { ...app, published: !app.published },
                { allowDemoLinks: mode === 'demo' },
              );
              await store.save(updated, false, app);
              return updated.published
                ? 'Đã công bố ứng dụng.'
                : 'Đã ẩn ứng dụng.';
            }),
          ),
          action(
            'Xóa',
            async () => {
              if (
                !(await confirm(
                  `Xóa ${app.short} khỏi danh mục? Hãy xuất bản sao lưu trước nếu bạn cần khôi phục dữ liệu.`,
                  'Xóa ứng dụng',
                ))
              )
                return;
              await run(message, async () => {
                await store.remove(app.id, app);
                if (existing?.id === app.id) editor.hidden = true;
                return 'Đã xóa ứng dụng.';
              });
            },
            'danger',
          ),
        );
        row.append(details, controls);
        return row;
      }),
    );
    if (!apps.length)
      list.append(node('li', 'status', 'Danh mục chưa có ứng dụng.'));
  }

  const cms = setupCmsAdmin(store, () => current);
  function setAccess(allowed, cmsAllowed = false) {
    cms.setAuthorized(allowed && cmsAllowed);
    canWrite = allowed;
    dashboard.hidden = !allowed;
    stopCatalog?.();
    stopCatalog = undefined;
    if (!allowed) {
      editor.hidden = true;
      renderList([]);
      return;
    }
    stopCatalog = store.watchAll(renderList, (error) =>
      notify(message, humanError(error), true),
    );
  }

  if (mode === 'demo') {
    notify(status, 'Bản xem trước. Thay đổi được lưu trong trình duyệt này.');
    setAccess(true, true);
  } else {
    store.watchAuth((user) => {
      stopAdmin?.();
      stopAdmin = undefined;
      setAccess(false);
      login.hidden = Boolean(user);
      logout.hidden = !user;
      if (!user) {
        notify(status, 'Đăng nhập bằng tài khoản Google đã được cấp quyền.');
        return;
      }
      notify(status, 'Đang kiểm tra quyền quản trị…');
      stopAdmin = store.watchAdmin(
        user.uid,
        (allowed, profile) => {
          setAccess(allowed, allowed && profile?.siteAdmin === true);
          notify(
            status,
            allowed
              ? `Đã đăng nhập: ${user.email ?? 'Quản trị viên'}${profile?.siteAdmin===true?' · Quản trị website':' · Quản trị danh mục'}`
              : 'Tài khoản này chưa được cấp quyền quản trị.',
            !allowed,
          );
        },
        () => {
          setAccess(false);
          notify(status, 'Không thể kiểm tra quyền quản trị.', true);
        },
      );
    });
    login.addEventListener('click', async () => {
      login.disabled = true;
      try {
        await store.login();
      } catch (error) {
        notify(status, humanError(error), true);
      } finally {
        login.disabled = false;
      }
    });
    logout.addEventListener('click', async () => {
      try {
        await store.logout();
      } catch (error) {
        notify(status, humanError(error), true);
      }
    });
  }

  byId('add-app').addEventListener('click', () => edit());
  byId('cancel-edit').addEventListener('click', () => {
    editor.hidden = true;
    byId('add-app').focus();
  });
  form.addEventListener('input', renderPreview);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    run(formMessage, async () => {
      const app = validateApp(readForm(), { allowDemoLinks: mode === 'demo' });
      const creating = !existing;
      await store.save(app, creating, existing);
      editor.hidden = true;
      notify(
        message,
        app.published
          ? 'Đã lưu và công bố ứng dụng.'
          : 'Đã lưu ứng dụng ở trạng thái ẩn.',
      );
      byId('add-app').focus();
      return '';
    });
  });
  byId('export-apps').addEventListener('click', () => {
    const json = JSON.stringify({ schemaVersion: 1, apps: current }, null, 2);
    const url = URL.createObjectURL(
      new Blob([json], { type: 'application/json' }),
    );
    const anchor = node('a');
    anchor.href = url;
    anchor.download = `i-vhxh-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify(
      message,
      'Đã tạo bản sao lưu. Tệp có thể chứa dữ liệu ứng dụng đang ẩn.',
    );
  });
  byId('import-apps').addEventListener('click', () => backupFile.click());
  backupFile.addEventListener('change', async () => {
    const file = backupFile.files[0];
    backupFile.value = '';
    if (!file) return;
    await run(message, async () => {
      if (file.size > maxFileBytes) throw Error('Tệp sao lưu vượt quá 2 MiB.');
      let incoming;
      try {
        incoming = parseBackup(await file.text());
      } catch (error) {
        if (error instanceof SyntaxError)
          throw Error('Tệp JSON không đúng định dạng.');
        throw error;
      }
      if (
        !(await confirm(
          `Nhập ${incoming.length} ứng dụng ở trạng thái ẩn? Nếu có mã trùng, thao tác sẽ dừng.`,
          'Nhập ứng dụng',
        ))
      )
        return 'Đã hủy nhập.';
      await store.import(incoming);
      return `Đã nhập ${incoming.length} ứng dụng ở trạng thái ẩn.`;
    });
  });
}
