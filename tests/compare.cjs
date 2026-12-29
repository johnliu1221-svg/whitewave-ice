"use strict";
const {chromium}=require('playwright'),path=require('node:path'),{pathToFileURL}=require('node:url'),a=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),capture=process.argv.includes('--capture');
const {paths}=require('./paths.js'),R=require('../reference/trade.js');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  for(const width of [1366,390]){
    const page=await browser.newPage({viewport:{width,height:width>400?850:844},offline:true});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
    await page.goto(pathToFileURL(path.join(root,'tests/compare.html')).href);
    const text=q=>page.locator(q).textContent();
    a((await text('#left')).includes('105 贝'));a((await text('#right')).includes('101 贝'));
    a((await text('#delta')).includes('少 4 贝'));
    const snap=async()=>{if(capture)await page.screenshot({fullPage:true,path:path.join(root,'evidence',(width>400?'18':'19')+'-compare-'+width+'.png')})};await snap();
    await page.selectOption('#newmarket','2');a((await text('#right')).includes('115 贝'));await page.click('#align');
    a.equal(await text('#left'),await text('#right'));
    let turns=0,choices=0,bad=0;
    for(const [id,item] of Object.entries(paths)){
      await page.selectOption('#route',id);
      const rows=R.replay(item.steps).rows;
      for(const [j,r] of rows.entries()){
        await page.locator('#days button').nth(j).click();
        a((await text('#left')).includes('收工 '+r.after.cash+' 贝'));
        a.equal(await text('#left'),await text('#right'));
        const values=await page.evaluate(()=>{
          // Exercise all visible selectors through their change events, without setting game state.
          const get=k=>document.getElementById(k),select=k=>get('new'+k);
          const out=[];const target=get('right');
          for(let f=0;f<3;f++)for(let k=0;k<=1;k++)for(let m=0;m<=6;m++)for(let u=0;u<=4;u++){
            select('make').selectedIndex=m;select('market').selectedIndex=u;select('fit').selectedIndex=f;select('ferry').selectedIndex=k;
            select('make').dispatchEvent(new Event('change',{bubbles:true}));
            out.push([m,u,f,k,target.dataset.result,target.dataset.cash]);
          }
          return out
        });
        a.equal(values.length,210);turns++;
        for(const [make,market,fit,ferry,mode,cash] of values){
          const o=R.preview(r.before,{make,market,fit:['none','press','liner'][fit],ferry:!!ferry});
          a.equal(mode,o.next?.mode||'invalid');a.equal(cash,o.ok?String(o.next.cash):'');choices++;if(!o.ok)bad++;
        }
        a(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
      }
    }
    await page.click('#fork');a((await text('#delta')).includes('少 4 贝'));
    a.deepEqual(errors,[]);a.equal(turns,65);
    console.log('Width',width,'paths',Object.keys(paths).length,'prefixes',turns,'plans',choices,'invalid',bad,'offline OK');
    await page.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
