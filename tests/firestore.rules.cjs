const {initializeTestEnvironment,assertSucceeds,assertFails}=require('@firebase/rules-unit-testing');
const {doc,getDoc,setDoc,deleteDoc,collection,getDocs,serverTimestamp,writeBatch}=require('firebase/firestore');
const fs=require('node:fs');
(async()=>{
 const env=await initializeTestEnvironment({projectId:'demo-ivhxh-cms',firestore:{rules:fs.readFileSync('deployment/firestore-candidate.rules','utf8')}});
 try{
 const google={firebase:{sign_in_provider:'google.com'},email_verified:true};
 const admin=env.authenticatedContext('test-admin',google).firestore(), editor=env.authenticatedContext('test-editor',google).firestore(), stranger=env.authenticatedContext('test-stranger',google).firestore(), badProvider=env.authenticatedContext('test-admin',{firebase:{sign_in_provider:'password'},email_verified:true}).firestore(), unauth=env.unauthenticatedContext().firestore();
 await env.withSecurityRulesDisabled(async ctx=>{
  const d=ctx.firestore();
  await setDoc(doc(d,'admins/test-admin'),{active:true,siteAdmin:true});
  await setDoc(doc(d,'admins/test-editor'),{active:true});
  await setDoc(doc(d,'applications/existing'),{published:true});
 });
 const config={schemaVersion:2,brand:{},design:{culture3:{enabled:true,scheme:'light',surface:'glass',villages:{'deo-giang':{image:'https://example.org/fixture.jpg'}}}},footer:{},pages:[],menus:[],media:[]};
 const draft={config,revision:1,updatedAt:serverTimestamp(),updatedBy:'test-admin'};
 const published={config,revision:1,updatedAt:serverTimestamp()};
 await assertSucceeds(getDoc(doc(unauth,'applications/existing')));
 await assertFails(setDoc(doc(stranger,'admins/test-stranger'),{active:true,siteAdmin:true}));
 await assertFails(setDoc(doc(unauth,'siteCms/draft'),draft));
 await assertFails(setDoc(doc(editor,'siteCms/draft'),{...draft,updatedBy:'test-editor'}));
 await assertFails(setDoc(doc(stranger,'siteCms/draft'),{...draft,updatedBy:'test-stranger'}));
 await assertFails(setDoc(doc(badProvider,'siteCms/draft'),draft));
 await assertSucceeds(setDoc(doc(admin,'siteCms/draft'),draft));
 await assertFails(getDoc(doc(unauth,'siteCms/draft')));
 await assertFails(getDoc(doc(editor,'siteCms/draft')));
 await assertSucceeds(getDoc(doc(admin,'siteCms/draft')));
 await assertFails(setDoc(doc(admin,'siteCms/draft'),draft));
 await assertFails(setDoc(doc(admin,'siteCms/published'),{...published,config:{...config,media:[{private:true}]}}));
 const batch=writeBatch(admin);
 batch.set(doc(admin,'siteCms/draft'),{...draft,revision:2});
 batch.set(doc(admin,'siteCms/published'),published);
 batch.set(doc(admin,'siteCmsHistory/0000000001'),draft);
 await assertSucceeds(batch.commit());
 await assertSucceeds(getDoc(doc(unauth,'siteCms/published')));
 await assertFails(getDocs(collection(unauth,'siteCms')));
 await assertFails(getDoc(doc(unauth,'siteCmsHistory/0000000001')));
 await assertFails(getDoc(doc(editor,'siteCmsHistory/0000000001')));
 await assertSucceeds(getDocs(collection(admin,'siteCmsHistory')));
 await assertFails(setDoc(doc(admin,'siteCmsHistory/0000000001'),draft));
 await assertFails(deleteDoc(doc(admin,'siteCmsHistory/0000000001')));
 await assertFails(deleteDoc(doc(admin,'siteCms/published')));
 console.log('Firestore isolation, verified Google admin, drafts, publish, immutable history, and existing app access: PASS');
 } finally {await env.cleanup();}
})().catch(e=>{console.error(e);process.exit(1)});
