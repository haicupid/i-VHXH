import assert from 'node:assert/strict';
import {defaultSite,validateSite,publicSite} from '../assets/cms-model.js';
import {defaultCulture,validateCulture,publicCulture,cultureImage,VILLAGES,cultureForScheme,restorePreviousAppearance} from '../assets/culture-model.js';
const initial=defaultSite();
assert.deepEqual(validateSite(initial),initial);
assert.equal(validateSite(initial).design.culture3,undefined);
const next=structuredClone(initial), c=defaultCulture();
c.enabled=true;c.scheme='light';c.surface='mirror';c.hero.title='Phủ Thông 2027';c.villages['deo-giang']={caption:'Ảnh đã xác minh',image:'https://example.org/valid.jpg'};
next.design.culture3=c;
assert.equal(validateSite(next).design.culture3.villages['deo-giang'].image,'https://example.org/valid.jpg');
assert.equal(publicSite(next).design.culture3.scheme,'light');
assert.deepEqual(Object.keys(validateCulture(c).villages),VILLAGES.map(([id])=>id));
assert.equal(publicSite(next).pages.length,initial.pages.length);
assert.deepEqual(publicSite(next).menus,initial.menus);
const bad=structuredClone(c);bad.villages['deo-giang'].image='javascript:alert(1)';assert.throws(()=>validateCulture(bad));
assert.equal(cultureImage('data:image/svg+xml;base64,AA=='),'');
assert.equal(cultureImage('data:image/jpeg;base64,'+'A'.repeat(28001)),'');
assert.equal(cultureImage('data:image/jpeg;base64,AAAA'),'data:image/jpeg;base64,AAAA');
const broken=structuredClone(c);broken.sections[0].visible=false;assert.throws(()=>validateCulture(broken));
const dup=structuredClone(c);dup.sections[1].id='hero';assert.throws(()=>validateCulture(dup));
const hidden=structuredClone(c);hidden.sections.find(v=>v.id==='villages').visible=false;assert.equal(publicCulture(hidden).villages['deo-giang'].image,'');assert.equal(hidden.villages['deo-giang'].image,'https://example.org/valid.jpg');
const disabled=structuredClone(next);disabled.design.culture3.enabled=false;assert.equal(publicSite(disabled).design.culture3,undefined);assert.equal(validateSite(disabled).design.culture3.hero.title,c.hero.title);
assert.deepEqual(validateSite(next).brand,initial.brand);assert.equal(validateSite(next).schemaVersion,2);
console.log('PASS culture CMS schema: backward compatibility, fixed village IDs, publish redaction, valid photos, unsafe URL / SVG / oversized image rejection, rollback, legacy content preserved');

const old=structuredClone(c);for(const k of ['heroBg','heroText','heroAccent','photoTint','photoText'])delete old.colors[k];
assert.equal(validateCulture(old).colors.heroBg,'#081a2e');
const custom=validateCulture(c);custom.colors.heroBg='#800020';custom.colors.title='#ffaabb';
const alternate=cultureForScheme(custom,'dark');assert.equal(alternate.colors.heroBg,'#800020');assert.equal(alternate.colors.title,'#ffaabb');assert.equal(alternate.scheme,'dark');
assert.throws(()=>validateCulture({...custom,colors:{...custom.colors,heroBg:'red;'}}));
console.log('PASS old color config migration and custom palette priority');
const individual=structuredClone(next);
individual.design.culture3.cardOverrides={'deo-giang':{title:'Đèo Giàng · văn hóa',titleSize:22,titleColor:'#ffe7a0',effect:'mirror',shade:60},heritage:{title:'Di sản Phủ Thông',body:'Nội dung kiểm thử',image:'https://example.org/image.jpg',hover:'lift',borderColor:'#123456'}};
assert.deepEqual(validateSite(individual).design.culture3.cardOverrides,individual.design.culture3.cardOverrides);
assert.equal(publicSite(individual).design.culture3.cardOverrides.heritage.title,'Di sản Phủ Thông');
const hideCard=structuredClone(individual);hideCard.design.culture3.sections.find(x=>x.id==='stories').visible=false;assert.equal(publicSite(hideCard).design.culture3.cardOverrides.heritage,undefined);
assert.equal(publicSite(hideCard).design.culture3.cardOverrides['deo-giang'].title,'Đèo Giàng · văn hóa');
for(const bad of [{titleSize:90},{titleColor:'red;'},{effect:'script'},{image:'javascript:alert(1)'}]){const broken=structuredClone(individual);broken.design.culture3.cardOverrides.heritage=bad;assert.throws(()=>validateSite(broken));}
console.log('PASS per-card schema, hidden-section redaction, style validation');

const previous=defaultCulture();delete previous.layout;previous.enabled=true;previous.scheme='light';previous.colors={...previous.colors,bg:'#aaddff',title:'#ffaa77'};previous.hero.title='Banner đã lưu';previous.villages['deo-giang'].image='https://example.org/image.jpg';previous.cardOverrides={'deo-giang':{title:'Đèo Giàng · riêng',titleColor:'#ffe7a0'}};
const migrated=validateCulture(previous);assert.equal(migrated.layout,'noir');assert.equal(migrated.scheme,'dark');assert.equal(migrated.colors.bg,'#0c1b29');assert.equal(migrated.hero.title,'Banner đã lưu');assert.deepEqual(migrated.villages,previous.villages);assert.deepEqual(migrated.cardOverrides,previous.cardOverrides);assert.equal(migrated.previousAppearance.colors.bg,'#aaddff');assert.deepEqual(validateCulture(migrated),migrated);assert.equal(publicCulture(migrated).previousAppearance,undefined);
assert(restorePreviousAppearance(migrated));assert.equal(migrated.layout,'classic');assert.equal(migrated.scheme,'light');assert.equal(migrated.colors.bg,'#aaddff');assert.equal(migrated.hero.title,'Banner đã lưu');assert.deepEqual(migrated.cardOverrides,previous.cardOverrides);
console.log('PASS Noir legacy migration, previous style restoration, unchanged content and identities');
{
 const {defaultCulture,validateCulture,publicCulture}=await import('../assets/culture-model.js');
 const c=defaultCulture();c.enabled=true;c.villages['luc-binh'].intro='  Giới thiệu thử  ';c.villages['luc-binh'].heritage='Văn hóa thử';c.villages['luc-binh'].community='';
 const checked=validateCulture(c);assert.equal(checked.villages['luc-binh'].intro,'Giới thiệu thử');assert.equal(checked.villages['luc-binh'].community,undefined);assert.equal(publicCulture(checked).villages['luc-binh'].heritage,'Văn hóa thử');
 checked.sections.find(x=>x.id==='villages').visible=false;assert.equal(publicCulture(checked).villages['luc-binh'].heritage,undefined);
 c.villages['luc-binh'].intro='x'.repeat(551);assert.throws(()=>validateCulture(c));console.log('PASS editorial village stories, compatibility, length and hidden section redaction');
}
