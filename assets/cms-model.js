import { safeUrl } from './model.js';
import { validateCulture, publicCulture } from './culture-model.js?v=20261224-village-stories';
export const CMS_SCHEMA = 2;
export const BUILTINS = Object.freeze({home:'',apps:'ung-dung/',guide:'huong-dan/',about:'gioi-thieu/'});
export const PALETTES = ['original','teal','violet','slate','forest'];
export const FONTS = ['inter','system','serif'];
export const BLOCK_TYPES = {hero:'Banner',catalog:'Danh mục ứng dụng',text:'Nội dung văn bản',image:'Ảnh',link:'Nút liên kết',notice:'Thông báo',guides:'Hướng dẫn theo ứng dụng'};
export const PRESET_IMAGES = ['assets/img/hero.webp','assets/img/hero-small.webp','assets/img/pagd.webp','assets/img/tcvh.webp','assets/img/tdhvb.webp','assets/img/dsvh.webp','assets/img/favicon.svg'];
const block = (id,type,title='',text='',url='',label='',image='') => ({id,type,title,text,url,label,image,visible:true});
const page = (id,title,blocks) => ({id,title,visible:true,blocks});
const nav = (id,label,target) => ({id,label,target,visible:true,parent:''});
export const defaultSite = () => ({schemaVersion:CMS_SCHEMA,brand:{name:'i-VHXH',caption:'Hệ sinh thái công cụ số\nVăn hóa – Xã hội',logo:'',favicon:'assets/img/favicon.svg',description:'Cổng tra cứu công cụ số Văn hóa – Xã hội tại Phủ Thông, Thái Nguyên.'},design:{palette:'original',font:'inter',defaultTheme:'dark',columns:'auto',cardSize:'original',radius:'original',width:'original'},footer:{place:'Phủ Thông, Thái Nguyên',copyright:'© 2026 i-VHXH • Văn hóa – Xã hội',developer:'Phát triển: Mạc Quang Hải',showTheme:true,links:[]},menus:[nav('menu-home','Trang chủ','home'),nav('menu-apps','Ứng dụng','apps'),nav('menu-guide','Hướng dẫn','guide'),nav('menu-about','Giới thiệu','about')],pages:[page('home','Trang chủ',[block('home-hero','hero','i-VHXH','Kết nối các ứng dụng, giải pháp số phục vụ công tác văn hóa, giáo dục và an sinh xã hội trên địa bàn xã Phủ Thông, tỉnh Thái Nguyên.','','Hệ sinh thái công cụ số Văn hóa – Xã hội','assets/img/hero.webp'),block('home-apps','catalog')]),page('apps','Ứng dụng',[block('app-catalog','catalog')]),page('guide','Hướng dẫn',[block('guide-intro','text','Tìm và mở ứng dụng','Mở mục Ứng dụng. Bạn có thể tìm theo tên viết tắt, tên đầy đủ hoặc từ khóa trong mô tả.\n\nChọn Truy cập ứng dụng hoặc Truy cập Web App để mở ứng dụng trên trình duyệt.\n\nVới ứng dụng có bản Windows, chọn Tải phần mềm Windows khi liên kết tải đã được công bố. Kiểm tra tên, phiên bản và nguồn phát hành trước khi cài đặt.'),block('guide-tdhvb','link','Hướng dẫn i-TDHVB','Xem chức năng, cách sử dụng và tình trạng liên kết.','i-tdhvb/','i-TDHVB – Theo dõi hạn văn bản'),block('guide-apps','guides','Hướng dẫn theo ứng dụng')]),page('about','Giới thiệu i-VHXH',[block('about-intro','text','Mục đích','i-VHXH tập trung thông tin giới thiệu, hướng dẫn và liên kết tới các ứng dụng phục vụ công tác văn hóa, giáo dục và an sinh xã hội. Mỗi ứng dụng vận hành độc lập.\n\nĐây là dự án độc lập do Mạc Quang Hải phát triển.'),block('about-tdhvb','link','','','i-tdhvb/','Giới thiệu i-TDHVB')])],media:PRESET_IMAGES.map((url,i)=>({id:`preset-${i}`,name:url.split('/').pop(),url}))});
export const copy = x => JSON.parse(JSON.stringify(x));
export const uid = prefix => `${prefix}-${globalThis.crypto?.randomUUID?.().slice(0,12) || Math.random().toString(36).slice(2,14)}`;
export const newBlock = type => block(uid('block'),type);
export const isBuiltin = id => Object.hasOwn(BUILTINS,id);
const idPattern = /^[a-z0-9][a-z0-9-]{0,63}$/;
const reserved = new Set(['admin','quan-tri','i-tdhvb','trang','assets','ung-dung','huong-dan','gioi-thieu']);
const assert = (condition,message) => {if(!condition) throw Error(message)};
function str(x,max,name,required=false){assert(typeof x==='string'&&x.length<=max&&(!required||x.trim()),`${name} không hợp lệ (tối đa ${max} ký tự).`);return x.trim()}
function id(x){assert(typeof x==='string'&&idPattern.test(x),'Mã chỉ dùng chữ thường, số và dấu gạch ngang.');return x;}
function flag(x){assert(typeof x==='boolean','Trạng thái hiển thị không hợp lệ.');return x;}
function choice(x,choices,name){assert(choices.includes(x),`${name} không hợp lệ.`);return x;}
export function imageUrl(x){return PRESET_IMAGES.includes(x)?x:safeUrl(x);}
export function contentUrl(x){return ['i-tdhvb/','i-tdhvb/huong-dan/','i-tdhvb/quyen-rieng-tu/','i-tdhvb/dieu-khoan/','ung-dung/','huong-dan/','gioi-thieu/'].includes(x)?x:safeUrl(x);}
function optionalUrl(x,validator,name){assert(x===''||!!validator(x),`${name} phải là đường dẫn hợp lệ hoặc HTTPS.`);return x;}
function arr(x,max,name){assert(Array.isArray(x)&&x.length<=max,`${name}: tối đa ${max} mục.`);return x;}
function unique(a,name){assert(new Set(a.map(i=>i.id)).size===a.length,`${name} có mã trùng.`);}
export function validateSite(raw){
 assert(raw&&raw.schemaVersion===CMS_SCHEMA,'Phiên bản cấu hình không phù hợp.');
 const b=raw.brand,d=raw.design,f=raw.footer;
 const brand={name:str(b.name,36,'Tên website',true),caption:str(b.caption,150,'Dòng nhận diện'),logo:optionalUrl(b.logo,imageUrl,'Logo'),favicon:optionalUrl(b.favicon,imageUrl,'Favicon'),description:str(b.description,400,'Mô tả')};
 const design={palette:choice(d.palette,PALETTES,'Màu'),font:choice(d.font,FONTS,'Phông'),defaultTheme:choice(d.defaultTheme,['dark','light','system'],'Chế độ'),columns:choice(d.columns,['auto','2','3','4'],'Số cột'),cardSize:choice(d.cardSize,['original','compact'],'Kích thước'),radius:choice(d.radius,['original','soft','square'],'Bo góc'),width:choice(d.width,['original','wide','narrow'],'Chiều rộng')};
 if(d.culture3!==undefined) design.culture3=validateCulture(d.culture3);
 const footer={place:str(f.place,120,'Địa điểm'),copyright:str(f.copyright,180,'Bản quyền'),developer:str(f.developer,120,'Tác giả'),showTheme:flag(f.showTheme),links:arr(f.links,12,'Liên kết chân trang').map(l=>({id:id(l.id),label:str(l.label,80,'Tên liên kết',true),url:optionalUrl(l.url,contentUrl,'Liên kết')}))};unique(footer.links,'Chân trang');
 const pages=arr(raw.pages,40,'Trang').map(p=>{const key=id(p.id);assert(isBuiltin(key)||!reserved.has(key),'Không được dùng tên trang dành riêng.');const blocks=arr(p.blocks,45,'Khối nội dung').map(v=>({id:id(v.id),type:choice(v.type,Object.keys(BLOCK_TYPES),'Loại khối'),title:str(v.title,150,'Tiêu đề'),text:str(v.text,12000,'Nội dung'),url:optionalUrl(v.url,contentUrl,'Liên kết'),label:str(v.label,150,'Nhãn'),image:optionalUrl(v.image,imageUrl,'Hình ảnh'),visible:flag(v.visible)}));unique(blocks,'Khối');assert(blocks.filter(b=>b.type==='catalog').length<=1,'Mỗi trang chỉ có một danh mục ứng dụng.');assert(blocks.filter(b=>b.type==='guides').length<=1,'Mỗi trang chỉ có một danh sách hướng dẫn.');return {id:key,title:str(p.title,120,'Tên trang',true),visible:flag(p.visible),blocks}});unique(pages,'Trang');
 for(const key of Object.keys(BUILTINS)) assert(pages.some(p=>p.id===key),`Không được xóa trang ${key}.`);
 assert(pages.find(p=>p.id==='home').visible,'Trang chủ phải luôn hiển thị.');
 const menus=arr(raw.menus,36,'Menu').map(m=>({id:id(m.id),label:str(m.label,60,'Tên menu',true),target:str(m.target,1024,'Đích',true),visible:flag(m.visible),parent:m.parent?id(m.parent):''}));unique(menus,'Menu');
 for(const m of menus){assert(pages.some(p=>p.id===m.target)||!!contentUrl(m.target),'Menu phải trỏ đến trang hoặc URL hợp lệ.');if(m.parent){const parent=menus.find(p=>p.id===m.parent);assert(parent&&!parent.parent&&parent.id!==m.id,'Chỉ hỗ trợ menu con một cấp.');}}
 const media=arr(raw.media,100,'Kho ảnh').map(m=>({id:id(m.id),name:str(m.name,100,'Tên ảnh',true),url:optionalUrl(m.url,imageUrl,'URL ảnh')}));unique(media,'Kho ảnh');
 const result={schemaVersion:CMS_SCHEMA,brand,design,footer,pages,menus,media};assert(new TextEncoder().encode(JSON.stringify(result)).length<=450000,'Cấu hình vượt 450 KB. Dùng URL ảnh thay vì nội dung lớn.');return result;
}
export function publicSite(site){
 const out=copy(validateSite(site)); const defaults=defaultSite();
 out.pages=out.pages.filter(p=>p.visible||isBuiltin(p.id)).map(p=>({...p,title:p.visible?p.title:defaults.pages.find(v=>v.id===p.id).title,blocks:p.visible?p.blocks.filter(b=>b.visible):[]}));
 const eligible=out.menus.filter(m=>m.visible&&(!site.pages.some(p=>p.id===m.target)||out.pages.some(p=>p.id===m.target&&p.visible)));
 out.menus=eligible.filter(m=>!m.parent||eligible.some(parent=>parent.id===m.parent));
 if(out.design.culture3){const visible=publicCulture(out.design.culture3);if(visible)out.design.culture3=visible;else delete out.design.culture3;}
 out.media=[];return validateSite(out);
}
export function downloadJson(data,name){const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
