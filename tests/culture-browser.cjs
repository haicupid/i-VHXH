const {chromium}=require('playwright');const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 const ctx=await browser.newContext({viewport:{width:1440,height:1000}});
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
 const base='http://127.0.0.1:8765/';
 await page.goto(base+'quan-tri/');
 await page.getByRole('button',{name:'Văn hóa số 3.0',exact:true}).click();
 await page.getByLabel('Bật trang chủ văn hóa 3.0').check();await page.getByRole('combobox',{name:'Bố cục khám phá thôn'}).selectOption('classic');
 for(const [name,scheme,surface] of [['Dark Glass','dark','glass'],['Gương tối','dark','mirror'],['Sáng truyền thống','light','solid'],['Light Glass','light','glass'],['Xanh đen','dark','solid'],['Gương sáng','light','mirror']]){
  await page.getByRole('button',{name,exact:true}).click();
  assert.equal(await page.locator('.culture3').getAttribute('data-scheme'),scheme);
  assert.equal(await page.locator('.culture3').getAttribute('data-surface'),surface);
 }

 await page.getByText('Tùy chỉnh màu sắc',{exact:true}).click();
 for(const [label,color] of [['Màu khối 1','#d6e9f0'],['Màu nền / lớp phủ banner','#521d38'],['Chữ tiêu đề banner','#ffcc88'],['Chữ mô tả banner','#ade3ff'],['Màu phủ ảnh ô thôn','#214d36'],['Tên thôn có ảnh nền','#ffe7a0']])await page.getByLabel(label,{exact:true}).fill(color);
 await page.getByText('Banner và nội dung chữ',{exact:true}).click();
 await page.getByLabel('Tiêu đề chính',{exact:true}).fill('Kiểm thử Phủ Thông 2027');
 await page.getByText('Giao diện từng thôn',{exact:true}).click();
 await page.getByLabel('Dòng giới thiệu dưới tên thôn').fill('Ảnh nền kiểm thử');
 // Actual local-image compression path (fixture only; config.js is null).
 await page.getByLabel('Ảnh nền toàn bộ ô thôn',{exact:true}).setInputFiles('assets/img/hero.webp');
 await page.locator('.c3-village.has-photo').waitFor();
 assert.equal(await page.locator('.c3-village.has-photo .c3-village-icon svg').count(),1);
 const appearance=async (p)=>p.locator('.culture3').evaluate(el=>{
 const css=(selector,pseudo)=>getComputedStyle(el.querySelector(selector),pseudo);
 return {scheme:el.dataset.scheme,surface:el.dataset.surface,title:css('.c3-hero h1').color,description:css('.c3-hero p').color,banner:css('.c3-hero').backgroundColor,overlay:css('.c3-hero','::before').backgroundImage,photoName:css('.has-photo strong').color,photoOverlay:css('.has-photo','::after').backgroundImage,photoReflection:css('.has-photo','::before').backgroundImage,card:css('.c3-village:not(.has-photo)').backgroundImage};
 });
 const live=await appearance(page);
 assert.equal(live.scheme,'light');assert.equal(live.surface,'mirror');
 assert.equal(live.title,'rgb(255, 204, 136)');assert.equal(live.description,'rgb(173, 227, 255)');assert.equal(live.banner,'rgb(82, 29, 56)');
 assert.equal(live.photoName,'rgb(255, 231, 160)');assert.notEqual(live.photoReflection,'none');assert.notEqual(live.photoOverlay,'none');assert.notEqual(live.overlay,'none');assert.notEqual(live.card,'none');
 await page.getByRole('button',{name:'Lưu bản nháp',exact:true}).click();
 await page.getByText('Đã lưu bản nháp.',{exact:true}).waitFor();
 const publicPage=await ctx.newPage();publicPage.on('pageerror',e=>errors.push(e.message));await publicPage.goto(base);
 await publicPage.getByText('i-PAGD',{exact:true}).first().waitFor();assert.equal(await publicPage.locator('.culture3').count(),0);
 await page.getByRole('button',{name:'Công bố',exact:true}).click();await page.getByText('Đã công bố website.',{exact:true}).waitFor();
 await publicPage.evaluate(()=>localStorage.setItem('ivhxh.theme','dark'));
 await publicPage.reload();await publicPage.locator('.culture3 .c3-hero h1').waitFor();
 assert.equal(await publicPage.evaluate(()=>document.documentElement.dataset.theme),'light');
 const published=await appearance(publicPage);for(const k of ['scheme','surface','title','description','banner','photoName','photoOverlay','photoReflection','card'])assert.equal(published[k],live[k],k);assert.notEqual(published.overlay,'none');
 await publicPage.locator('#theme').selectOption('dark');
 const switched=await appearance(publicPage);assert.equal(switched.scheme,'dark');assert.equal(switched.title,live.title);assert.equal(switched.banner,live.banner);assert.equal(switched.photoName,live.photoName);
 await publicPage.reload();await publicPage.locator('.culture3 .c3-hero h1').waitFor();assert.equal((await appearance(publicPage)).scheme,'dark');
 await publicPage.locator('#theme').selectOption('light');
 assert.match(await publicPage.locator('.culture3 .c3-hero h1').innerText(),/Kiểm thử Phủ Thông 2027/);
 assert.equal(await publicPage.locator('.culture3').getAttribute('data-scheme'),'light');
 assert.equal(await publicPage.locator('.c3-village').count(),11);
 assert.equal(await publicPage.locator('.c3-village.has-photo img').count(),1);
 assert.equal(await publicPage.locator('.c3-village.has-photo .c3-village-icon svg').count(),1);
 await publicPage.getByRole('button',{name:'Đèo Giàng Ảnh nền kiểm thử'}).click();assert.equal(await publicPage.locator('dialog a[href*="i-tcvh"]').count(),0);assert(await publicPage.locator('dialog.c3-village-article').isVisible());await publicPage.getByRole('button',{name:'Quay lại'}).click();
 await publicPage.getByRole('button',{name:'Ứng dụng công vụ'}).click();assert(await publicPage.getByText('i-PAGD',{exact:true}).first().isVisible());assert(await publicPage.getByText('i-TCVH',{exact:true}).first().isVisible());
 await publicPage.getByRole('button',{name:'Khám phá văn hóa'}).click();
 await publicPage.setViewportSize({width:390,height:844});const width=await publicPage.evaluate(()=>({scroll:document.documentElement.scrollWidth,width:innerWidth}));assert(width.scroll<=width.width+2,JSON.stringify(width));
 await publicPage.screenshot({path:'cms-culture-mobile-test.png',fullPage:true});
 assert.deepEqual(errors,[]);console.log('Culture 3.0 integration, local image, draft isolation, publish, links, 11 villages, legacy apps, mobile: PASS');await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
