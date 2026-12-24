import {node,route} from './ui.js';
import {ARTICLE_CATEGORIES,articleDate,sortArticles} from './village-articles-model.js?v=20261224-topics';
import {cultureImage} from './culture-model.js?v=20261224-topics';
const group=(tag,cls,...children)=>{const n=node(tag,cls);n.append(...children);return n};
const button=(label,fn,cls='c3-btn secondary')=>{const b=node('button',cls,label);b.type='button';b.onclick=fn;return b};
const normalize=value=>String(value??'').normalize('NFD').replace(/\p{Diacritic}/gu,'').replace(/đ/gi,'d').toLowerCase();
function cover(value,alt){
 const url=cultureImage(value,'village');if(!url)return null;const img=node('img','va-article-image');img.alt=alt;img.loading='lazy';img.referrerPolicy='no-referrer';img.src=url.startsWith('assets/')?route(url):url;img.onerror=()=>img.remove();return img;
}
export function renderVillageArticles(container,store,village,{initialArticle='',onLink=null,topic=false}={}){
 const section=node('section','va-public'),heading=node('h3','va-heading','Tin bài & câu chuyện'),controls=node('div','va-filters'),list=node('div','va-list');
 const input=node('input');input.type='search';input.placeholder='Tìm bài viết';input.setAttribute('aria-label',topic?'Tìm bài viết chuyên mục':'Tìm bài viết thôn');
 const categories=node('select');categories.setAttribute('aria-label','Lọc danh mục bài viết');const all=node('option','','Tất cả chủ đề');all.value='';categories.append(all);for(const k of ARTICLE_CATEGORIES){const opt=node('option','',k);opt.value=k;categories.append(opt)}
 controls.append(input,categories);section.append(heading,controls,list);container.append(section);
 let articles=[],selected=initialArticle,loaded=false,closed=false,visibleCount=12;
 function open(id){selected=id;draw();if(id){list.querySelector('h4')?.focus();section.scrollIntoView({block:'nearest'})}}
 function draw(){
   list.replaceChildren();
   if(!loaded){controls.hidden=true;list.append(node('p','status','Đang tải bài viết…'));return;}
   if(selected){
     const article=articles.find(x=>x.id===selected);if(!article){selected='';}
     else {
       controls.hidden=true;const a=article.content;
       const title=node('h4','va-reader-title',a.title);title.tabIndex=-1;
       const back=button('← Danh sách bài viết',()=>open(''));
       const toolbar=group('div','va-reader-actions',back);
       if(onLink)toolbar.append(button('Sao chép liên kết',async()=>{try{await navigator.clipboard.writeText(onLink(article.id));toolbar.querySelector('.va-copy-status').textContent='Đã sao chép.'}catch{toolbar.querySelector('.va-copy-status').textContent='Chưa sao chép được.'}}),node('span','va-copy-status'));
       const content=group('article','va-reader',toolbar,node('p','va-meta',a.category+' · '+articleDate(article.publishedAt)),title);
       if(a.summary)content.append(node('p','va-summary',a.summary));
       const img=cover(a.image,a.title);if(img){img.loading='eager';content.append(img)}
       content.append(node('div','va-article-body',a.body));if(a.credit)content.append(node('p','va-credit','Nguồn / tác giả: '+a.credit));list.append(content);return;
     }
   }
   controls.hidden=!articles.length;
   if(!articles.length){list.append(node('p','status',topic?'Chưa có bài viết được công bố tại chuyên mục này.':'Chưa có bài viết được công bố tại thôn này.'));return}
   const q=normalize(input.value),category=categories.value;
   const filtered=sortArticles(articles).filter(a=>(!category||a.content.category===category)&&normalize(a.content.title+' '+a.content.summary).includes(q));
   if(!filtered.length){list.append(node('p','status','Không tìm thấy bài viết phù hợp.'));return}
   for(const post of filtered.slice(0,visibleCount)){
     const a=post.content,b=button('',()=>open(post.id),'va-post-card'),img=cover(a.image,'');if(img)b.append(img);const copy=group('div','va-card-copy',node('span','va-meta',a.category+' · '+articleDate(post.publishedAt)),node('strong','',a.title));if(a.summary)copy.append(node('p','',a.summary));copy.append(node('span','va-read-link','Đọc bài →'));b.append(copy);list.append(b);
   }
   if(filtered.length>visibleCount)list.append(button('Xem thêm',()=>{visibleCount+=12;draw()}));
 }
 input.oninput=categories.onchange=()=>{visibleCount=12;draw()};
 const fail=()=>{if(closed)return;controls.hidden=true;list.replaceChildren(node('p','status','Chưa thể tải tin bài. Vui lòng thử mở lại.'));};
 draw();let stop;
 try{stop=store.watchVillageArticles(village,values=>{if(closed)return;loaded=true;articles=values.filter(row=>row.content?.title&&row.content?.body);draw()},fail)}catch{fail()}
 const timeout=setTimeout(()=>{if(!loaded)fail()},10000);
 return ()=>{closed=true;clearTimeout(timeout);stop?.()};
}
