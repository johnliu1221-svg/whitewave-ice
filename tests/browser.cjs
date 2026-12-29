"use strict";
const assert=require('node:assert/strict'),{chromium}=require('playwright'),path=require('node:path'),{pathToFileURL}=require('node:url');
const {paths}=require('./paths.js'),T=require('../reference/trade.js');
const root=path.resolve(__dirname,'..'),capture=process.argv.includes('--capture');
const errors=[],requests=[],counts={keyboard:0,mouse:0,touch:0};
let chrome,checked=0;
async function screen(file,width,height,touch=false){
 const page=await chrome.newPage({viewport:{width,height},deviceScaleFactor:1,offline:true,hasTouch:touch});
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});page.on('pageerror',e=>errors.push(e.message));
 page.on('request',r=>{if(/^(https?|wss?):/.test(r.url()))requests.push(r.url())});
 await page.goto(pathToFileURL(path.join(root,file)).href);
 if(!file.startsWith('tests/')){
   await page.waitForSelector('canvas[data-loaded="true"]',{timeout:8000});
   assert.equal(await page.evaluate(()=>cc.ENGINE_VERSION),'Cocos2d-JS v3.12');
   assert(await page.evaluate(()=>cc.director.getRunningScene().getChildren()[0].getChildren().length>=70));
 }
 await bounds(page);return page;
}
async function bounds(page){
 const ok=await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&[...document.querySelectorAll('button,select')].filter(e=>e.offsetWidth).every(e=>e.getBoundingClientRect().right<=innerWidth+1));
 assert(ok,'unexpected horizontal overflow');
}
async function snap(p,name){
 if(!capture)return;
 await p.waitForFunction(()=>{const group=cc.director.getRunningScene().getChildren()[0];return group.sailing===0},{},{timeout:5500});
 await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
 await p.screenshot({path:path.join(root,'evidence',name+'.png'),fullPage:!(await p.locator('dialog[open]').count())});
}
const read=page=>page.evaluate(()=>window.readIce());
async function key(p,k){await p.keyboard.press(k);counts.keyboard++}
async function hit(p,k,touch=false){const el=p.locator('#'+k);if(touch){await el.tap({timeout:4000});counts.touch++}else{await el.click({timeout:4000});counts.mouse++}}
async function point(p,x,y){
 const box=await p.locator('canvas').boundingBox();await p.mouse.click(box.x+x/1120*box.width,box.y+y/566*box.height);counts.mouse++;
}
async function state(p,expected){
 const x=await read(p);assert.deepEqual(x.state,expected.state);assert.deepEqual(x.rows,expected.rows);
 assert.equal(await p.locator('#cash').textContent(),String(x.state.cash));assert.equal(await p.locator('#due').textContent(),String(x.state.due));
 assert.equal(await p.locator('#sails').textContent(),String(x.state.sails));checked++;
}
async function command(p,t,method){
 const click=(id,k)=>method==='keyboard'?key(p,k):hit(p,id,method==='touch');
 const pre=await read(p);
 if(pre.plan.fit!==t.fit)await click(t.fit,t.fit==='press'?'1':'2');
 for(let i=0;i<t.make;i++)await click('makeUp','w');
 for(let i=0;i<t.market;i++)await click('sellUp','d');
 if(t.ferry)await click('ship','f');
 const ready=await read(p);assert.deepEqual(ready.plan,t);assert(ready.offer.ok,ready.offer.reason);
 assert.deepEqual(ready.state,pre.state);assert.deepEqual(ready.rows,pre.rows);
 return ()=>click('advance','Enter');
}
async function route(p,id,how,stops={}){
 const steps=paths[id].steps;
 for(let i=0;i<steps.length;i++){
   const push=await command(p,steps[i],how);
   if(stops['pre'+i])await snap(p,stops['pre'+i]);
   await push();await state(p,T.replay(steps.slice(0,i+1)));
   if(stops['post'+i])await snap(p,stops['post'+i]);
 }
 assert.equal(await p.locator('#dialog').getAttribute('data-kind'),'result');
 assert.equal((await read(p)).state.mode,paths[id].mode);
 await bounds(p);
}
async function opening(){
 const t=await screen('starter/index.html',1280,820);
 for(let day=1;day<=8;day++){
   await key(t,String(day));await t.waitForSelector('canvas[data-scene="'+day+'"]');
   assert((await t.locator('#numbers').textContent()).includes('第 '+day+' 天'));
   if(day===8)await snap(t,'01-starter');
 }
 for(const [x,y,label] of [[210,199,'厂房'],[65,357,'鱼市'],[831,423,'渡轮']]){
   await point(t,x,y);assert((await t.locator('#zone').textContent()).includes(label))
 }
 assert.equal(await t.evaluate(()=>typeof window.Trade),'undefined');await t.close();
 const p=await screen('reference/index.html',1366,768);await state(p,T.replay([]));
 await snap(p,'02-opening');await hit(p,'guide');await snap(p,'03-guide');
 const untouched=await read(p);await key(p,'w');assert.deepEqual(await read(p),untouched);
 await key(p,'Escape');
 await point(p,893,391);assert((await read(p)).plan.ferry);
 assert(await p.locator('#advance').isDisabled());await key(p,'Enter');await state(p,T.replay([]));
 await point(p,186,249);await point(p,65,346);
 assert.deepEqual((await read(p)).plan,{make:1,market:1,ferry:true,fit:'none'});
 await key(p,'w');await key(p,'d');assert.equal((await read(p)).plan.make,2);
 await key(p,'f');assert(!(await read(p)).plan.ferry);await key(p,'Escape');
 await hit(p,'press');for(let i=0;i<6;i++)await hit(p,'makeUp');
 await hit(p,'liner');const v=await read(p);assert.equal(v.plan.fit,'liner');assert.equal(v.plan.make,4);
 await hit(p,'press');await hit(p,'ship');assert(!(await read(p)).offer.ok);
 await snap(p,'04-no-credit');
 const same=await read(p);
 await p.setViewportSize({width:1024,height:740});await bounds(p);
 await p.evaluate(()=>window.dispatchEvent(new Event('blur')));
 assert.deepEqual(await read(p),same);await hit(p,'clear');await state(p,T.replay([]));
 await hit(p,'reset');await hit(p,'x');await state(p,T.replay([]));await p.close();
 console.log('B1 eight starter scenes, port hit areas, focus, preview, invalid payment, resize, dialog, blur OK');
}
async function branch(){
 const p=await screen('reference/index.html',1366,768);
 await route(p,'floor','keyboard',{pre0:'05-fit',post1:'06-rain',post2:'07-heat',pre7:'08-last',post7:'09-boundary'});
 const end=await read(p);await key(p,'w');assert.deepEqual(await read(p),end);
 await hit(p,'x');await key(p,'z');await state(p,T.replay(paths.floor.steps.slice(0,7)));
 await key(p,'x');await state(p,T.replay(paths.floor.steps));await hit(p,'x');await key(p,'z');
 await key(p,'w');assert.deepEqual((await read(p)).plan,paths.extra.steps[7]);
 await key(p,'Enter');await state(p,T.replay(paths.extra.steps));await snap(p,'10-extra');
 await hit(p,'x');await key(p,'x');await state(p,T.replay(paths.extra.steps));
 await key(p,'z');await key(p,'d');await key(p,'d');await key(p,'Enter');await state(p,T.replay(paths.tide.steps));
 await p.getByRole('button',{name:'查看账本'}).click();
 assert.equal(await p.locator('details').count(),8);await p.locator('summary').nth(2).click();await snap(p,'11-ledger');
 await hit(p,'x');await key(p,'z');await key(p,'z');await key(p,'Escape');await key(p,'Enter');
 assert.equal((await read(p)).history.length,7);await key(p,'x');assert.equal((await read(p)).cursor,7);
 await hit(p,'reset');await p.getByRole('button',{name:'确认重开'}).click();await state(p,T.replay([]));assert.equal((await read(p)).history.length,0);
 await p.keyboard.down('Enter');await p.keyboard.down('Enter');await p.keyboard.up('Enter');counts.keyboard++;
 assert.equal((await read(p)).cursor,1);await p.close();
 console.log('B2 keyboard fork 105 / 101 / 115, old future truncated, ledger, reset and repeated Enter OK')
}
async function main(){
 chrome=await chromium.launch({channel:'chrome',headless:true});
 try{
  console.log('Chrome',chrome.version(),'Playwright',require('playwright/package.json').version);
  await opening();await branch();
  for(const [id,method,w,h,stops] of [
    ['tide','mouse',1440,900,{pre6:'12-ship',post7:'13-optimum'}],
    ['basic','touch',390,844,{pre1:'14-touch',post7:'15-touch-win'}],
    ['frozen','mouse',1024,768,{post0:'16-closed'}],
    ['cash','keyboard',1280,800,{post7:'17-missed'}],
    ['greedy','keyboard',1280,800,{}],['power','keyboard',1280,800,{}],['one','keyboard',1280,800,{}]
  ]){
    const p=await screen('reference/index.html',w,h,method==='touch');await route(p,id,method,stops);await p.close();
    console.log('B3',method,id,paths[id].mode,paths[id].cash,paths[id].sails);
  }
  assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
  console.log('State and ledger checks',checked,'offline, no page errors or external requests.');
 }finally{await chrome.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
