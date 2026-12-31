import {safeUrl} from './model.js';
export const VILLAGES=Object.freeze([
 ['deo-giang','Đèo Giàng'],['chien-thang','Chiến Thắng'],['phuong-thong','Phương Thông'],['tan-tien','Tân Tiến'],['phuc-hoa','Phúc Hòa'],['luc-binh','Lục Bình'],['quyet-thang','Quyết Thắng'],['vi-huong','Vi Hương'],['hoa-son','Hoa Sơn'],['cao-loc','Cao Lộc'],['hong-quan','Hồng Quân']
]);
export const VILLAGE_STORY_FIELDS=Object.freeze([
 ['intro','Lời giới thiệu',550],['heritage','Bản sắc & ký ức',850],['festivals','Lễ hội & đời sống',850],['community','Con người & câu chuyện đẹp',850]
]);
export const CULTURE_CARDS=Object.freeze([
 ['day','Hành trình 24/11','events'],['festival','Lồng tồng Phủ Thông','events'],
 ['heritage','Di sản & bản sắc','stories'],['people','Gương sáng văn hóa','stories'],['journey','Hộ chiếu văn hóa số','stories']
]);
export const CARD_STYLE_FIELDS=Object.freeze({
 titleSize:[12,40],bodySize:[10,24],radius:[8,36],shade:[0,100],shine:[0,100]
});
export const CARD_COLOR_FIELDS=Object.freeze(['titleColor','bodyColor','eyebrowColor','bg1','bg2','borderColor','tint','hoverColor']);
export const CARD_CHOICE_FIELDS=Object.freeze({effect:['solid','glass','mirror'],hover:['none','lift','glow'],weight:['400','600','750','850'],font:['system','inter','serif'],position:['center','top','bottom','left','right']});
export const CARD_COPY=Object.freeze({
 day:{eyebrow:'Ngày Văn hóa Việt Nam',title:'Hành trình 24/11',body:'Hướng tới 11 thôn · 24 câu chuyện văn hóa. Mục tiêu đề xuất năm 2027.',button:'Khám phá chuyên trang'},
 festival:{eyebrow:'Lễ hội bản địa',title:'Lồng tồng Phủ Thông',body:'Giới thiệu lễ hội, trò chơi dân gian, chương trình và trải nghiệm. Nội dung cập nhật sau khi xác nhận.',button:'Tìm hiểu lễ hội'},
 heritage:{eyebrow:'Gìn giữ',title:'Di sản & bản sắc',body:'Lễ hội, tiếng hát Then, đàn tính, ẩm thực và ký ức địa phương.',button:'Xem nội dung'},
 people:{eyebrow:'Lan tỏa',title:'Gương sáng văn hóa',body:'Người tốt, việc tốt và cách làm hay được cộng đồng ghi nhận.',button:'Xem nội dung'},
 journey:{eyebrow:'Trải nghiệm',title:'Hộ chiếu văn hóa số',body:'Khám phá thông qua nội dung số và hành trình QR khi triển khai.',button:'Xem nội dung'}
});
export const LOOKS=Object.freeze([
 ['dark-solid','Xanh đen'],['dark-glass','Dark Glass'],['dark-mirror','Gương tối'],['light-solid','Sáng truyền thống'],['light-glass','Light Glass'],['light-mirror','Gương sáng']
]);
export const CULTURE_SECTIONS=Object.freeze([['hero','Banner'],['events','Sự kiện nổi bật'],['villages','11 thôn'],['stories','Câu chuyện văn hóa']]);
export const darkColors={bg:'#081b2d',card1:'#1d3d50',card2:'#10263a',title:'#f4f8fc',subtitle:'#b4eaff',village:'#f4f8fc',gold:'#f4c675',button:'#d2eaf1',buttonText:'#0a2638',event:'#b64246',heroBg:'#081a2e',heroText:'#dceaf1',heroAccent:'#ffe2a2',photoTint:'#081926',photoText:'#ffffff'};
export const lightColors={bg:'#eaf2f8',card1:'#ffffff',card2:'#e1edf5',title:'#f8fbff',subtitle:'#d0f3ff',village:'#18384b',gold:'#91601e',button:'#174d69',buttonText:'#ffffff',event:'#ba494a',heroBg:'#081a2e',heroText:'#dceaf1',heroAccent:'#ffe2a2',photoTint:'#081926',photoText:'#ffffff'};
export const noirColors={...darkColors,bg:'#0c1b29',card1:'#223a49',card2:'#152c3d',title:'#ffffff',subtitle:'#eec792',village:'#eff4f7',gold:'#e7b47c',button:'#d8ac72',buttonText:'#142331',event:'#a23c49',heroBg:'#071823',heroText:'#d4e2e8',heroAccent:'#e7b47c',photoTint:'#081c2b',photoText:'#ffffff'};
export const atlasLightColors={...lightColors,bg:'#f8f6f0',card1:'#ffffff',card2:'#eeeee4',village:'#233d34',gold:'#806129',button:'#185d48',buttonText:'#ffffff',event:'#a36032',heroBg:'#153f32',heroText:'#e8eee4',heroAccent:'#f1d1a1',title:'#ffffff',subtitle:'#f6e7c9',photoTint:'#143f33',photoText:'#ffffff'};
export const atlasDarkColors={...noirColors,bg:'#102721',card1:'#1e3a30',card2:'#162f27',village:'#f1f2e7',gold:'#e7bd7f',button:'#e5bf84',buttonText:'#16392d',event:'#9b5938',heroBg:'#123d30',heroText:'#e2ece5',heroAccent:'#f0cf9d',title:'#ffffff',subtitle:'#f8e8c8',photoTint:'#12392d',photoText:'#ffffff'};
export function applyAtlasPreset(c){if(c.layout==='classic')c.previousAppearance=captureAppearance(c);Object.assign(c,{layout:'atlas',scheme:'light',surface:'solid',opacity:90,blur:0,shine:12,radius:18,columns:3,font:'inter',colors:{...atlasLightColors}});return c}
export const appearanceKeys=['scheme','surface','opacity','blur','shine','radius','columns','font','colors'];
export function captureAppearance(c){return Object.fromEntries(appearanceKeys.map(k=>[k,k==='colors'?{...c.colors}:c[k]]))}
export function applyNoirPreset(c){if(c.layout==='classic')c.previousAppearance=captureAppearance(c);Object.assign(c,{layout:'noir',scheme:'dark',surface:'glass',opacity:82,blur:14,shine:40,radius:14,columns:2,colors:{...noirColors}});return c}
export function restorePreviousAppearance(c){if(!c.previousAppearance)return false;const saved=captureAppearance(c.previousAppearance);Object.assign(c,saved,{layout:'classic'});return true}
export const COLOR_LABELS={bg:'Nền trang',card1:'Màu khối 1',card2:'Màu khối 2',title:'Chữ tiêu đề banner',subtitle:'Chữ nhấn banner',village:'Màu tên thôn không có ảnh',gold:'Màu nhấn',button:'Nền nút chính',buttonText:'Chữ nút',event:'Khối 24/11',heroBg:'Màu nền / lớp phủ banner',heroText:'Chữ mô tả banner',heroAccent:'Chữ nhãn trên banner',photoTint:'Màu phủ ảnh ô thôn',photoText:'Tên thôn có ảnh nền'};
const LIMITS={banner:76000,village:28000}; // data URL chars, not decoded bytes. Entire CMS capped at 450 KB.
const IMAGE_PRESETS=['assets/img/hero.webp','assets/img/hero-small.webp','assets/img/pagd.webp','assets/img/tcvh.webp','assets/img/tdhvb.webp','assets/img/dsvh.webp'];
export function cultureImage(value,kind='village'){
 if(!value||typeof value!=='string')return '';
 if(IMAGE_PRESETS.includes(value))return value;
 if(value.length<=LIMITS[kind]&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(value))return value;
 return safeUrl(value);
}
export const defaultCulture=()=>({enabled:false,layout:'noir',scheme:'dark',surface:'glass',opacity:82,blur:14,shine:40,radius:14,columns:2,font:'system',colors:{...noirColors},hero:{title:'Khám phá bản sắc.',subtitle:'Kết nối cộng đồng.',description:'Một không gian để tìm hiểu văn hóa, di sản, lễ hội và những câu chuyện đẹp từ các thôn của Phủ Thông.',image:'assets/img/hero.webp',position:'center',shade:88},sections:CULTURE_SECTIONS.map(([id])=>({id,visible:true})),villages:Object.fromEntries(VILLAGES.map(([id])=>[id,{image:'',caption:'Khám phá văn hóa'}]))});
const fail=(m)=>{throw Error(m)},text=(x,max,label)=>typeof x==='string'&&x.length<=max?x.trim():fail(label+' không hợp lệ.'),num=(x,min,max,label)=>Number.isInteger(x)&&x>=min&&x<=max?x:fail(label+' không hợp lệ.'),choice=(x,allowed,label)=>allowed.includes(x)?x:fail(label+' không hợp lệ.');
const image=(x,kind)=>x===''?'':cultureImage(x,kind)||fail('Ảnh không hợp lệ hoặc quá dung lượng cho cấu hình CMS; dùng JPG nén hoặc URL HTTPS.');
function validateCardOverrides(raw){
 if(raw===undefined)return undefined;
 if(!raw||typeof raw!=='object'||Array.isArray(raw))fail('Cấu hình từng ô không hợp lệ.');
 const out={};const villages=new Set(VILLAGES.map(([id])=>id)),valid=new Set([...villages,...CULTURE_CARDS.map(([id])=>id)]);
 for(const [id,value] of Object.entries(raw)){
  if(!valid.has(id)||!value||typeof value!=='object'||Array.isArray(value))fail('Mã ô không hợp lệ.');
  const card={};
  for(const [k,[min,max]] of Object.entries(CARD_STYLE_FIELDS))if(value[k]!==undefined)card[k]=num(value[k],min,max,k);
  for(const k of CARD_COLOR_FIELDS)if(value[k]!==undefined){if(typeof value[k]!=='string'||!/^#[0-9a-f]{6}$/i.test(value[k]))fail('Màu từng ô không hợp lệ.');card[k]=value[k]}
  for(const [k,opts] of Object.entries(CARD_CHOICE_FIELDS))if(value[k]!==undefined)card[k]=choice(value[k],opts,k);
  for(const [k,max] of Object.entries(villages.has(id)?{title:80}:{title:80,eyebrow:60,body:320,button:60,detail:800}))if(value[k]!==undefined)card[k]=text(value[k],max,k);
  if(!villages.has(id)&&value.image!==undefined)card.image=image(value.image,'village');
  if(Object.keys(card).length)out[id]=card;
 }
 return out;
}
function validateAppearance(raw,defaults){
 if(!raw||typeof raw!=='object')fail('Cấu hình màu sắc không hợp lệ.');
 const scheme=choice(raw.scheme,['dark','light'],'Tông nền'),surface=choice(raw.surface,['solid','glass','mirror'],'Bề mặt');
 const colors={};for(const key of Object.keys(defaults)){const c=raw.colors?.[key]===undefined&&['heroBg','heroText','heroAccent','photoTint','photoText'].includes(key)?(scheme==='light'?lightColors:darkColors)[key]:raw.colors?.[key];if(typeof c!=='string'||!/^#[0-9a-f]{6}$/i.test(c))fail('Màu giao diện không hợp lệ.');colors[key]=c}
 return {scheme,surface,opacity:num(raw.opacity,35,95,'Độ đục'),blur:num(raw.blur,0,36,'Độ mờ'),shine:num(raw.shine,0,100,'Ánh phản chiếu'),radius:num(raw.radius,8,32,'Bo góc'),columns:num(raw.columns,2,5,'Số cột'),font:choice(raw.font,['inter','system','serif'],'Phông chữ'),colors}
}
export function validateCulture(raw){
 const d=defaultCulture(); if(raw===undefined)return d;if(!raw||typeof raw!=='object'||typeof raw.enabled!=='boolean')fail('Cấu hình không gian văn hóa không hợp lệ.');
 const appearance=validateAppearance(raw,d.colors);
 const legacy=raw.layout===undefined;
 const layout=legacy?'classic':choice(raw.layout,['classic','noir','atlas'],'Bố cục');
 const h=raw.hero;if(!h||typeof h!=='object')fail('Banner không hợp lệ.');
 const sections=raw.sections;if(!Array.isArray(sections)||sections.length!==4||new Set(sections.map(x=>x?.id)).size!==4||sections.some(x=>!CULTURE_SECTIONS.some(([id])=>id===x?.id)||typeof x.visible!=='boolean'))fail('Bố cục khối không hợp lệ.');
 if(!sections.find(x=>x.id==='hero').visible)fail('Banner phải hiển thị.');
 const villages={};for(const [id] of VILLAGES){const v=raw.villages?.[id];if(!v)fail('Thiếu cấu hình thôn.');villages[id]={image:image(v.image,'village'),caption:text(v.caption,60,'Dòng mô tả thôn')};for(const [key,label,max] of VILLAGE_STORY_FIELDS){if(v[key]!==undefined){const value=text(v[key],max,label);if(value)villages[id][key]=value}}}
 const out={enabled:raw.enabled,layout,...appearance,hero:{title:text(h.title,90,'Tiêu đề'),subtitle:text(h.subtitle,90,'Dòng nhấn'),description:text(h.description,280,'Mô tả'),image:image(h.image,'banner'),position:choice(h.position,['center','top','bottom','left','right'],'Vị trí ảnh'),shade:num(h.shade,50,100,'Độ tối')},sections:sections.map(x=>({id:x.id,visible:x.visible})),villages,...(raw.cardOverrides!==undefined?{cardOverrides:validateCardOverrides(raw.cardOverrides)}:{}),...(raw.previousAppearance!==undefined?{previousAppearance:validateAppearance(raw.previousAppearance,d.colors)}:{})};
 // Migrate presentation only. Legacy published records remain intact in Firestore;
 // retain the old style as a restorable configuration when an admin next saves.
 return legacy?applyNoirPreset(out):out;
}
// Visitor light/dark choice changes default palette values only, never custom colors.
export function cultureForScheme(c,scheme){
 if(scheme===c.scheme)return c;
 const defaults=c.layout==='atlas'?{light:atlasLightColors,dark:atlasDarkColors}:{light:lightColors,dark:c.layout==='noir'?noirColors:darkColors};const from=defaults[c.scheme],to=defaults[scheme];
 return {...c,scheme,colors:Object.fromEntries(Object.entries(c.colors).map(([k,v])=>[k,v.toLowerCase()===from[k]?.toLowerCase()?to[k]:v]))};
}
export function publicCulture(raw){const c=validateCulture(raw);if(!c.enabled)return undefined;
 delete c.previousAppearance;
 const visible=new Set(c.sections.filter(s=>s.visible).map(s=>s.id));
 if(!visible.has('villages'))c.villages=defaultCulture().villages;
 if(c.cardOverrides){for(const [id,group] of [...VILLAGES.map(([id])=>[id,'villages']),...CULTURE_CARDS.map(([id,,group])=>[id,group])])if(!visible.has(group))delete c.cardOverrides[id]}
 return c
}
export async function compressCultureImage(file,kind){
 if(!file||!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>15*1024*1024)fail('Chọn ảnh JPG, PNG hoặc WebP dưới 15 MB.');
 const max=kind==='banner'?1280:720,url=URL.createObjectURL(file);
 try{const im=new Image();await new Promise((resolve,reject)=>{im.onload=resolve;im.onerror=()=>reject(Error('Không đọc được ảnh.'));im.src=url});const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');let scale=Math.min(1,max/Math.max(im.width,im.height));for(let attempt=0;attempt<12;attempt++){canvas.width=Math.max(1,Math.round(im.width*scale));canvas.height=Math.max(1,Math.round(im.height*scale));ctx.fillStyle='#17384a';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(im,0,0,canvas.width,canvas.height);const result=canvas.toDataURL('image/jpeg',Math.max(.42,.82-attempt*.07));if(result.length<=LIMITS[kind])return result;if(attempt>=3)scale*=.78}fail('Ảnh quá lớn sau nén. Dùng URL ảnh HTTPS.')}finally{URL.revokeObjectURL(url)}
}
