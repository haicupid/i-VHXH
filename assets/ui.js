import { banners, colors, icons, safeUrl } from './model.js';

const svgNS = 'http://www.w3.org/2000/svg';
const base = new URL('../', import.meta.url);
export const route = (path) => new URL(path, base).href;
const paths = {
  home: 'm3 10 9-7 9 7 M5 9v12h5v-7h4v7h5V9',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  book: 'M12 5c-3-2-6-2-10-2v16c4 0 7 0 10 2 3-2 6-2 10-2V3c-4 0-7 0-10 2v16',
  info: 'M12 7h.01M12 11v5 M22 12a10 10 0 1 0-20 0 10 10 0 0 0 20 0Z',
  user: 'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z M3 21v-2c0-3 4-5 9-5s9 2 9 5v2z',
  theme: 'M20.9 13.35A9 9 0 1 1 10.65 3.1a7 7 0 0 0 10.25 10.25Z',
  document:
    'M12 22H5a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8l5 5v4 M13 2v6h5M6 8h4M6 12h4M6 16h2 M23 17a6 6 0 1 1-12 0 6 6 0 0 1 12 0Zm-6-3v3l2 1',
  mail: 'M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm0 2 9 7 9-7',
  building: 'm2 9 10-6 10 6H2z M4 21h16M6 17h12M7 10v7m5-7v7m5-7v7',
  heritage:
    'M3 10c3 0 5-2 9-7 4 5 6 7 9 7H3zm2 9h14m-16 3h18M8 11v8m4-8v8m4-8v8',
  download: 'M12 3v12m-4-4 4 4 4-4M5 15v5h14v-5',
  external: 'M14 3h7v7m0-7-11 11M20 13v7H4V4h7',
  globe:
    'M22 12a10 10 0 1 0-20 0 10 10 0 0 0 20 0ZM2 12h20M12 2a16 16 0 0 1 0 20 16 16 0 0 1 0-20Z',
  search: 'M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0Zm-2 4 6 6',
  menu: 'M3 6h18M3 12h18M3 18h18',
  arrow: 'M5 12h14m-6-6 6 6-6 6',
};

export function node(tag, className, content) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (content !== undefined) el.textContent = content;
  return el;
}
export function icon(name, size = 22) {
  const svg = document.createElementNS(svgNS, 'svg');
  for (const [key, value] of Object.entries({
    viewBox: '0 0 24 24',
    width: size,
    height: size,
    fill: 'none',
    stroke: 'currentColor',
    'stroke-width': 1.85,
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    'aria-hidden': 'true',
  }))
    svg.setAttribute(key, value);
  const path = document.createElementNS(svgNS, 'path');
  path.setAttribute('d', paths[name] ?? paths.grid);
  svg.append(path);
  return svg;
}
function brandMark() {
  const mark = node('span', 'brand-mark');
  mark.setAttribute('aria-hidden', 'true');
  mark.append(node('i'), node('i'), node('i'));
  return mark;
}
export function link(label, path, className, symbol) {
  const el = node('a', className);
  el.href = path;
  if (symbol) el.append(icon(symbol));
  el.append(node('span', '', label));
  return el;
}

export function setupShell() {
  const current = document.body.dataset.page;
  const header = document.querySelector('.site-header');
  const brand = link('i-VHXH', route(''), 'brand');
  brand.prepend(brandMark());
  const identity = node(
    'span',
    'brand-caption',
    'Hệ sinh thái công cụ số\nVăn hóa – Xã hội',
  );
  const nav = node('nav', 'main-nav');
  nav.id = 'main-nav';
  nav.setAttribute('aria-label', 'Điều hướng chính');
  for (const [key, name, path, symbol] of [
    ['home', 'Trang chủ', '', 'home'],
    ['apps', 'Ứng dụng', 'ung-dung/', 'grid'],
    ['guide', 'Hướng dẫn', 'huong-dan/', 'book'],
    ['about', 'Giới thiệu', 'gioi-thieu/', 'info'],
    ['admin', 'Quản trị', 'quan-tri/', 'user'],
  ]) {
    const item = link(name, route(path), 'nav-link', symbol);
    if (current === key) item.setAttribute('aria-current', 'page');
    nav.append(item);
  }
  const menu = node('button', 'icon-button menu-button');
  menu.type = 'button';
  menu.setAttribute('aria-label', 'Mở hoặc đóng điều hướng');
  menu.setAttribute('aria-controls', nav.id);
  menu.setAttribute('aria-expanded', 'false');
  menu.append(icon('menu'));
  menu.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    menu.setAttribute('aria-expanded', String(open));
  });
  header.append(brand, identity, nav, menu);

  const settings = node('div', 'theme-settings');
  const label = node('label', 'sr-only', 'Chế độ giao diện');
  label.htmlFor = 'theme';
  const select = node('select', 'theme-select');
  select.id = 'theme';
  for (const [value, title] of [
    ['dark', 'Tối'],
    ['light', 'Sáng'],
    ['system', 'Theo hệ thống'],
  ]) {
    const option = node('option', '', title);
    option.value = value;
    select.append(option);
  }
  select.value = document.documentElement.dataset.theme || 'dark';
  select.addEventListener('change', () => {
    document.documentElement.dataset.theme = select.value;
    try {
      localStorage.setItem('ivhxh.theme', select.value);
    } catch {
      /* Chế độ hiện tại vẫn hoạt động. */
    }
  });
  settings.append(icon('theme', 16), label, select);
  const footer = document.querySelector('.site-footer');
  const place = node('span', 'footer-item');
  place.append(
    icon('building', 21),
    node('span', '', 'Phủ Thông, Thái Nguyên'),
  );
  const developer = node('span', 'footer-item developer');
  developer.append(
    icon('user', 20),
    node('span', '', 'Phát triển: Mạc Quang Hải'),
  );
  footer.append(
    place,
    node('span', 'copyright', '© 2026 i-VHXH • Văn hóa – Xã hội'),
    developer,
    settings,
  );
}

export function appCard(app, { showMissing = false } = {}) {
  const article = node('article', 'app-card');
  article.dataset.color = colors.includes(app.color) ? app.color : 'cyan';
  if (app.id === 'i-tcvh') article.classList.add('tcvh-card');
  const imageUrl = banners.includes(app.banner)
    ? route(`assets/img/${app.banner}.webp`)
    : safeUrl(app.banner);
  if (imageUrl) {
    const image = node('img', 'card-art');
    image.alt = '';
    image.loading = 'lazy';
    image.decoding = 'async';
    image.referrerPolicy = 'no-referrer';
    image.src = imageUrl;
    image.addEventListener('error', () => image.remove(), { once: true });
    article.append(image);
  }
  const placeholder = node('div', 'card-art-placeholder');
  placeholder.setAttribute('aria-hidden', 'true');
  placeholder.append(icon(icons.includes(app.icon) ? app.icon : 'grid', 54));
  article.append(placeholder);
  const cardBody = node('div', 'card-body');
  if (app.showDownload)
    cardBody.append(node('span', 'app-type', 'Phần mềm Windows'));
  const heading = node('div', 'card-heading');
  const imageIcon = node('span', 'app-icon');
  imageIcon.append(icon(icons.includes(app.icon) ? app.icon : 'grid', 38));
  const titles = node('div', 'card-titles');
  titles.append(
    node('h2', 'app-short', app.short || 'Tên viết tắt'),
    node('p', 'app-name', app.name || 'Tên ứng dụng'),
  );
  heading.append(imageIcon, titles);
  cardBody.append(
    heading,
    node('p', 'app-description', app.description || 'Mô tả ứng dụng'),
  );
  if (app.version) cardBody.append(node('p', 'app-version', app.version));
  const actions = node('div', 'card-actions');
  const buttons = [
    [
      app.showDownload,
      app.downloadUrl,
      'Tải phần mềm Windows',
      'download',
      'action download',
    ],
    [
      app.showAccess,
      app.accessUrl,
      app.showDownload ? 'Truy cập Web App' : 'Truy cập ứng dụng',
      app.showDownload ? 'globe' : 'external',
      'action',
    ],
  ];
  for (const [enabled, value, label, symbol, className] of buttons) {
    if (!enabled) continue;
    const url = safeUrl(value);
    if (url) {
      const action = link(label, url, className, symbol);
      action.rel = 'noopener noreferrer';
      action.target = '_blank';
      actions.append(action);
    } else if (showMissing) {
      const action = node('button', className);
      action.type = 'button';
      action.disabled = true;
      action.title = 'Chưa cung cấp liên kết';
      action.setAttribute('aria-label', `${label} (chưa có liên kết)`);
      action.append(icon(symbol), node('span', '', label));
      actions.append(action);
    }
  }
  cardBody.append(actions);
  article.append(cardBody);
  return article;
}
