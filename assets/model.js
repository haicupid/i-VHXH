export const icons = ['document', 'mail', 'building', 'heritage', 'grid'];
export const colors = ['cyan', 'red', 'gold', 'green', 'blue', 'violet'];
export const banners = ['tdhvb', 'pagd', 'tcvh', 'dsvh'];
export const maxBackupRows = 400;
export const emptyApp = {
  short: '',
  name: '',
  description: '',
  icon: 'grid',
  color: 'cyan',
  banner: '',
  version: '',
  accessUrl: '',
  downloadUrl: '',
  guideUrl: '',
  showAccess: false,
  showDownload: false,
  published: false,
  order: 0,
};
export const idPattern = /^[a-z0-9][a-z0-9-]{0,63}$/;
const httpsPattern =
  /^https:\/\/([a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?\.)+[a-zA-Z]{2,63}(:[0-9]{1,5})?([/?#][^\s\\<>"`\u0000-\u001f\u007f]*)?$/;
const fields = { short: 24, name: 100, description: 480, version: 40 };
const links = ['accessUrl', 'downloadUrl', 'guideUrl'];
const flags = ['showAccess', 'showDownload', 'published'];

export function safeUrl(value) {
  if (
    typeof value !== 'string' ||
    value.length > 1024 ||
    !httpsPattern.test(value)
  )
    return '';
  try {
    const url = new URL(value);
    if (url.protocol === 'https:' && !url.username && !url.password)
      return url.href;
  } catch {
    /* URL không hợp lệ. */
  }
  return '';
}

export function validateApp(input, { allowDemoLinks = false } = {}) {
  if (!input || typeof input !== 'object' || Array.isArray(input))
    throw Error('Ứng dụng phải là một đối tượng.');
  const { id, ...values } = input;
  if (typeof id !== 'string' || !idPattern.test(id))
    throw Error(
      'Mã ứng dụng dùng chữ thường, chữ số và dấu gạch ngang (tối đa 64 ký tự).',
    );
  if (
    Object.keys(values).length !== Object.keys(emptyApp).length ||
    Object.keys(emptyApp).some((key) => !Object.hasOwn(values, key))
  )
    throw Error('Các trường dữ liệu không khớp cấu trúc danh mục.');
  for (const [key, limit] of Object.entries(fields)) {
    const value = values[key];
    if (
      typeof value !== 'string' ||
      value.length > limit ||
      (key !== 'version' && !value.trim())
    )
      throw Error('Tên, mô tả hoặc phiên bản không hợp lệ.');
    values[key] = value.trim();
  }
  if (!icons.includes(values.icon) || !colors.includes(values.color))
    throw Error('Icon hoặc màu nhận diện không hợp lệ.');
  if (
    values.banner !== '' &&
    !banners.includes(values.banner) &&
    !safeUrl(values.banner)
  )
    throw Error('Banner phải là ảnh có sẵn hoặc URL HTTPS hợp lệ.');
  for (const key of links) {
    if (values[key] !== '' && !safeUrl(values[key]))
      throw Error('Vui lòng dùng URL HTTPS hợp lệ cho các liên kết.');
  }
  if (
    !Number.isSafeInteger(values.order) ||
    values.order < 0 ||
    values.order > 999999
  )
    throw Error('Thứ tự phải là số nguyên từ 0 đến 999999.');
  if (flags.some((key) => typeof values[key] !== 'boolean'))
    throw Error('Trạng thái ứng dụng không hợp lệ.');
  if (
    !allowDemoLinks &&
    values.published &&
    ((values.showAccess && !values.accessUrl) ||
      (values.showDownload && !values.downloadUrl))
  ) {
    throw Error('Hãy nhập URL cho các nút đang bật trước khi công bố.');
  }
  return { id, ...values };
}

export function parseBackup(value) {
  const backup = JSON.parse(value);
  if (
    !backup ||
    backup.schemaVersion !== 1 ||
    !Array.isArray(backup.apps) ||
    backup.apps.length === 0 ||
    backup.apps.length > maxBackupRows
  )
    throw Error('Tệp phải có từ 1 đến 400 ứng dụng và schemaVersion bằng 1.');
  const apps = backup.apps.map((app) => ({
    ...validateApp(app, { allowDemoLinks: true }),
    published: false,
  }));
  if (new Set(apps.map((app) => app.id)).size !== apps.length)
    throw Error('Bản sao lưu có mã ứng dụng trùng lặp.');
  return apps;
}

export function sameApp(first, second) {
  return (
    first?.id === second?.id &&
    Object.keys(emptyApp).every((key) => first?.[key] === second?.[key])
  );
}

export function sorted(apps) {
  return [...apps].sort(
    (a, b) =>
      a.order - b.order ||
      a.short.localeCompare(b.short, 'vi') ||
      a.id.localeCompare(b.id),
  );
}
export function fold(value) {
  return value
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/đ/g, 'd')
    .trim();
}
export function searchApps(apps, query) {
  const terms = fold(query).split(/\s+/);
  return sorted(apps).filter((app) =>
    terms.every((term) =>
      fold(`${app.short} ${app.name} ${app.description}`).includes(term),
    ),
  );
}
