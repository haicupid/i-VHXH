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
} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';
import { sorted, sameApp } from './model.js';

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
  return {
    watchPublic: (update, error) =>
      watch(query(apps, where('published', '==', true)), update, error),
    watchAll: (update, error) => watch(apps, update, error),
    watchAuth: (callback) => onAuthStateChanged(auth, callback),
    watchAdmin: (uid, update, error) =>
      onSnapshot(
        doc(db, 'admins', uid),
        (snapshot) => update(snapshot.data()?.active === true),
        error,
      ),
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
