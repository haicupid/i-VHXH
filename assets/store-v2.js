import { firebaseConfig } from '../config.js';
import { sorted, sameApp } from './model.js';
import { checkArticlePath, validateArticle } from './village-articles-model.js?v=20261224-articles';
import { validateSite, publicSite } from './cms-model.js?v=20261224-articles';

const localhost = ['localhost', '127.0.0.1', '[::1]'].includes(
  location.hostname,
);
const privatePreview =
  document.querySelector('meta[name="ivhxh-preview"]')?.content === 'demo';
export const mode = firebaseConfig
  ? 'firebase'
  : localhost || privatePreview
    ? 'demo'
    : 'inactive';
const demoKey = 'ivhxh.preview.catalog.v1';

async function demoStore() {
  const { demoApps } = await import('./demo.js');
  function readCatalog() {
    try {
      const value = JSON.parse(localStorage.getItem(demoKey));
      return Array.isArray(value) ? value : demoApps;
    } catch {
      return demoApps;
    }
  }
  let apps = readCatalog();
  const cmsKey='ivhxh.preview.cms.v2';
  function readCms(){try{return JSON.parse(localStorage.getItem(cmsKey))||{draft:null,published:null,history:[]}}catch{return {draft:null,published:null,history:[]}}}
  const cmsSubscriptions = new Set();
  const notifyCms = () => {const state=readCms(); for(const [key,cb] of cmsSubscriptions)cb(state[key]);};
  const writeCms = state => {localStorage.setItem(cmsKey,JSON.stringify(state));notifyCms()};
  const watchCms = (key,cb) => {const entry=[key,cb];cmsSubscriptions.add(entry);cb(readCms()[key]);return ()=>cmsSubscriptions.delete(entry)};
  window.addEventListener('storage',e=>{if(e.key===cmsKey||e.key===null)notifyCms()});

  const articleKey='ivhxh.preview.village-articles.v1',articleSubs=new Set();
  function readArticles(){try{return JSON.parse(localStorage.getItem(articleKey))||{}}catch{return {}}}
  const articleRows=(v,kind)=>Object.entries(readArticles()[v]?.[kind]||{}).map(([id,row])=>({...row,id}));
  const notifyArticles=()=>{for(const [v,kind,cb] of articleSubs)cb(articleRows(v,kind))};
  const watchArticles=(v,kind,cb)=>{checkArticlePath(v);const entry=[v,kind,cb];articleSubs.add(entry);cb(articleRows(v,kind));return ()=>articleSubs.delete(entry)};
  window.addEventListener('storage',e=>{if(e.key===articleKey||e.key===null)notifyArticles()});
  async function mutateArticle(v,id,article,expectedDraft,expectedPublic,action){
    checkArticlePath(v,id);const state=readArticles(),group=state[v]??={drafts:{},published:{}},drafts=group.drafts,published=group.published;
    const d=drafts[id],p=published[id];if((d?.revision||0)!==expectedDraft||(p?.revision||0)!==expectedPublic)throw Error('Bài viết đã thay đổi. Hãy tải lại.');
    const now=Date.now();
    if(action==='withdraw'){if(!p)throw Error('Bài chưa công bố.');delete published[id]}
    else {const content=validateArticle(article,{publish:action==='publish'});drafts[id]={content,revision:expectedDraft+1,updatedAt:now};if(action==='publish')published[id]={content,revision:expectedPublic+1,publishedAt:p?.publishedAt||now,updatedAt:now}}
    localStorage.setItem(articleKey,JSON.stringify(state));notifyArticles();
  }

  const subscriptions = new Set();
  function notify() {
    for (const callback of subscriptions) callback(sorted(apps));
  }
  window.addEventListener('storage', (event) => {
    if (event.key !== demoKey && event.key !== null) return;
    apps = readCatalog();
    notify();
  });
  function save(next) {
    localStorage.setItem(demoKey, JSON.stringify(next));
    apps = next;
    notify();
  }
  function watch(callback) {
    subscriptions.add(callback);
    callback(sorted(apps));
    return () => subscriptions.delete(callback);
  }
  return {
    watchVillageArticles:(v,cb)=>watchArticles(v,'published',cb),
    watchVillageDrafts:(v,cb)=>watchArticles(v,'drafts',cb),
    saveVillageArticle:(v,id,a,d,p)=>mutateArticle(v,id,a,d,p,'save'),
    publishVillageArticle:(v,id,a,d,p)=>mutateArticle(v,id,a,d,p,'publish'),
    withdrawVillageArticle:(v,id,d,p)=>mutateArticle(v,id,null,d,p,'withdraw'),
    watchPublic: (callback) =>
      watch((list) => callback(list.filter((app) => app.published))),
    watchAll: watch,
    watchSitePublished: cb => watchCms('published',cb),
    watchSiteDraft: cb => watchCms('draft',cb),
    saveSiteDraft: async (config,expected) => {const state=readCms(); if((state.draft?.revision||0)!==expected)throw Error('Bản nháp đã thay đổi. Tải lại.');state.draft={revision:expected+1,config:validateSite(config)};writeCms(state)},
    publishSite: async (config,expectedDraft,expectedPublic)=>{const state=readCms();if((state.draft?.revision||0)!==expectedDraft||(state.published?.revision||0)!==expectedPublic)throw Error('Cấu hình đã thay đổi. Tải lại.');const validated=validateSite(config),revision=expectedPublic+1;state.draft={revision:expectedDraft+1,config:validated};state.published={revision,config:publicSite(validated)};state.history=[{revision,config:validated},...state.history].slice(0,30);writeCms(state)},
    listSiteHistory: async ()=>readCms().history,

    save: async (app, create, expected) => {
      apps = readCatalog();
      const previous = apps.find((item) => item.id === app.id);
      if (!create && !sameApp(previous, expected))
        throw Error(
          'Ứng dụng đã thay đổi. Hãy mở lại từ danh sách để chỉnh sửa.',
        );
      if (create && previous) throw Error('Mã ứng dụng đã tồn tại.');
      save([...apps.filter((item) => item.id !== app.id), app]);
    },
    remove: async (id, expected) => {
      apps = readCatalog();
      if (
        !sameApp(
          apps.find((app) => app.id === id),
          expected,
        )
      )
        throw Error(
          'Ứng dụng đã thay đổi. Hãy kiểm tra danh sách trước khi xóa.',
        );
      save(apps.filter((app) => app.id !== id));
    },
    import: async (incoming) => {
      apps = readCatalog();
      if (incoming.some((row) => apps.some((app) => app.id === row.id)))
        throw Error('Mã ứng dụng đã tồn tại. Bản sao lưu chưa được nhập.');
      save([...apps, ...incoming]);
    },
  };
}

let storePromise;
export function getStore() {
  if (mode === 'inactive') return Promise.resolve(null);
  storePromise ??=
    mode === 'demo'
      ? demoStore()
      : import('./firebase-v2.js?v=20261224-articles').then((module) =>
          module.connect(firebaseConfig),
        );
  return storePromise;
}
