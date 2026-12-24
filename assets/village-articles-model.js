import { VILLAGES, CULTURE_CARDS, cultureImage } from './culture-model.js?v=20261224-topics';
export const ARTICLE_CATEGORIES=['Bản sắc & di sản','Lễ hội & sự kiện','Con người & gương sáng','Đời sống cộng đồng','Điểm đến & trải nghiệm','Tin hoạt động'];
export const ARTICLE_ID=/^[a-z0-9][a-z0-9-]{0,63}$/;
export function checkArticlePath(village,id){
 if(![...VILLAGES,...CULTURE_CARDS].some(([key])=>key===village)||(id!==undefined&&!ARTICLE_ID.test(id)))throw Error('Mã thôn, chuyên mục hoặc bài viết không hợp lệ.');
}
const text=(value,max,label,required=false)=>{
 if(typeof value!=='string'||value.length>max||(required&&!value.trim()))throw Error(label+' không hợp lệ (tối đa '+max+' ký tự).');
 return value.trim();
};
export function emptyArticle(){return {title:'',category:ARTICLE_CATEGORIES[0],summary:'',body:'',image:'',credit:''}}
export function validateArticle(raw,{publish=false}={}){
 if(!raw||typeof raw!=='object')throw Error('Bài viết không hợp lệ.');
 const title=text(raw.title,150,'Tiêu đề',true),category=raw.category;
 if(!ARTICLE_CATEGORIES.includes(category))throw Error('Danh mục không hợp lệ.');
 const summary=text(raw.summary,400,'Tóm tắt'),body=text(raw.body,16000,'Nội dung',publish),credit=text(raw.credit,300,'Nguồn / tác giả');
 const image=raw.image===''?'':cultureImage(raw.image,'village');
 if(!image)if(raw.image!=='')throw Error('Ảnh không hợp lệ. Dùng JPG nén hoặc URL HTTPS.');
 return {title,category,summary,body,image,credit};
}
export const timeMs=value=>typeof value==='number'?value:value?.toMillis?.()??0;
export const articleDate=value=>timeMs(value)?new Intl.DateTimeFormat('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',day:'2-digit',month:'2-digit',year:'numeric'}).format(timeMs(value)):'';
export const sortArticles=rows=>[...rows].sort((a,b)=>timeMs(b.publishedAt||b.updatedAt)-timeMs(a.publishedAt||a.updatedAt)||a.id.localeCompare(b.id));
