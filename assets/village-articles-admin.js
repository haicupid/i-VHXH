import { node, route } from './ui.js';
import { VILLAGES, CULTURE_CARDS, compressCultureImage } from './culture-model.js?v=20261224-topics';
import { ARTICLE_CATEGORIES, emptyArticle, validateArticle, articleDate, sortArticles } from './village-articles-model.js?v=20261224-topics';
const button=(label,fn,cls='button')=>{const b=node('button',cls,label);b.type='button';b.onclick=fn;return b};
const select=(pairs,value)=>{const s=node('select');for(const [key,label] of pairs){const o=node('option','',label);o.value=key;s.append(o)}s.value=value;return s};
const wrap=(label,control)=>{const n=node('label','',label);n.append(control);return n};
const group=(tag,cls,...children)=>{const n=node(tag,cls);n.append(...children);return n};
export function createVillageArticleAdmin(store){
 const root=node('section','va-admin'),status=node('p','status'),list=node('div','va-admin-list'),editor=node('div','va-admin-editor');
 let village=VILLAGES[0][0],drafts=[],published=[],stopDraft,stopPub,disposed=false,generation=0,readyDraft=false,readyPub=false,busy=false,dirty=false,selection=null;
 const villageSelect=node('select');for(const [label,choices] of [['11 thôn',VILLAGES],['Chuyên mục Phủ Thông',CULTURE_CARDS]]){const g=node('optgroup');g.label=label;for(const [key,name] of choices){const o=node('option','',name);o.value=key;g.append(o)}villageSelect.append(g)}villageSelect.value=village;const add=button('+ Thêm bài viết',()=>{if(canLeave())openNew()},'button primary');
 const reload=button('Tải lại',()=>{if(canLeave())bind(village)});
 const say=(message,error=false)=>{status.textContent=message;status.classList.toggle('error',error)};
 const canLeave=()=>!busy&&(!dirty||confirm('Bỏ thay đổi chưa lưu của bài viết này?'));
 const get=(rows,id)=>rows.find(a=>a.id===id);
 const rows=()=>sortArticles([...drafts,...published.filter(p=>!get(drafts,p.id))]);
 const clear=()=>{selection=null;dirty=false;editor.replaceChildren(node('p','status','Chọn bài ở danh sách hoặc thêm bài mới.'))};
 function drawList(){
   list.replaceChildren();if(!readyDraft||!readyPub){list.append(node('p','status','Đang tải danh sách…'));return;}
   if(!rows().length)list.append(node('p','status','Mục này chưa có bài viết.'));
   for(const row of rows()){
     const d=get(drafts,row.id),p=get(published,row.id),article=d?.content||p.content,changed=!!p&&!!d&&JSON.stringify(d.content)!==JSON.stringify(p.content);
     const state=!p?'Bản nháp':changed?'Có chỉnh sửa chưa công bố':'Đã công bố';
     const b=button('',()=>{if(selection?.id===row.id)return;if(canLeave())open(row.id)},'va-admin-list-item');
     b.setAttribute('aria-pressed',String(selection?.id===row.id));b.append(node('strong','',article.title),node('small','',state+' · '+article.category+(p?' · '+articleDate(p.publishedAt):'')));list.append(b);
   }
 }
 function bind(v){
   generation++;const g=generation;stopDraft?.();stopPub?.();village=v;villageSelect.value=v;readyDraft=readyPub=false;drafts=[];published=[];clear();drawList();say('Đang tải bài viết…');add.disabled=true;
   const error=()=>{if(disposed||g!==generation)return;readyDraft=readyPub=false;add.disabled=true;list.replaceChildren();editor.replaceChildren(node('p','status','Không thể đọc bài viết. Hãy kiểm tra quyền quản trị hoặc kết nối.'));say('Chưa kết nối được kho bài viết. Kiểm tra quyền Firebase.',true)};
   const loaded=()=>{drawList();if(readyDraft&&readyPub){add.disabled=false;if(!selection)say('Chọn hoặc tạo bài viết cho mục đã chọn.')}};
   stopDraft=store.watchVillageDrafts(v,values=>{if(disposed||g!==generation)return;drafts=values;readyDraft=true;loaded()},error);
   stopPub=store.watchVillageArticles(v,values=>{if(disposed||g!==generation)return;published=values;readyPub=true;loaded()},error);
 }
 function open(id){
   const d=get(drafts,id),p=get(published,id);if(!d&&!p)return;
   selection={id,data:{...(d?.content||p.content)},dRev:d?.revision||0,pRev:p?.revision||0};dirty=false;drawList();drawEditor();
 }
 function openNew(){
   if(!readyDraft||!readyPub)return;
   const id='bai-'+crypto.randomUUID().replaceAll('-','').slice(0,24);
   selection={id,data:emptyArticle(),dRev:0,pRev:0};dirty=false;drawList();drawEditor();
 }
 async function act(action){
   if(busy||!selection||!readyDraft||!readyPub)return;
   const s=selection,v=village,g=generation;
   let content;
   if(action!=='withdraw'){try{content=validateArticle(s.data,{publish:action==='publish'})}catch(e){say(e.message,true);return}}
   if(action==='publish'&&!confirm('Công bố riêng bài viết này? Các bài khác và cấu hình trang không thay đổi.'))return;
   if(action==='withdraw'&&!confirm('Gỡ bài khỏi trang công khai? Bản nháp vẫn được giữ.'))return;
   busy=true;const wasDirty=dirty;say('Đang xử lý bài viết…');for(const e of editor.querySelectorAll('button,input,textarea,select'))e.disabled=true;villageSelect.disabled=add.disabled=reload.disabled=true;
   try{
     if(action==='save')await store.saveVillageArticle(v,s.id,content,s.dRev,s.pRev);
     if(action==='publish')await store.publishVillageArticle(v,s.id,content,s.dRev,s.pRev);
     if(action==='withdraw')await store.withdrawVillageArticle(v,s.id,s.dRev,s.pRev);
     if(disposed||g!==generation)return;
     if(action!=='withdraw'){s.data=content;s.dRev++;if(action==='publish')s.pRev++;dirty=false;}else{s.pRev=0;dirty=wasDirty;}
     say(action==='save'?'Đã lưu bản nháp bài viết.':action==='publish'?'Đã công bố bài viết.':'Đã gỡ bài khỏi trang công khai.');
   }catch(e){if(!disposed&&g===generation)say(e.code==='permission-denied'?'Chưa đủ quyền đăng bài. Kiểm tra Firebase Rules.':e.message||'Không thể lưu bài viết.',true)}
   finally{if(!disposed&&g===generation){busy=false;villageSelect.disabled=reload.disabled=false;add.disabled=!(readyDraft&&readyPub);drawEditor();drawList()}}
 }
 function drawEditor(){
   if(!selection)return;
   const s=selection,a=s.data,form=node('div','va-post-form');
   const field=(key,label,max,multiline=false)=>{
     const e=node(multiline?'textarea':'input');if(multiline)e.rows=key==='body'?12:3;else e.type='text';e.value=a[key];e.maxLength=max;e.addEventListener('input',()=>{a[key]=e.value;dirty=true});return wrap(label,e);
   };
   const category=select(ARTICLE_CATEGORIES.map(k=>[k,k]),a.category);category.onchange=()=>{a.category=category.value;dirty=true};
   const photo=node('img','va-cover-preview');photo.alt='Ảnh đại diện xem trước';photo.hidden=!a.image;if(a.image)photo.src=a.image.startsWith('assets/')?route(a.image):a.image;
   const url=node('input');url.type='url';url.placeholder='https://…';url.value=a.image.startsWith('data:')?'':a.image;
   const imageStatus=node('small','status','Có thể tải ảnh lên từ máy hoặc nhập URL ảnh HTTPS; ảnh tải lên sẽ tự nén.');
   const file=node('input');file.type='file';file.accept='image/jpeg,image/png,image/webp';
   const chooseImage=(value)=>{a.image=value;photo.hidden=!value;if(value)photo.src=value.startsWith('assets/')?route(value):value;else photo.removeAttribute('src');url.value=value.startsWith('data:')?'':value;dirty=true};
   url.onchange=()=>{try{const test=validateArticle({...a,title:a.title.trim()||'Ảnh',image:url.value.trim()});chooseImage(test.image)}catch(e){say(e.message,true);url.value=a.image.startsWith('data:')?'':a.image}};
   file.onchange=async()=>{if(!file.files[0])return;file.disabled=true;try{const value=await compressCultureImage(file.files[0],'village');if(!disposed&&selection===s)chooseImage(value)}catch(e){say(e.message,true)}finally{file.value='';file.disabled=false}};
   const buttons=group('div','cms-actions',button('Lưu nháp bài viết',()=>act('save')),button(s.pRev?'Công bố bản cập nhật':'Công bố bài viết',()=>act('publish'),'button primary'));
   if(s.pRev)buttons.append(button('Gỡ công bố',()=>act('withdraw'),'button danger'));
   form.append(node('h3','',s.dRev?'Chỉnh sửa bài viết':'Bài viết mới'),field('title','Tiêu đề bài viết',150),wrap('Danh mục bài viết',category),field('summary','Tóm tắt bài viết',400,true),field('body','Nội dung bài viết',16000,true),field('credit','Nguồn / tác giả',300),photo,wrap('URL ảnh đại diện',url),wrap('Tải ảnh đại diện',file),imageStatus,button('Bỏ ảnh đại diện',()=>chooseImage('')),buttons);
   editor.replaceChildren(form);
 }
 villageSelect.onchange=()=>{const v=villageSelect.value;if(canLeave())bind(v);else villageSelect.value=village};
 root.append(node('h2','','Tin bài văn hóa'),node('p','status','Từng bài được lưu và công bố riêng. Nội dung đã công bố vẫn giữ nguyên khi chỉnh bản nháp. Không cần công bố lại toàn website.'),group('div','cms-actions',wrap('Chọn thôn hoặc chuyên mục',villageSelect),add,reload),status,group('div','va-admin-layout',list,editor));
 bind(village);
 return {root,isDirty:()=>dirty,dispose:()=>{disposed=true;generation++;stopDraft?.();stopPub?.();clear()}};
}
