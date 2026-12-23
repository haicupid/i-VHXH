const {chromium}=require('playwright');const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});const ctx=await browser.newContext({viewport:{width:1440,height:1000}});const admin=await ctx.newPage();const errors=[];admin.on('pageerror',e=>errors.push(e.message));admin.on('dialog',d=>d.accept());
 const base='http://127.0.0.1:8765/';await admin.goto(base+'quan-tri/');await admin.getByRole('button',{name:'Văn hóa số 3.0',exact:true}).click();await admin.getByLabel('Bật trang chủ văn hóa 3.0').check();await admin.getByRole('combobox',{name:'Bố cục khám phá thôn'}).selectOption('classic');await admin.getByRole('button',{name:'Gương sáng',exact:true}).click();
 await admin.getByText('Giao diện từng thôn',{exact:true}).click();
 const villageEditor=admin.locator('details').filter({has:admin.getByText('Giao diện từng thôn',{exact:true})});
 await villageEditor.getByLabel('Tiêu đề hiển thị ô thôn').fill('Đèo Giàng · thử');
 await villageEditor.getByLabel('Dòng giới thiệu dưới tên thôn').fill('Dòng riêng');
 await villageEditor.getByLabel('Cỡ chữ tiêu đề ô (px)').fill('24');
 await villageEditor.getByLabel('Màu tiêu đề ô',{exact:true}).fill('#eac020');
 await villageEditor.getByLabel('Màu chữ mô tả ô',{exact:true}).fill('#ccecff');
 await villageEditor.getByLabel('Hiệu ứng riêng của ô').selectOption('glass');
 await villageEditor.getByLabel('Hiệu ứng khi rê chuột').selectOption('glow');
 await villageEditor.getByLabel('Ảnh nền toàn bộ ô thôn').setInputFiles('assets/img/hero.webp');
 await admin.locator('[data-card-id="deo-giang"].has-photo').waitFor();
 await villageEditor.getByRole('button',{name:'Áp dụng kiểu cho cả nhóm'}).click();
 assert.equal(await admin.locator('[data-card-id="chien-thang"]').getAttribute('data-card-effect'),'glass');
 assert.equal(await admin.locator('[data-card-id="chien-thang"] img').count(),0);
 assert.match(await admin.locator('[data-card-id="chien-thang"]').innerText(),/Chiến Thắng/);
 await admin.getByText('Giao diện từng ô văn hóa & sự kiện',{exact:true}).click();
 const storyEditor=admin.locator('details').filter({has:admin.getByText('Giao diện từng ô văn hóa & sự kiện',{exact:true})});
 await storyEditor.getByLabel('Chọn ô nội dung').selectOption('people');
 await storyEditor.getByLabel('Tiêu đề ô',{exact:true}).fill('Gương sáng Phủ Thông thử');
 await storyEditor.getByLabel('Nhãn nhỏ trên ô').fill('Gương sáng');
 await storyEditor.getByLabel('Nội dung mô tả ô').fill('Mô tả riêng');
 await storyEditor.getByLabel('Chữ trên nút').fill('Đọc ngay');
 await storyEditor.getByLabel('Nội dung khi mở ô (bỏ trống dùng nội dung gốc)').fill('Nội dung chi tiết thử');
 await storyEditor.getByLabel('Cỡ chữ tiêu đề ô (px)').fill('30');
 await storyEditor.getByLabel('Màu tiêu đề ô',{exact:true}).fill('#fff2bb');
 await storyEditor.getByLabel('Hiệu ứng riêng của ô').selectOption('mirror');
 await storyEditor.getByLabel('Tải ảnh nền ô').setInputFiles('assets/img/hero.webp');
 await admin.locator('[data-card-id="people"].has-photo').waitFor();
 const inspect=(page,id)=>page.locator('[data-card-id="'+id+'"]').evaluate(el=>({effect:el.dataset.cardEffect,title:el.querySelector('strong,h3').textContent,size:getComputedStyle(el.querySelector('strong,h3')).fontSize,color:getComputedStyle(el.querySelector('strong,h3')).color,img:!!el.querySelector('img'),hover:el.dataset.cardHover,reflection:getComputedStyle(el,'::before').backgroundImage}));
 const before=await inspect(admin,'deo-giang');assert.equal(before.title,'Đèo Giàng · thử');assert.equal(before.color,'rgb(234, 192, 32)');assert.equal(before.size,'24px');assert.equal(before.effect,'glass');assert.equal(before.hover,'glow');
 const beforeStory=await inspect(admin,'people');assert.equal(beforeStory.title,'Gương sáng Phủ Thông thử');assert.equal(beforeStory.color,'rgb(255, 242, 187)');assert.equal(beforeStory.effect,'mirror');assert.equal(beforeStory.img,true);
 // Save draft must remain private.
 await admin.getByRole('button',{name:'Lưu bản nháp',exact:true}).click();await admin.getByText('Đã lưu bản nháp.',{exact:true}).waitFor();const site=await ctx.newPage();site.on('pageerror',e=>errors.push(e.message));await site.goto(base);assert.equal(await site.locator('.culture3').count(),0);
 await admin.getByRole('button',{name:'Công bố',exact:true}).click();await admin.getByText('Đã công bố website.',{exact:true}).waitFor();await site.reload();await site.locator('[data-card-id="people"]').waitFor();
 assert.deepEqual(await inspect(site,'deo-giang'),before);const publishedStory=await inspect(site,'people');for(const k of ['title','color','effect','img','reflection'])assert.equal(publishedStory[k],beforeStory[k],k);assert.equal(publishedStory.size,'30px');
 await site.locator('[data-card-id="people"]').getByRole('button',{name:'Đọc ngay'}).click();assert(await site.getByText('Nội dung chi tiết thử',{exact:true}).isVisible());await site.getByRole('button',{name:'Quay lại'}).click();
 await site.locator('[data-card-id="deo-giang"]').click();assert(await site.locator('dialog h2').getByText('Đèo Giàng',{exact:true}).isVisible());await site.getByRole('button',{name:'Quay lại'}).click();
 await site.setViewportSize({width:390,height:844});const width=await site.evaluate(()=>({scroll:document.documentElement.scrollWidth,width:innerWidth}));assert(width.scroll<=width.width+2,JSON.stringify(width));await site.screenshot({path:'cms-culture-cards-mobile-test.png',fullPage:true});
 assert.deepEqual(errors,[]);console.log('PASS village/story content, individual typography/color/photo/effect, group style-only application, draft/public, canonical village dialog, mobile');await browser.close()
})().catch(e=>{console.error(e);process.exit(1)})
