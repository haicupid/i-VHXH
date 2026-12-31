import { appCard, icon, link, node, route } from './ui.js?v=20270101-atlas2';
import { cultureHome, applyCultureStyle } from './culture-render.js?v=20270101-atlas2';
import {cultureForScheme} from './culture-model.js?v=20261231-atlas';
import { safeUrl, searchApps } from './model.js';
import { BUILTINS, contentUrl, imageUrl, isBuiltin, validateSite } from './cms-model.js?v=20261231-atlas';
export const currentPageId = () => document.body.dataset.page==='custom'?new URLSearchParams(location.search).get('id')||'':document.body.dataset.page;
const imgPath = value => {const v=imageUrl(value);return v?(v.startsWith('assets/')?route(v):v):''};
const contentPath = value => {const v=contentUrl(value);return v?(v.startsWith('https:')?v:route(v)):''};
export const pagePath = id => isBuiltin(id)?route(BUILTINS[id]):route('trang/?id='+encodeURIComponent(id));
function safeLink(label,target,classes,symbol){const a=link(label,target,classes,symbol);if(target.startsWith('https:')&&new URL(target).origin!==location.origin){a.rel='noopener noreferrer';a.target='_blank'}return a;}
function picture(value,alt=''){const url=imgPath(value);if(!url)return null;const image=node('img');image.src=url;image.alt=alt;image.loading='lazy';image.referrerPolicy='no-referrer';image.addEventListener('error',()=>image.remove(),{once:true});return image;}
export function applyDesign(site,scope=document.documentElement){const d=site.design;Object.assign(scope.dataset,{sitePalette:d.palette,siteFont:d.font,siteColumns:d.columns,siteCard:d.cardSize,siteRadius:d.radius,siteWidth:d.width});if(d.culture3?.enabled&&d.culture3.layout==='atlas'){scope.dataset.sitePortal='atlas';if(scope!==document.documentElement)scope.dataset.theme=d.culture3.scheme;}else{delete scope.dataset.sitePortal;if(scope!==document.documentElement)delete scope.dataset.theme;}}
export function applyShell(site,{header=document.querySelector('.site-header'),footer=document.querySelector('.site-footer'),current=currentPageId(),preview=false}={}){
 const brand=header?.querySelector('.brand'); if(brand){const label=brand.querySelector('span:last-child');if(label)label.textContent=site.brand.name;else brand.append(node('span','',site.brand.name));const old=brand.querySelector('.cms-brand-image');old?.remove();const mark=brand.querySelector('.brand-mark');if(mark)mark.hidden=Boolean(site.brand.logo);const image=picture(site.brand.logo,'');if(image){image.className='cms-brand-image';brand.prepend(image);image.addEventListener('error',()=>{if(mark)mark.hidden=false});}}
 const caption=header?.querySelector('.brand-caption');if(caption){caption.textContent=site.brand.caption;caption.hidden=!site.brand.caption;}
 const nav=header?.querySelector('.main-nav'); if(nav){const all=site.menus.filter(m=>m.visible&&(!site.pages.some(p=>p.id===m.target)||site.pages.some(p=>p.id===m.target&&p.visible)));const nlink=m=>{const target=site.pages.some(p=>p.id===m.target)?pagePath(m.target):contentPath(m.target);const a=safeLink(m.label,target,'nav-link',({home:'home',apps:'grid',guide:'book',about:'info'})[m.target]||'arrow');if(current===m.target)a.setAttribute('aria-current','page');return a};nav.replaceChildren();for(const m of all.filter(m=>!m.parent)){const children=all.filter(child=>child.parent===m.id);if(!children.length){nav.append(nlink(m));continue}const group=node('div','cms-nav-group');const dropdown=node('div','cms-nav-children');for(const child of children)dropdown.append(nlink(child));group.append(nlink(m),dropdown);nav.append(group)}const admin=link('Quản trị',route('quan-tri/'),'nav-link','user');if(current==='admin')admin.setAttribute('aria-current','page');nav.append(admin);}
 if(footer){const place=footer.querySelector('.footer-item:not(.developer) span');if(place)place.textContent=site.footer.place;const copyright=footer.querySelector('.copyright');if(copyright)copyright.textContent=site.footer.copyright;const developer=footer.querySelector('.developer span');if(developer)developer.textContent=site.footer.developer;const theme=footer.querySelector('.theme-settings');if(theme)theme.hidden=!site.footer.showTheme;footer.querySelector('.cms-footer-links')?.remove();const links=node('div','cms-footer-links');for(const l of site.footer.links){const url=contentPath(l.url);if(url)links.append(safeLink(l.label,url));}if(links.childElementCount)footer.append(links);}
 if(!preview){applyDesign(site);try{if(!localStorage.getItem('ivhxh.theme'))document.documentElement.dataset.theme=site.design.defaultTheme;}catch{}const theme=document.querySelector('#theme');if(theme)theme.value=document.documentElement.dataset.theme;const favicon=document.querySelector('link[rel=icon]');const url=imgPath(site.brand.favicon);if(favicon&&url)favicon.href=url;const description=document.querySelector('meta[name=description]');if(description)description.content=site.brand.description;}
}
function hero(b){const section=node('section','hero');const image=picture(b.image);if(image){const art=node('div','hero-art');image.loading='eager';art.append(image);section.append(art)}const copy=node('div','wrap hero-copy');const h=node('h1');h.append(node('b','',b.title),node('span','',b.label));copy.append(h);if(b.text)copy.append(node('p','',b.text));section.append(copy);return section;}
function catalog(b,apps,page,preview,atlas=false){const section=node('section',page==='home'?'wrap home-catalog cms-block':'cms-block');if(b.title)section.append(node('h2','',b.title));if(b.text)section.append(node('p','',b.text));const status=node('p','status');status.setAttribute('role','status');const grid=node('div','app-grid');grid.dataset.cmsCatalog='true';let input;if(page!=='home'||atlas){const search=node('div','search-box');input=node('input');input.type='search';input.placeholder='Tìm theo tên hoặc nội dung…';input.setAttribute('aria-label','Tìm kiếm ứng dụng');search.append(icon('search',20),input);section.append(search);input.addEventListener('input',()=>refreshCatalog(grid,grid._apps||[],grid._failed||false))}section.append(status,grid);grid._status=status;grid._input=input;grid._preview=preview;refreshCatalog(grid,apps,false);return section;}
function refreshCatalog(grid,apps,failed){grid._apps=apps;grid._failed=failed;const rows=searchApps(apps,grid._input?.value||'');grid.replaceChildren(...rows.map(a=>appCard(a,{showMissing:grid._preview})));grid._status.textContent=failed?'Không thể kết nối danh mục. Vui lòng thử lại.':rows.length?(grid._input?`${rows.length} ứng dụng`:''):grid._input?.value?'Không tìm thấy ứng dụng phù hợp.':'Chưa có ứng dụng công bố.';}
function refreshGuides(section,apps){const items=apps.filter(a=>safeUrl(a.guideUrl));section.replaceChildren();const title=section.dataset.title;if(title)section.append(node('h2','',title));if(!items.length)section.hidden=true;else{section.hidden=false;const ul=node('ul');for(const a of items){const li=node('li');li.append(safeLink(a.name,safeUrl(a.guideUrl)));ul.append(li)}section.append(ul)}}
export function updateCatalogs(target,apps,failed=false){for(const grid of target.querySelectorAll('[data-cms-catalog]'))refreshCatalog(grid,apps,failed);for(const section of target.querySelectorAll('[data-cms-guides]'))refreshGuides(section,apps);}
export function renderPage(site,id,target,apps=[],{preview=false,articleStore=null}={}){
 target.querySelector('.culture3')?._stopVillageArticles?.();
 target._cultureThemeCleanup?.();target._cultureThemeCleanup=null;
 const page=site.pages.find(p=>p.id===id&&(preview||p.visible));target.replaceChildren();target.className=id==='home'?'home-main':'wrap page-content';if(!page){target.append(node('h1','cms-hidden-page','Trang chưa được công bố'),safeLink('Về trang chủ',route(''),'button'));return}
 const culture=id==='home'&&site.design.culture3?.enabled?site.design.culture3:null;const renderTarget=culture?node('div','c3-legacy'):target;
 if(id!=='home')renderTarget.append(node('h1','',page.title));
 for(const b of page.blocks.filter(b=>b.visible||preview)){
  if(!b.visible)continue;let section;if(b.type==='hero'){section=hero(b);}else if(b.type==='catalog'){section=catalog(b,apps,id,preview,culture?.layout==='atlas');}else if(b.type==='guides'){section=node('section','panel cms-block');section.dataset.cmsGuides='true';section.dataset.title=b.title;refreshGuides(section,apps);}else{section=node('section',`${id==='home'?'wrap ':''}cms-block ${b.type==='notice'?'cms-notice':'panel'}`);if(b.title)section.append(node('h2','',b.title));if(b.text)section.append(node('p','',b.text));if(b.type==='image'){const image=picture(b.image,b.label||b.title);if(image)section.append(image);if(b.label)section.append(node('small','',b.label))}if(b.type==='link'){const url=contentPath(b.url);if(url)section.append(safeLink(b.label||'Mở liên kết',url,'button','external'));}}
  renderTarget.append(section);
 }
 if(culture){
  const hub=cultureHome(culture,renderTarget,{preview,articleStore});target.append(hub);
  if(!preview){
   const selector=document.querySelector('#theme'),system=window.matchMedia('(prefers-color-scheme: light)');
   // A new published appearance takes priority over a stale v2/local theme.
   // Keep a visitor's deliberate choice for the current published palette only.
   const fingerprint=JSON.stringify([culture.layout,culture.scheme,culture.surface,culture.colors]);
   const key='ivhxh.culture3.theme';let preference=culture.scheme;
   try{const saved=JSON.parse(localStorage.getItem(key)||'null');if(saved?.fingerprint===fingerprint&&['dark','light','system'].includes(saved.scheme))preference=saved.scheme}catch{}
   document.documentElement.dataset.theme=preference;if(selector)selector.value=preference;
   const shell=document.documentElement;const sync=()=>{const raw=shell.dataset.theme;const scheme=raw==='system'?(system.matches?'light':'dark'):raw==='light'?'light':'dark',skin=cultureForScheme(culture,scheme);applyCultureStyle(hub,skin);if(culture.layout==='noir'||culture.layout==='atlas'){shell.dataset.cultureShell=culture.layout;shell.style.setProperty('--c3-shell-bg',skin.colors.bg);shell.style.setProperty('--c3-shell-surface',skin.colors.card2);shell.style.setProperty('--c3-shell-ink',culture.layout==='atlas'?(scheme==='light'?'#233d34':'#f1f2e7'):(scheme==='light'?'#19364a':'#eff4f7'));shell.style.setProperty('--c3-shell-button',skin.colors.button);shell.style.setProperty('--c3-shell-button-text',skin.colors.buttonText)}};
   const choose=()=>{try{localStorage.setItem(key,JSON.stringify({fingerprint,scheme:selector.value}))}catch{}sync()};
   selector?.addEventListener('change',choose);system.addEventListener('change',sync);target._cultureThemeCleanup=()=>{selector?.removeEventListener('change',choose);system.removeEventListener('change',sync);delete shell.dataset.cultureShell;for(const property of ['bg','surface','ink','button','button-text'])shell.style.removeProperty('--c3-shell-'+property)};sync();
  }
 }else if(id==='home'){const waves=node('div','light-waves');waves.setAttribute('aria-hidden','true');const pic=node('img');pic.src=route('assets/img/waves.svg');pic.alt='';waves.append(pic);target.append(waves)}
 if(!preview)document.title=`${page.title} | ${site.brand.name}`;
}
export function renderPreview(site,id,target,apps){const header=node('header','site-header');const brand=link(site.brand.name,route(''),'brand');const mark=node('span','brand-mark');mark.setAttribute('aria-hidden','true');mark.append(node('i'),node('i'),node('i'));brand.prepend(mark);header.append(brand,node('span','brand-caption'),node('nav','main-nav'));const main=node('main');const footer=node('footer','site-footer');for(const [cls,value] of [['footer-item',site.footer.place],['copyright',site.footer.copyright],['footer-item developer',site.footer.developer]]){const p=node('span',cls);p.append(node('span','',value));footer.append(p)}target.replaceChildren(header,main,footer);applyShell(site,{header,footer,current:id,preview:true});renderPage(site,id,main,apps,{preview:true});for(const a of target.querySelectorAll('a'))a.addEventListener('click',e=>e.preventDefault());}
export async function setupPublicCMS(store,{onHomeReady,onHomeEmpty,onHomeError}={}){
 if(!store?.watchSitePublished)return;
 let active=false,apps=[],failed=false,stopApps,emptyShown=false;
 const target=document.querySelector('#main'),page=currentPageId(),isCustom=document.body.dataset.page==='custom';
 const stop=store.watchSitePublished(record=>{
  if(!record?.config){
   if(isCustom)target.replaceChildren(node('h1','cms-hidden-page','Trang chưa được công bố'),safeLink('Về trang chủ',route(''),'button'));
   if(!active&&!emptyShown&&onHomeEmpty){emptyShown=true;onHomeEmpty();}
   return;
  }
  let site;try{site=validateSite(record.config)}catch{if(!active)onHomeError?.();return}
  if(!active){active=true;document.documentElement.dataset.cmsActive="true";document.dispatchEvent(new Event("ivhxh-cms-active"));}
  applyShell(site);renderPage(site,page,target,apps,{articleStore:store});onHomeReady?.();
  if(!stopApps){stopApps=store.watchPublic(next=>{apps=next;failed=false;updateCatalogs(target,apps)},()=>{failed=true;updateCatalogs(target,apps,failed)})}else updateCatalogs(target,apps,failed);
 },()=>{
  if(isCustom&&!active)target.replaceChildren(node('h1','cms-hidden-page','Chưa thể tải trang nội dung'),safeLink('Về trang chủ',route(''),'button'));
  if(!active)onHomeError?.();
 },{waitForServer:!!onHomeReady});
 window.addEventListener('pagehide',e=>{if(!e.persisted){stop();stopApps?.()}},{once:true});
}
