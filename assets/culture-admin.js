import {node,route} from './ui.js';
import {defaultCulture,validateCulture,compressCultureImage,cultureImage,LOOKS,COLOR_LABELS,darkColors,lightColors,VILLAGES,CULTURE_SECTIONS,CULTURE_CARDS,CARD_COPY,CARD_COLOR_FIELDS,CARD_STYLE_FIELDS,CARD_CHOICE_FIELDS} from './culture-model.js';
import {cultureHome} from './culture-render.js';
const button=(label,action,cls='button')=>{const b=node('button',cls,label);b.type='button';b.addEventListener('click',action);return b};
const group=(tag,cls,...items)=>{const x=node(tag,cls);x.append(...items);return x};
export function renderCultureAdmin(content,draft,{touch,mark,rerender}){
 draft.design.culture3??=defaultCulture();const c=draft.design.culture3=validateCulture(draft.design.culture3);
 const notice=node('p','status','Chỉ tài khoản có quyền siteAdmin mới chỉnh sửa. Lưu bản nháp không công bố; công bố dùng quy trình CMS hiện có. Ảnh tải từ máy sẽ tự nén để lưu chung, hoặc nhập URL HTTPS của ảnh.');
 content.append(node('h2','','Không gian văn hóa số 3.0'),notice);
 const preview=node('div','c3-admin-preview cms-card');const view=node('div','c3-live');const editor=node('div','c3-editor');const layout=group('div','c3-admin-split',editor,preview);content.append(layout);
 function refresh(){try{const checked=validateCulture(c);const dummy=node('div','cms-block');dummy.append(node('p','','Danh mục ứng dụng thực tế vẫn giữ nguyên ở khu vực công vụ.'));const top=view.scrollTop;view.replaceChildren(cultureHome(checked,dummy,{preview:true}));view.scrollTop=top;}catch(e){view.textContent=e.message}}
 const change=()=>{touch();refresh()};
 const field=(label,value,set,{type='text',choices,max,min,step}={})=>{const w=node('label','',label);let el;
 if(choices){el=node('select');for(const [v,l] of choices){const o=node('option','',l);o.value=v;el.append(o)}el.value=value}
 else if(type==='textarea'){el=node('textarea');el.value=value;el.rows=3}
 else{el=node('input');el.type=type;if(type==='checkbox')el.checked=value;else el.value=value}
 if(max!==undefined)type==='number'||type==='range'?el.max=max:el.maxLength=max;if(min!==undefined)el.min=min;if(step!==undefined)el.step=step;
 const onValue=()=>{set(type==='checkbox'?el.checked:['range','number'].includes(type)?Number(el.value):el.value);change()};el.addEventListener(type==='checkbox'||choices?'change':'input',onValue);if(type==='color')el.addEventListener('change',onValue);w.append(el);return w};
 function card(label){const d=node('details','cms-card c3-admin-card');d.append(node('summary','',label));return d}
 function grid(...nodes){return group('div','form-grid',...nodes)}
 function imageField(label,object,key,kind){const wrapper=node('div','c3-admin-image');const sample=node('img');sample.alt='Ảnh xem trước';sample.referrerPolicy='no-referrer';const show=()=>{const url=cultureImage(object[key],kind);sample.hidden=!url;if(url)sample.src=url.startsWith('assets/')?route(url):url;else sample.removeAttribute('src')};show();
 const url=node('input');url.type='text';url.placeholder='URL HTTPS hoặc ảnh có sẵn';url.value=(object[key]||'').startsWith('data:')?'':(object[key]||'');const urlLabel=group('label','',node('span','','Đường dẫn ảnh (không bắt buộc)'),url);
 const file=node('input');file.type='file';file.accept='image/jpeg,image/png,image/webp';const upload=group('label','',node('span','',label),file);
 const set=val=>{object[key]=val;url.value=val.startsWith('data:')?'':val;show();change()};
 file.addEventListener('change',async()=>{if(!file.files[0])return;try{const result=await compressCultureImage(file.files[0],kind);if(!content.contains(wrapper))return;set(result);mark('Ảnh đã nén và đưa vào bản nháp.')}catch(e){mark(e.message,true)}finally{file.value=''}});
 const actions=group('div','cms-actions',button('Áp dụng URL',()=>{const val=url.value.trim();if(val&&!cultureImage(val,kind)){mark('URL ảnh không hợp lệ.',true);return}set(val)}),button(kind==='banner'?'Ảnh banner mặc định':'Bỏ ảnh nền ô',()=>set(kind==='banner'?'assets/img/hero.webp':'')));
 wrapper.append(sample,upload,urlLabel,actions,node('small','status',kind==='banner'?'Ảnh banner được tự nén đến khoảng 56 KB.':'Ảnh phủ kín toàn khung, tự nén khoảng 20 KB. Nên dùng URL HTTPS cho nhiều ảnh.'));return wrapper;}
 editor.append(field('Bật trang chủ văn hóa 3.0',c.enabled,v=>c.enabled=v,{type:'checkbox'}));
 const styles=card('Phong cách UI · Sáng / Tối / Kính');styles.open=true;const looks=node('div','c3-look-grid');for(const [id,label] of LOOKS){const b=button(label,()=>{const [scheme,surface]=id.split('-');c.scheme=scheme;c.surface=surface;draft.design.defaultTheme=scheme;c.colors={...(scheme==='light'?lightColors:darkColors)};c.opacity=surface==='mirror'?65:surface==='glass'?55:64;c.blur=surface==='mirror'?24:18;c.shine=surface==='mirror'?75:40;touch();rerender()});b.dataset.look=id;b.setAttribute('aria-pressed',String(id===c.scheme+'-'+c.surface));looks.append(b)}
 styles.append(looks,grid(field('Bề mặt',c.surface,v=>c.surface=v,{choices:[['solid','Phẳng'],['glass','Liquid Glass'],['mirror','Mirror Glass']]}),field('Độ đục kính (%)',c.opacity,v=>c.opacity=v,{type:'number',min:35,max:95}),field('Độ mờ hậu cảnh (px)',c.blur,v=>c.blur=v,{type:'number',min:0,max:36}),field('Ánh phản chiếu (%)',c.shine,v=>c.shine=v,{type:'number',min:0,max:100}),field('Phông chữ',c.font,v=>c.font=v,{choices:[['inter','Inter'],['system','Hệ thống'],['serif','Serif']]}),field('Bo góc',c.radius,v=>c.radius=v,{type:'number',min:8,max:32}),field('Số cột thôn (máy tính)',c.columns,v=>c.columns=v,{type:'number',min:2,max:5})));
 const colors=card('Tùy chỉnh màu sắc');colors.append(node('p','status','Chọn mẫu giao diện trước, sau đó tùy chỉnh màu. Màu khối 1 và 2 áp dụng cho ô thôn không ảnh và các thẻ nội dung; ô có ảnh dùng màu phủ ảnh và màu tên riêng.'),grid(...Object.keys(COLOR_LABELS).map(k=>field(COLOR_LABELS[k],c.colors[k],v=>c.colors[k]=v,{type:'color'}))));editor.append(styles,colors);
 const hero=card('Banner và nội dung chữ');hero.append(grid(field('Tiêu đề chính',c.hero.title,v=>c.hero.title=v,{max:90}),field('Dòng tiêu đề bổ sung',c.hero.subtitle,v=>c.hero.subtitle=v,{max:90}),field('Mô tả',c.hero.description,v=>c.hero.description=v,{type:'textarea',max:280}),field('Vị trí ảnh',c.hero.position,v=>c.hero.position=v,{choices:[['center','Giữa'],['top','Trên'],['bottom','Dưới'],['left','Trái'],['right','Phải']]}),field('Độ tối phủ ảnh (%)',c.hero.shade,v=>c.hero.shade=v,{type:'number',min:50,max:100})),imageField('Tải ảnh banner từ máy',c.hero,'image','banner'));editor.append(hero);
 const modules=card('Bố cục trang chủ');for(let i=0;i<c.sections.length;i++){const s=c.sections[i],label=CULTURE_SECTIONS.find(([id])=>id===s.id)[1];const up=button('Lên',()=>{[c.sections[i],c.sections[i-1]]=[c.sections[i-1],c.sections[i]];touch();rerender()}),down=button('Xuống',()=>{[c.sections[i],c.sections[i+1]]=[c.sections[i+1],c.sections[i]];touch();rerender()});up.disabled=i===0;down.disabled=i===c.sections.length-1;const checkbox=field(label,s.visible,v=>s.visible=v,{type:'checkbox'});checkbox.querySelector('input').disabled=s.id==='hero';modules.append(group('div','c3-block-row',checkbox,up,down))}editor.append(modules);
 // Per-card fields are sparse: blank/inherit keeps the selected site preset.
 c.cardOverrides??={};
 const styleKeys=[...Object.keys(CARD_STYLE_FIELDS),...CARD_COLOR_FIELDS,...Object.keys(CARD_CHOICE_FIELDS)];
 const colorLabels={titleColor:'Màu tiêu đề ô',bodyColor:'Màu chữ mô tả ô',eyebrowColor:'Màu nhãn ô',bg1:'Màu nền ô 1',bg2:'Màu nền ô 2',borderColor:'Màu viền ô',tint:'Màu phủ ảnh ô',hoverColor:'Màu khi rê chuột'};
 const nLabels={titleSize:'Cỡ chữ tiêu đề ô (px)',bodySize:'Cỡ chữ mô tả ô (px)',radius:'Bo góc ô (px)',shade:'Độ phủ màu ảnh (%)',shine:'Ánh phản chiếu ô (%)'};
 const choices={effect:[['solid','Phẳng'],['glass','Liquid Glass'],['mirror','Gương']],hover:[['none','Không nâng'],['lift','Nổi nhẹ'],['glow','Viền sáng']],weight:[['400','Thường'],['600','Đậm vừa'],['750','Đậm'],['850','Rất đậm']],font:[['system','Hệ thống'],['inter','Inter'],['serif','Serif']],position:[['center','Giữa'],['top','Trên'],['bottom','Dưới'],['left','Trái'],['right','Phải']]};
 const choiceLabels={effect:'Hiệu ứng riêng của ô',hover:'Hiệu ứng khi rê chuột',weight:'Độ đậm tiêu đề',font:'Phông chữ riêng',position:'Vị trí ảnh nền ô'};
 function focusCard(id){const target=view.querySelector('[data-card-id="'+id+'"]');if(target){view.scrollTop+=target.getBoundingClientRect().top-view.getBoundingClientRect().top-12}else mark('Khối đang bị ẩn; bật hiển thị trong Bố cục trang chủ.')}
 function cardEditor(label,entries,isVillage){
  const section=card(label),select=node('select'),box=node('div','c3-card-edit-box');
  for(const [id,name] of entries){const option=node('option','',name);option.value=id;select.append(option)}
  function draw(){
   const id=select.value;const label=entries.find(([key])=>key===id)[1];const value=c.cardOverrides[id]??={};const village=isVillage?c.villages[id]:null;
   const actualImage=isVillage?village.image:value.image;
   const dark=c.scheme==='dark',baseColors={titleColor:actualImage?c.colors.photoText:isVillage?c.colors.village:dark?'#f4f8fc':'#19364a',bodyColor:actualImage?c.colors.photoText:dark?'#b6c9d7':'#4d6678',eyebrowColor:c.colors.gold,bg1:c.colors.card1,bg2:c.colors.card2,borderColor:dark?'#507588':'#a8c0d4',tint:c.colors.photoTint,hoverColor:c.colors.gold};
   const defaultCopy=isVillage?{title:label}:CARD_COPY[id];
   const changeValue=(key,v)=>{if(v===undefined||v==='')delete value[key];else value[key]=v;change()};
   const copyFields=[field(isVillage?'Tiêu đề hiển thị ô thôn':'Tiêu đề ô',value.title??defaultCopy.title,v=>changeValue('title',v),{max:80})];
   if(isVillage)copyFields.push(field('Dòng giới thiệu dưới tên thôn',village.caption,v=>{village.caption=v},{max:60}));
   else copyFields.push(field('Nhãn nhỏ trên ô',value.eyebrow??defaultCopy.eyebrow,v=>changeValue('eyebrow',v),{max:60}),field('Nội dung mô tả ô',value.body??defaultCopy.body,v=>changeValue('body',v),{type:'textarea',max:320}),field('Chữ trên nút',value.button??defaultCopy.button,v=>changeValue('button',v),{max:60}),field('Nội dung khi mở ô (bỏ trống dùng nội dung gốc)',value.detail??'',v=>changeValue('detail',v),{type:'textarea',max:800}));
   const numbers=Object.entries(CARD_STYLE_FIELDS).map(([key,[min,max]])=>{const w=node('label','',nLabels[key]);const input=node('input');input.type='number';input.min=min;input.max=max;input.placeholder='Theo mẫu chung';input.value=value[key]??'';input.addEventListener('input',()=>changeValue(key,input.value===''?undefined:Number(input.value)));w.append(input);return w});
   const selectors=Object.entries(choices).map(([key,opts])=>field(choiceLabels[key],value[key]??'',v=>changeValue(key,v),{choices:[['','Theo mẫu chung'],...opts]}));
   const colors=Object.keys(colorLabels).filter(key=>!isVillage||key!=='eyebrowColor').map(key=>{
    const color=field(colorLabels[key],value[key]??baseColors[key],v=>{value[key]=v},{type:'color'});
    const reset=button('Theo mẫu',()=>{delete value[key];change();draw()});reset.setAttribute('aria-label','Đặt lại '+colorLabels[key]);return group('div','c3-card-color-row',color,reset)
   });
   const setStyle=()=>{if(!confirm('Áp dụng riêng kiểu chữ, màu và hiệu ứng của ô này cho các ô cùng nhóm? Không đổi chữ hay ảnh.'))return;for(const [other] of entries){if(other===id)continue;const dest=c.cardOverrides[other]??={};for(const k of styleKeys)if(value[k]===undefined)delete dest[k];else dest[k]=value[k]}change();mark('Đã áp dụng kiểu cho các ô cùng nhóm trong bản nháp.')};
   const resetStyle=()=>{for(const k of styleKeys)delete value[k];change();draw()};
   box.replaceChildren(node('small','status',isVillage?'Tiêu đề hiển thị không đổi mã hoặc tên thôn trong hồ sơ i-TCVH.':'Nội dung và ảnh chỉ thay đổi khi anh lưu/công bố.'),grid(...copyFields),imageField(isVillage?'Ảnh nền toàn bộ ô thôn':'Tải ảnh nền ô',isVillage?village:value,'image','village'),node('h3','','Kiểu chữ & hiệu ứng riêng'),node('p','status','Để trống cỡ chữ hoặc chọn Theo mẫu chung để dùng thiết kế toàn trang. Khi áp dụng màu cho cả nhóm, kiểm tra tương phản trên ô có ảnh và không có ảnh.'),grid(...numbers,...selectors),node('h3','','Màu sắc riêng'),grid(...colors),group('div','c3-card-editor-actions',button('Xem ô đang chỉnh',()=>focusCard(id)),button('Áp dụng kiểu cho cả nhóm',setStyle),button('Đặt lại kiểu ô này',resetStyle)));
  }
  select.addEventListener('change',()=>{draw();focusCard(select.value)});section.append(group('label','',node('span','',isVillage?'Chọn thôn':'Chọn ô nội dung'),select),box);draw();return section
 }
 editor.append(cardEditor('Giao diện từng thôn',VILLAGES,true),cardEditor('Giao diện từng ô văn hóa & sự kiện',CULTURE_CARDS,false));

 preview.append(node('h3','','Xem trước trực tiếp'),node('p','status','Xem trước cấu hình nháp, không gửi dữ liệu thật.'),view);refresh();
 editor.append(button('Khôi phục mặc định giao diện 3.0',()=>{const enabled=c.enabled;draft.design.culture3=defaultCulture();draft.design.culture3.enabled=enabled;draft.design.defaultTheme='dark';touch();rerender()}));
}
