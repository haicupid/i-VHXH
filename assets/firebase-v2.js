import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
import {
  getFirestore,
  collection,
  onSnapshot,
  query,
  where,
  doc,
  runTransaction,
  serverTimestamp,
  getDocs,
  orderBy,
  limit,
} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';
import { sorted, sameApp } from './model.js';
import { checkArticlePath, validateArticle } from './village-articles-model.js?v=20261224-articles';
import { validateSite, publicSite } from './cms-model.js?v=20261224-articles';

export function connect(config) {
  const firebase = initializeApp(config);
  const db = getFirestore(firebase);
  const auth = getAuth(firebase);
  const apps = collection(db, 'applications');
  function watch(source, update, error) {
    return onSnapshot(
      source,
      { includeMetadataChanges: true },
      (snapshot) => {
        update(
          sorted(
            snapshot.docs.map((record) => ({
              ...record.data(),
              id: record.id,
            })),
          ),
          snapshot.metadata.fromCache,
        );
      },
      error,
    );
  }
  const ref = (id) => doc(apps, id);
  const payload = ({ id, ...fields }) => fields;
  const cms = collection(db, 'siteCms');
  const draftRef = doc(cms, 'draft');
  const publicRef = doc(cms, 'published');
  const history = collection(db, 'siteCmsHistory');
  const watchRecord = (ref, update, error) => onSnapshot(ref, snapshot => update(snapshot.exists() ? snapshot.data() : null), error);
  const versionOf = snapshot => snapshot.exists() ? snapshot.data().revision : 0;
  const checkRevision = (snapshot, expected) => {if(versionOf(snapshot) !== expected) throw Error('Có thay đổi từ một phiên khác. Hãy tải lại bản nháp trước khi lưu.');};

  const articleCollection=(village,kind)=>{checkArticlePath(village);return collection(db,'villageContent',village,kind)};
  const articleRef=(village,kind,id)=>{checkArticlePath(village,id);return doc(articleCollection(village,kind),id)};
  const watchArticles=(village,kind,update,error)=>onSnapshot(articleCollection(village,kind),{includeMetadataChanges:true},snapshot=>{
     // Do not expose a stale cached public article after withdrawal.
     if(kind==='published'&&snapshot.metadata.fromCache)return;
     update(snapshot.docs.map(d=>({...d.data(),id:d.id})));
  },error);
  const articleMutation=(village,id,article,expectedDraft,expectedPublic,action)=>runTransaction(db,async tx=>{
      const d=articleRef(village,'drafts',id),p=articleRef(village,'published',id);
      const draft=await tx.get(d),pub=await tx.get(p);
      checkRevision(draft,expectedDraft);
      checkRevision(pub,expectedPublic);
      if(action==='withdraw'){
        if(!pub.exists())throw Error('Bài viết chưa được công bố.');
        tx.delete(p);return;
      }
      const content=validateArticle(article,{publish:action==='publish'});
      tx.set(d,{content,revision:expectedDraft+1,updatedAt:serverTimestamp(),updatedBy:auth.currentUser.uid});
      if(action==='publish')tx.set(p,{content,revision:expectedPublic+1,updatedAt:serverTimestamp(),publishedAt:pub.exists()?pub.data().publishedAt:serverTimestamp()});
  });
  return {
    watchVillageArticles:(village,update,error)=>watchArticles(village,'published',update,error),
    watchVillageDrafts:(village,update,error)=>watchArticles(village,'drafts',update,error),
    saveVillageArticle:(village,id,article,d,p)=>articleMutation(village,id,article,d,p,'save'),
    publishVillageArticle:(village,id,article,d,p)=>articleMutation(village,id,article,d,p,'publish'),
    withdrawVillageArticle:(village,id,d,p)=>articleMutation(village,id,null,d,p,'withdraw'),
    watchPublic: (update, error) =>
      watch(query(apps, where('published', '==', true)), update, error),
    watchAll: (update, error) => watch(apps, update, error),
    watchAuth: (callback) => onAuthStateChanged(auth, callback),
    watchAdmin: (uid, update, error) =>
      onSnapshot(
        doc(db, 'admins', uid),
        (snapshot) => update(snapshot.data()?.active === true, snapshot.data() || {}),
        error,
      ),
    watchSitePublished: (update, error, {waitForServer=false}={}) =>
      waitForServer
        ? onSnapshot(publicRef, {includeMetadataChanges:true}, snapshot => {
            // Cached absence or stale appearance is not an authoritative release.
            if (!snapshot.metadata.fromCache) update(snapshot.exists() ? snapshot.data() : null);
          }, error)
        : watchRecord(publicRef, update, error),
    watchSiteDraft: (update, error) => watchRecord(draftRef, update, error),
    saveSiteDraft: (config, expected) => runTransaction(db, async tx => {
      const draft = await tx.get(draftRef); checkRevision(draft, expected);
      tx.set(draftRef, {revision: expected+1, config: validateSite(config), updatedAt: serverTimestamp(), updatedBy: auth.currentUser.uid});
    }),
    publishSite: (config, expectedDraft, expectedPublic) => runTransaction(db, async tx => {
      const draft = await tx.get(draftRef), pub = await tx.get(publicRef);
      checkRevision(draft, expectedDraft); checkRevision(pub, expectedPublic);
      const checked = validateSite(config), visible = publicSite(checked), revision=expectedPublic+1;
      // The published document contains ONLY visible content. Full snapshots are private.
      tx.set(draftRef,{revision:expectedDraft+1,config:checked,updatedAt:serverTimestamp(),updatedBy:auth.currentUser.uid});
      tx.set(publicRef,{revision,config:visible,updatedAt:serverTimestamp()});
      tx.set(doc(history, String(revision).padStart(10,'0')), {revision,config:checked,updatedAt:serverTimestamp(),updatedBy:auth.currentUser.uid});
    }),
    listSiteHistory: async () => (await getDocs(query(history,orderBy('revision','desc'),limit(30)))).docs.map(s=>s.data()),
    login: () => signInWithPopup(auth, new GoogleAuthProvider()),
    logout: () => signOut(auth),
    save: (app, create, expected) =>
      runTransaction(db, async (transaction) => {
        const record = await transaction.get(ref(app.id));
        const previous = record.exists()
          ? { ...record.data(), id: record.id }
          : null;
        if (create && previous) throw Error('Mã ứng dụng đã tồn tại.');
        if (!create && !sameApp(previous, expected))
          throw Error(
            'Ứng dụng đã thay đổi. Hãy mở lại từ danh sách để chỉnh sửa.',
          );
        transaction.set(ref(app.id), payload(app));
      }),
    remove: (id, expected) =>
      runTransaction(db, async (transaction) => {
        const record = await transaction.get(ref(id));
        const previous = record.exists()
          ? { ...record.data(), id: record.id }
          : null;
        if (!sameApp(previous, expected))
          throw Error(
            'Ứng dụng đã thay đổi. Hãy kiểm tra danh sách trước khi xóa.',
          );
        transaction.delete(ref(id));
      }),
    import: (incoming) =>
      runTransaction(db, async (transaction) => {
        const records = await Promise.all(
          incoming.map((app) => transaction.get(ref(app.id))),
        );
        if (records.some((record) => record.exists()))
          throw Error('Mã ứng dụng đã tồn tại. Bản sao lưu chưa được nhập.');
        for (const app of incoming) transaction.set(ref(app.id), payload(app));
      }),
  };
}
