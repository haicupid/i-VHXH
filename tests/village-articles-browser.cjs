const {chromium}=require('playwright');const assert=require('node:assert/strict');
(async()=>{
 const {defaultSite}=await import('../assets/cms-model.js');const {defaultCulture}=await import('../assets/culture-model.js');
 const config=defaultSite();config.design.culture3={...defaultCulture(),enabled:true};
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 const context=await browser.newContext({viewport:{width:1440,height:1000}}),errors=[];
 await context.addInitScript(config=>{if(!localStorage.getItem('ivhxh.preview.cms.v2'))localStorage.setItem('ivhxh.preview.cms.v2',JSON.stringify({draft:{revision:1,config},published:{revision:1,config},history:[]}))},config);
 const base='http://127.0.0.1:8765/',admin=await context.newPage(),site=await context.newPage();
 for(const p of [admin,site])p.on('pageerror',e=>errors.push(e.message));admin.on('dialog',d=>d.accept());
 await admin.goto(base+'quan-tri/');await admin.getByRole('button',{name:'Bài viết văn hóa',exact:true}).click();
 assert.equal(await admin.getByLabel('Chọn thôn hoặc chuyên mục').inputValue(),'deo-giang');await admin.getByRole('button',{name:'+ Thêm bài viết',exact:true}).click();
 await admin.getByLabel('Tiêu đề bài viết').fill('Câu chuyện A');await admin.getByLabel('Nội dung bài viết').fill('Nội dung kiểm thử <script>không thực thi</script>');await admin.getByLabel('Tóm tắt bài viết').fill('Tóm tắt A');
 await admin.getByRole('button',{name:'Lưu nháp bài viết',exact:true}).click();await admin.getByText('Đã lưu bản nháp bài viết.',{exact:true}).waitFor();
 await site.goto(base);await site.getByRole('button',{name:'Khám phá câu chuyện'}).click();await site.getByText('Chưa có bài viết được công bố tại thôn này.',{exact:true}).waitFor();
 await admin.getByRole('button',{name:'Công bố bài viết',exact:true}).click();await admin.getByText('Đã công bố bài viết.',{exact:true}).waitFor();await site.locator('.va-post-card').getByText('Câu chuyện A',{exact:true}).waitFor();
 await site.locator('.va-post-card').filter({hasText:'Câu chuyện A'}).click();assert.equal(await site.locator('.va-article-body').innerText(),'Nội dung kiểm thử <script>không thực thi</script>');
 await site.getByRole('button',{name:'← Danh sách bài viết'}).click();
 // Saving article edits does not leak into published content.
 await admin.getByLabel('Tiêu đề bài viết').fill('A sửa nháp');await admin.getByRole('button',{name:'Lưu nháp bài viết',exact:true}).click();await admin.getByText('Đã lưu bản nháp bài viết.',{exact:true}).waitFor();assert.equal(await site.locator('.va-post-card').getByText('Câu chuyện A',{exact:true}).count(),1);
 await admin.getByRole('button',{name:'+ Thêm bài viết',exact:true}).click();await admin.getByLabel('Tiêu đề bài viết').fill('Câu chuyện B');await admin.getByLabel('Danh mục bài viết').selectOption('Lễ hội & sự kiện');await admin.getByLabel('Nội dung bài viết').fill('Nội dung B');await admin.getByRole('button',{name:'Công bố bài viết',exact:true}).click();await admin.getByText('Đã công bố bài viết.',{exact:true}).waitFor();await site.getByText('Câu chuyện B',{exact:true}).waitFor();
 assert.equal(await site.locator('.va-post-card').count(),2);await site.getByLabel('Lọc danh mục bài viết').selectOption('Lễ hội & sự kiện');assert.equal(await site.locator('.va-post-card').count(),1);
 await site.getByLabel('Lọc danh mục bài viết').selectOption('');await site.getByLabel('Tìm bài viết thôn').fill('cau chuyen b');assert.equal(await site.locator('.va-post-card').count(),1);
 // Other village isolated; return and remove B, draft retained.
 await site.getByRole('button',{name:'Quay lại',exact:true}).click();await site.locator('[data-card-id="luc-binh"]').click();await site.getByRole('button',{name:'Khám phá câu chuyện'}).click();await site.getByText('Chưa có bài viết được công bố tại thôn này.',{exact:true}).waitFor();await site.getByRole('button',{name:'Quay lại',exact:true}).click();
 await site.locator('[data-card-id="deo-giang"]').click();await site.getByRole('button',{name:'Khám phá câu chuyện'}).click();await site.locator('.va-post-card').getByText('Câu chuyện B',{exact:true}).waitFor();
 await admin.getByRole('button',{name:'Gỡ công bố',exact:true}).click();await admin.getByText('Đã gỡ bài khỏi trang công khai.',{exact:true}).waitFor();await site.locator('.va-post-card').getByText('Câu chuyện B',{exact:true}).waitFor({state:'detached'});assert(await admin.getByRole('button',{name:'Công bố bài viết',exact:true}).isVisible());
 const state=await admin.evaluate(()=>JSON.parse(localStorage.getItem('ivhxh.preview.village-articles.v1')));const aId=Object.keys(state['deo-giang'].published)[0];await site.goto(base+'#thon=deo-giang&bai='+aId);await site.locator('.va-reader-title').getByText('Câu chuyện A',{exact:true}).waitFor();
 // All five topics have independent article scopes and public entry points.
 await site.getByRole('button',{name:'Quay lại',exact:true}).click();
 for(const [topic,category] of [['heritage','Bản sắc & di sản'],['people','Con người & gương sáng'],['journey','Điểm đến & trải nghiệm'],['day','Lễ hội & sự kiện'],['festival','Lễ hội & sự kiện']]){
   await admin.getByLabel('Chọn thôn hoặc chuyên mục').selectOption(topic);
   await admin.getByRole('button',{name:'+ Thêm bài viết',exact:true}).click();
   await admin.getByLabel('Tiêu đề bài viết').fill('Bài chuyên mục '+topic);
   await admin.getByLabel('Danh mục bài viết').selectOption(category);
   await admin.getByLabel('Nội dung bài viết').fill('Nội dung '+topic);
   await admin.getByRole('button',{name:'Lưu nháp bài viết',exact:true}).click();
   await admin.getByText('Đã lưu bản nháp bài viết.',{exact:true}).waitFor();
   await site.locator('[data-card-id="'+topic+'"] button').click();
   await site.getByText('Chưa có bài viết được công bố tại chuyên mục này.',{exact:true}).waitFor();
   await admin.getByRole('button',{name:'Công bố bài viết',exact:true}).click();
   await admin.getByText('Đã công bố bài viết.',{exact:true}).waitFor();
   await site.locator('.va-post-card').getByText('Bài chuyên mục '+topic,{exact:true}).waitFor();
   assert.equal(await site.locator('.va-post-card').count(),1);
   await site.getByRole('button',{name:'Quay lại',exact:true}).click();
 }
 const topicState=await admin.evaluate(()=>JSON.parse(localStorage.getItem('ivhxh.preview.village-articles.v1')));
 const topicId=Object.keys(topicState.heritage.published)[0];
 await site.goto(base+'#chuyen-muc=heritage&bai='+topicId);
 await site.locator('.va-reader-title').getByText('Bài chuyên mục heritage',{exact:true}).waitFor();
 await site.getByRole('button',{name:'Quay lại',exact:true}).click();
 await site.locator('[data-card-id="deo-giang"]').click();
 await site.getByRole('button',{name:'Khám phá câu chuyện'}).click();
 assert.equal(await site.locator('.va-post-card').count(),1);
 await site.locator('.va-post-card').getByText('Câu chuyện A',{exact:true}).waitFor();
 await site.setViewportSize({width:390,height:844});assert(await site.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
 assert.deepEqual(errors,[]);console.log('PASS independent article drafts, publish, edit isolation, categories/search, withdrawal, village isolation, deep link, mobile and safe text');await browser.close();
})().catch(e=>{console.error(e);process.exit(1)})
