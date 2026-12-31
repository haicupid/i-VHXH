import {node,icon,route,link} from './ui.js?v=20270101-atlas2';
import {renderVillageArticles} from './village-articles-render.js?v=20261231-atlas';
import {cultureImage,VILLAGES,CULTURE_CARDS,CARD_COPY,VILLAGE_STORY_FIELDS} from './culture-model.js?v=20261231-atlas';
const picture=(value,kind)=>{const url=cultureImage(value,kind);if(!url)return null;const img=node('img','c3-image');img.src=url.startsWith('assets/')?route(url):url;img.alt='';img.referrerPolicy='no-referrer';img.loading=kind==='banner'?'eager':'lazy';img.addEventListener('error',()=>img.remove(),{once:true});return img};
const btn=(label,fn,cls='c3-btn')=>{const b=node('button',cls,label);b.type='button';b.addEventListener('click',fn);return b;};
const group=(tag,cls,...children)=>{const e=node(tag,cls);e.append(...children);return e};
const heading=(eyebrow,title,description,meta)=>group('header','c3-section-head',group('div','',node('span','c3-eyebrow',eyebrow),node('h2','',title),...(description?[node('p','',description)]:[])),...(meta?[node('span','c3-section-meta',meta)]:[]));
export function applyCultureStyle(el,c){
 el.dataset.scheme=c.scheme;el.dataset.surface=c.surface;el.dataset.cultureLayout=c.layout||'classic';el.dataset.cultureFont=c.font;el.dataset.cultureColumns=String(c.columns);
 for(const [k,v] of Object.entries(c.colors))el.style.setProperty('--c3-'+k,v);
 el.style.setProperty('--c3-noir-columns',String(c.columns));el.style.setProperty('--c3-radius',c.radius+'px');el.style.setProperty('--c3-opacity',c.opacity+'%');el.style.setProperty('--c3-blur',c.blur+'px');el.style.setProperty('--c3-shine',String(c.shine/100));el.style.setProperty('--c3-shade',String(c.hero.shade/100));
}
const staticDetails={
 day:['Ngày Văn hóa Việt Nam 24/11','Hành trình 24/11 hướng tới quảng bá văn hóa địa phương. Chương trình và các câu chuyện được cập nhật sau khi có nội dung xác nhận.'],
 festival:['Lồng tồng Phủ Thông','Tìm hiểu bản sắc lễ hội, chương trình, hoạt động trải nghiệm. Chương trình năm 2027 sẽ được cập nhật khi chính thức phê duyệt.'],
 heritage:['Di sản & bản sắc','Các tư liệu giới thiệu văn hóa, di tích, lễ hội, tiếng hát Then, đàn tính, ẩm thực. Nội dung sẽ được cập nhật từ nguồn đã xác minh.'],
 people:['Gương sáng văn hóa','Câu chuyện người tốt, việc tốt, nghệ nhân và mô hình tiêu biểu được xác minh và đồng ý công khai sẽ được cập nhật tại đây.'],
 journey:['Hộ chiếu văn hóa số','Dự kiến kết nối các điểm văn hóa qua QR, thuyết minh, câu hỏi tương tác. Chưa tổ chức hành trình chính thức.']
};
function applyCard(card,id,override={},imageValue=''){
 card.classList.add('c3-editable-card');card.dataset.cardId=id;
 const vars={titleSize:'title-size',bodySize:'body-size',radius:'radius',shade:'shade',shine:'shine',titleColor:'title-color',bodyColor:'body-color',eyebrowColor:'eyebrow-color',bg1:'bg1',bg2:'bg2',borderColor:'border-color',tint:'tint',hoverColor:'hover-color',weight:'weight'};
 for(const [key,name] of Object.entries(vars))if(override[key]!==undefined)card.style.setProperty('--card-'+name, String(override[key])+(['titleSize','bodySize','radius'].includes(key)?'px':['shade','shine'].includes(key)?'%':''));
 if(override.effect)card.dataset.cardEffect=override.effect;
 if(override.borderColor)card.dataset.cardBorder='custom';
 if(override.hover)card.dataset.cardHover=override.hover;
 if(override.font)card.dataset.cardFont=override.font;
 if(override.bg1||override.bg2)card.classList.add('c3-card-palette');
 const img=picture(imageValue,'village');if(img){card.classList.add('has-photo');if(override.position)img.style.objectPosition=override.position;card.prepend(img);img.addEventListener('error',()=>card.classList.remove('has-photo'),{once:true})}
 return card;
}
export function cultureHome(c,workContent,{preview=false,onEditCard=null,selectedVillage=null,articleStore=null}={}){
 const root=node('section','culture3');applyCultureStyle(root,c);const atlas=c.layout==='atlas',noir=c.layout==='noir'||atlas;
 const publicView=node('div','c3-public');const workView=node('div','c3-work');workView.hidden=true;workView.append(heading('Hệ sinh thái công cụ số',atlas?'Trung tâm ứng dụng số':'Không gian công vụ','Các ứng dụng và nội dung chuyên môn hiện có.'),workContent);
 const tabs=node('nav','c3-tabs');tabs.setAttribute('aria-label','Không gian i-VHXH');
 const cultureTab=btn('Khám phá văn hóa',()=>tab(false),'c3-tab'),workTab=btn('Ứng dụng công vụ',()=>tab(true),'c3-tab');
 const tab=(work)=>{publicView.hidden=work;workView.hidden=!work;cultureTab.setAttribute('aria-pressed',String(!work));workTab.setAttribute('aria-pressed',String(work))};tabs.append(cultureTab,workTab);if(atlas){cultureTab.prepend(icon('heritage',19));workTab.prepend(icon('grid',19));}tab(false);
 let stopVillageArticles;const stopStories=()=>{stopVillageArticles?.();stopVillageArticles=null};root._stopVillageArticles=stopStories;
 const dialog=node('dialog','c3-dialog');const title=node('h2'),copy=node('p'),rows=node('div','c3-detail-rows');dialog.append(btn('Đóng',()=>dialog.close(),'c3-dialog-close'),title,copy,rows,btn('Quay lại',()=>dialog.close()));dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});dialog.setAttribute('aria-label','Thông tin văn hóa');dialog.addEventListener('close',stopStories);
 function detail(t,p,items=[],village=null){
  stopStories();dialog.classList.toggle('c3-village-article',Boolean(village));dialog.querySelector('.c3-article-cover')?.remove();dialog.querySelector('.c3-article-kicker')?.remove();
  title.textContent=t;copy.textContent=p;rows.replaceChildren();
  if(village){title.before(node('span','c3-article-kicker','Chuyện làng · Phủ Thông'));const img=picture(village.image,'village');if(img){img.loading='eager';img.className='';const cover=group('figure','c3-article-cover',img);copy.before(cover);}}
  for(const [label,desc] of items){const row=node('section','c3-detail-row');row.append(node(village?'h3':'strong','',label),node('p','',desc));rows.append(row)}
  if(!dialog.open)dialog.showModal();
 }
 const overrides=c.cardOverrides||{};
 function open(id,articleId=''){const v=overrides[id]||{};if(!Object.hasOwn(staticDetails,id))return;detail(v.title||staticDetails[id][0],v.detail||staticDetails[id][1]);if(articleStore&&!preview){stopVillageArticles=renderVillageArticles(rows,articleStore,id,{topic:true,initialArticle:articleId,onLink:post=>{const url=new URL(location.href);url.search='';url.hash='chuyen-muc='+encodeURIComponent(id)+'&bai='+encodeURIComponent(post);return url.href}});}}
 function copyFor(id){return {...CARD_COPY[id],...overrides[id]}}
 function feature(id,date=false){
  const v=copyFor(id),header=node('div','c3-tile-label');header.append(node('span','c3-eyebrow',v.eyebrow));if(!date){const mark=node('span','c3-tile-icon');mark.append(icon(({festival:'heritage',heritage:'book',people:'user',journey:'globe'})[id]||'grid',21));header.append(mark)}const action=btn(v.button||CARD_COPY[id].button,()=>open(id),'c3-btn small');action.append(icon('arrow',16));const body=group('div','c3-card-content',header,node('h3','',v.title||CARD_COPY[id].title),node('p','',v.body),action);
  const card=date?group('article','c3-tile c3-event',group('div','c3-date',node('strong','','24'),node('small','','THÁNG 11')),body):group('article','c3-tile',body);
  return applyCard(card,id,overrides[id],v.image||'');
 }
 const hero=node('section','c3-hero');const hp=picture(c.hero.image,'banner');if(hp){hp.style.objectPosition=c.hero.position;hero.append(hp)}const heroBody=node('div','c3-hero-body');const h=node('h1');h.append(atlas?node('span','c3-hero-brand',c.hero.title):document.createTextNode(c.hero.title),node('br'),node('span',atlas?'c3-hero-tagline':'',atlas?c.hero.subtitle.replace(/\s+[-–—]\s+/g,'\n'):c.hero.subtitle));heroBody.append(node('span','c3-eyebrow','Không gian văn hóa số · Phủ Thông'),h,node('p','',c.hero.description));const ctas=node('div','c3-buttons');if(c.sections.find(x=>x.id==='villages').visible)ctas.append(btn('Khám phá 11 thôn',()=>root.querySelector('.c3-villages')?.scrollIntoView({block:'start',behavior:'smooth'})));if(atlas)ctas.append(btn('Ứng dụng công vụ',()=>{tab(true);root.scrollIntoView({block:'start',behavior:'smooth'})},'c3-btn c3-hero-work'));ctas.append(btn('Hành trình văn hóa số',()=>open('journey'),'c3-btn secondary'));heroBody.append(ctas);hero.append(heroBody);if(noir&&c.sections.find(x=>x.id==='villages').visible)hero.append(group('div','c3-noir-stamp',node('strong','','11'),node('small','','thôn · một cộng đồng')));
 const events=node('section','c3-section c3-events');events.append(heading('Sự kiện trọng tâm','Sắc màu văn hóa 2027'));events.append(group('div','c3-features',feature('day',true),feature('festival')));
 const villageSection=node('section','c3-section c3-villages');
 const villageHeading=heading('Khám phá địa phương','Mỗi thôn, một bản sắc','Chọn một thôn để lắng nghe câu chuyện về vùng đất và con người.',noir?null:'11 thôn');villageSection.append(villageHeading);
 const vg=node('div','c3-village-grid'),villagePanel=node('div','c3-noir-profile-panel');if(atlas)villagePanel.setAttribute('aria-live','polite');
 const normalize=v=>String(v).normalize('NFD').replace(/\p{Diacritic}/gu,'').replace(/đ/gi,'d').toLowerCase();
 let selected=VILLAGES.some(([id])=>id===selectedVillage)?selectedVillage:VILLAGES[0][0];
 const cards=new Map();let term='';
 function villageLead(v){return v.intro||(v.caption&&v.caption!=='Khám phá văn hóa'?v.caption:'Những câu chuyện về vùng đất và con người đang được cập nhật từ tư liệu địa phương.')}
 function openVillage(id,articleId=''){const name=VILLAGES.find(([key])=>key===id)?.[1];if(!name)return;const v=c.villages[id];const sections=VILLAGE_STORY_FIELDS.filter(([key])=>key!=='intro'&&v[key]).map(([key,label])=>[label,v[key]]);detail(name,villageLead(v),sections,v);
  if(articleStore&&!preview){stopVillageArticles=renderVillageArticles(rows,articleStore,id,{initialArticle:articleId,onLink:post=>{const url=new URL(location.href);url.search='';url.hash='thon='+encodeURIComponent(id)+'&bai='+encodeURIComponent(post);return url.href}});}
 }
 function selectVillage(id){
  selected=id;const name=VILLAGES.find(([key])=>key===id)[1],v=c.villages[id],o=overrides[id]||{},display=o.title||name;
  for(const [key,card] of cards)card.setAttribute('aria-pressed',String(key===id));
  const profile=node('article','c3-noir-profile'),pic=picture(v.image,'village');if(pic){profile.classList.add('has-photo');if(o.position)pic.style.objectPosition=o.position;profile.append(pic);pic.addEventListener('error',()=>profile.classList.remove('has-photo'),{once:true})}
  const caption=villageLead(v);
  const hasStory=VILLAGE_STORY_FIELDS.some(([key])=>v[key]);
  const actions=group('div','c3-buttons',btn('Khám phá câu chuyện',()=>openVillage(id)));
  profile.append(group('div','c3-noir-profile-copy',node('span','c3-eyebrow',display===name?'Chuyện làng · Phủ Thông':'Chuyện làng · '+name),node('h2','',display),node('p','c3-story-lead',caption),node('span','c3-story-note',hasStory?'Khám phá bản sắc qua câu chuyện địa phương':'Tư liệu đang được bổ sung'),actions));villagePanel.replaceChildren(profile)
 }
 for(const [id,name] of VILLAGES){
  const v=c.villages[id],o=overrides[id]||{};
  const card=btn('',()=>{if(noir){selectVillage(id);if(atlas&&!preview&&root.clientWidth<=930)villagePanel.scrollIntoView({block:'nearest',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}else openVillage(id)},'c3-village');applyCard(card,id,o,v.image);const mark=node('span','c3-village-icon');if(atlas){mark.append(node('span','c3-village-number',String(VILLAGES.findIndex(([key])=>key===id)+1).padStart(2,'0')));mark.setAttribute('aria-hidden','true')}else mark.append(icon('home',24));const arrow=node('span','c3-village-arrow');arrow.append(icon('arrow',18));
  const caption=noir?(v.caption==='Khám phá văn hóa'?'':v.caption):(v.caption||'Khám phá văn hóa');
  card.append(mark,group('span','c3-village-copy',node('strong','',o.title||name),...(caption?[node('small','',caption)]:[])),arrow);cards.set(id,card);vg.append(card)
 }
 if(noir){
  const search=group('label','c3-noir-search',icon('search',19));const input=node('input');input.type='search';input.placeholder='Tìm tên thôn';input.setAttribute('aria-label','Tìm tên thôn');search.append(input);villageHeading.append(search);
  const empty=node('p','status c3-noir-empty','Không tìm thấy thôn phù hợp.');empty.hidden=true;
  input.addEventListener('input',()=>{term=normalize(input.value);const matches=[];for(const [id,name] of VILLAGES){const card=cards.get(id),show=normalize(name+' '+(overrides[id]?.title||'')).includes(term);card.hidden=!show;if(show)matches.push(id)}empty.hidden=matches.length>0;villagePanel.hidden=!matches.length;if(matches.length&&!matches.includes(selected))selectVillage(matches[0])});
  const list=group('div','c3-noir-index',...(atlas?[group('div','c3-atlas-index-head',node('strong','','Danh mục 11 thôn'),node('span','','Chọn để khám phá'))]:[]),vg,empty);villageSection.append(group('div','c3-noir-directory',list,villagePanel));selectVillage(selected);
 }else villageSection.append(vg);
 const stories=node('section','c3-section');stories.append(heading('Văn hóa trong đời sống','Câu chuyện Phủ Thông'));const tiles=node('div','c3-stories');for(const id of ['heritage','people','journey'])tiles.append(feature(id));stories.append(tiles);
 const modules={hero,events,villages:villageSection,stories};for(const s of c.sections)if(s.visible)publicView.append(modules[s.id]);
 if(atlas){const sectionNav=node('div','c3-atlas-topline');sectionNav.append(tabs,node('span','c3-atlas-place','PHỦ THÔNG · THÁI NGUYÊN'));root.append(sectionNav,publicView,workView,dialog)}else root.append(tabs,publicView,workView,dialog);
 if(!preview&&articleStore){
  const followLink=()=>{const params=new URLSearchParams(location.hash.slice(1)),id=params.get('thon');if(!root.isConnected)return;const topic=params.get('chuyen-muc');const scope=CULTURE_CARDS.find(([key])=>key===topic);if(scope&&c.sections.some(s=>s.id===scope[2]&&s.visible)){tab(false);open(topic,params.get('bai')||'');return}if(!cards.has(id)||!c.sections.some(s=>s.id==='villages'&&s.visible))return;tab(false);if(noir)selectVillage(id);openVillage(id,params.get('bai')||'')};
  queueMicrotask(followLink);window.addEventListener('hashchange',followLink);root._stopVillageArticles=()=>{stopStories();window.removeEventListener('hashchange',followLink)};
 }
 if(preview&&onEditCard)root.addEventListener('click',event=>{const target=event.target.closest('[data-card-id]');if(target){event.preventDefault();event.stopPropagation();onEditCard(target.dataset.cardId)}},true);
 return root;
}
