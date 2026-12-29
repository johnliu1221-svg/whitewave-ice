"use strict";
// A second implementation using individual ice tokens and a ledger. No constants imported from the game.
const assert=require('node:assert/strict'),R=require('../reference/trade.js');
const calendar=[[1,2,3,5,3,23],[1,4,2,8,4,30],[0,2,3,4,2,15],[3,7,4,9,5,42],[0,3,2,6,3,21],[1,2,1,4,4,24],[3,6,4,9,5,39],[2,4,3,7,4,33]];
const start={day:1,cash:32,due:0,whole:2,chips:1,press:false,liner:false,sails:0,mode:'open'};
function audit(s,p){
 const [heat,tariff,maxSold,sellPrice,cargo,voucher]=calendar[s.day-1],end=s.day===8;
 const fitCost={none:0,press:17,liner:12}[p.fit];
 if(s[p.fit]||p.market>maxSold)return null;
 const cap=s.press||p.fit==='press'?6:4;
 if(p.make>cap)return null;
 const ledger=[-5,-fitCost];
 for(let i=0;i<p.make;i++)ledger.push(-tariff);
 if(p.ferry)ledger.push(-3);
 const out=-ledger.reduce((x,y)=>x+y,0);
 if(s.cash<out)return null;
 const stock=Array(s.chips).fill('chip').concat(Array(s.whole+p.make).fill('block'));
 if(p.ferry)for(let i=0;i<cargo;i++)if(stock.pop()!=='block')return null;
 let usedChips=0;
 for(let i=0;i<p.market;i++){
   const ice=stock.shift();if(!ice)return null;
   if(ice==='chip')usedChips++;
   ledger.push(sellPrice)
 }
 const invoice=p.ferry?voucher:0;
 const net=ledger.reduce((x,y)=>x+y,0)+invoice;
 ledger.push(s.due);if(end)ledger.push(invoice);
 const cash=ledger.reduce((x,y)=>x+y,s.cash),sails=p.ferry?s.sails+1:s.sails;
 let expired=0,melted=0,scrap=0,whole=0,chips=0;
 const liner=s.liner||p.fit==='liner',press=s.press||p.fit==='press';
 let protection=liner?2:0,loss=heat;
 while(loss>0&&protection>0){loss--;protection--}
 for(const ice of stock){
   if(ice==='chip')expired++;
   else if(end)scrap++;
   else if(loss){melted++;loss--}
   else if(whole+chips===6)scrap++;
   else if(liner&&whole<2)whole++;
   else chips++;
 }
 let mode='open';
 if(end){mode='won';if(cash<105)mode='short';if(sails<6)mode='missed'}
 else if(cash<=4)mode='closed';
 return {next:{day:end?8:s.day+1,cash,due:end?0:invoice,whole,chips,press,liner,sails,mode},
  line:{cap,power:p.make*tariff,costFit:fitCost,rent:5,dispatch:p.ferry?3:0,out,supply:s.whole+p.make,
   need:p.ferry?cargo:0,receipt:p.market*sellPrice,invoice,left:stock.length-expired,expired,usedChips,
   closing:cash,sails,melted,kept:whole+chips,scrap,waste:expired+melted+scrap,net}};
}
const key=s=>[s.whole,s.chips,+s.press,+s.liner,s.sails,s.due].join('/');
const code=p=>String(p.make)+p.market+(p.ferry?'F':'-')+p.fit[0];
assert.deepEqual(R.open(),start);
let front=new Map([[key(start),{s:start,path:''}]]),counts=[],valid=0,invalid=0,dominated=0,closed=0,melts=0,excess=0;
const records=Array(9).fill(-1),byKit=Array(4).fill(-1);let winner='';
for(let d=1;d<=8;d++){
 const next=new Map();
 counts.push(front.size);
 for(const {s,path} of front.values()){
  const offered=new Set();
  for(let make=0;make<=6;make++)for(let market=0;market<=4;market++)
  for(const fit of ['none','press','liner'])for(const ferry of [true,false]){
    const p={make,market,ferry,fit};
    const a=audit(s,p),b=R.preview(s,p);
    if(!a){invalid++;assert(!b.ok&&!b.next&&b.reason);continue}
    valid++;offered.add(code(p));assert(b.ok);assert.deepEqual(a.next,b.next);assert.deepEqual(a.line,b.line);
    const n=a.next,k=key(n);
    if(a.line.melted)melts++;if(a.line.scrap&&d!==8)excess++;
    assert.equal(s.cash+s.due+a.line.net,n.cash+n.due);
    assert.equal(s.chips+s.whole+p.make,a.line.need+p.market+n.chips+n.whole+a.line.waste);
    if(n.mode==='closed'){closed++;continue}
    if(d<8){
      // At equal noncash resources and day, a richer business can afford every continuation of a poorer one.
      const old=next.get(k);
      if(old)dominated++;
      if(!old||old.s.cash<n.cash)next.set(k,{s:n,path:path+' '+code(p)});
    }else{
      if(n.sails>=6){
        const kit=Number(n.press)+2*Number(n.liner);
        if(n.cash>Math.max(...byKit))winner=(path+' '+code(p)).trim();
        byKit[kit]=Math.max(n.cash,byKit[kit]);
      }
      records[n.sails]=Math.max(n.cash,records[n.sails]);
    }
  }
  const engine=R.choices(s);assert.equal(engine.length,offered.size);
  for(const entry of engine)assert(offered.delete(code(entry.plan)));
 }
 front=next;
}
console.log('Dominance frontier per day',counts.join('/'));
console.log('Legal',valid,'rejected',invalid,'dominated',dominated,'insolvent',closed,'melt',melts,'storage spills',excess);
console.log('Max cash at 0..8 sailings',records.join('/'));
console.log('Max cash with >=6 trips, neither / press / liner / both',byKit.join('/'));
console.log('A best feasible path',winner);
assert.deepEqual(byKit,[110,111,111,115]);assert.deepEqual(records.slice(6),[115,105,88]);assert(melts>0&&excess>0&&closed>0);
console.log('All compared plans agree on legality, settlement and following state.');
