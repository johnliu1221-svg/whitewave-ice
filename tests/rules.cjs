"use strict";
const a=require('node:assert/strict'),T=require('../reference/trade.js'),C=require('../reference/season.js'),{paths,parse}=require('./paths.js');
const initial=T.open(),play=(line)=>T.replay(line.split(' ').map(parse));
let counter=0;
function group(ref,what,fn){fn();console.log('T'+String(++counter).padStart(2,'0'),ref,what,'OK')}
group('R01','eight days and independent starts',()=>{
 a.deepEqual(initial,{cash:32,due:0,whole:2,chips:1,day:1,press:false,liner:false,sails:0,mode:'open'});
 a.equal(C.days.length,8);a.deepEqual(T.replay([]),{state:initial,rows:[]});let s=T.open();s.cash=1;a.equal(T.open().cash,32);
});
group('R02','malformed or over-limit orders never settle',()=>{
 const p=parse('33Fn');Object.freeze(initial);Object.freeze(p);
 for(const bad of [null,[],{},12,{...p,fit:'both'},{...p,ferry:1},{...p,market:-1},{...p,market:4},{...p,make:5},{...p,make:2.5},{...p,market:Infinity},{...p,make:NaN},{...p,bonus:100}]){
  const r=T.preview(initial,bad);a(!r.ok&&r.reason&&!r.next);a.throws(()=>T.replay([bad]))
 }
 a.throws(()=>parse('91Fz'));a.throws(()=>T.replay(Array(9).fill(p)));a.throws(()=>T.replay({state:'won'}));
});
group('R02 R03','first-day example and no early credit',()=>{
 const r=play('33Fn').rows[0];a.equal(r.line.out,14);a.equal(r.line.usedChips,1);a.equal(r.line.receipt,15);
 a.deepEqual([r.after.cash,r.after.due,r.after.chips,r.after.whole,r.line.net],[33,23,0,0,24]);
 const s=play('43Fl').state;a.equal(s.cash,19);a.equal(s.due,23);
 const no=T.preview(s,parse('40Fn'));a(!no.ok&&no.line.out===24&&no.reason.includes('差 5'));
 const exact=T.preview(s,parse('30Fn'));a(!exact.ok&&exact.line.out===20);
 const one=T.preview(initial,parse('43Fp'));a(!one.ok&&one.line.out===33&&one.reason.includes('差 1'));
});
group('R03 R04','fixed costs, full ferry load and chips first',()=>{
 const idle=T.preview(initial,T.empty());a.equal(idle.line.out,5);a.equal(idle.next.cash,27);a.equal(idle.line.expired,1);
 a.match(T.preview(initial,parse('00Fn')).reason,/整冰/);
 a.match(T.preview(initial,parse('12Fn')).reason,/鱼市/);
 const y=T.preview(initial,parse('11Fn'));a(y.ok);a.equal(y.line.need,3);a.equal(y.line.usedChips,1);a.equal(y.line.dispatch,3);
 const x=play('33Fn 40Fn').rows.at(-1);a.deepEqual([x.before.due,x.line.invoice,x.after.cash,x.after.due],[23,30,32,30])
});
group('R05','insulation, degradation, expired fragments, overflow',()=>{
 const s=T.preview(initial,parse('40-l'));a.equal(s.next.whole,2);a.equal(s.next.chips,4);a.equal(s.line.melted,0);
 const t=T.preview(s.next,parse('00-n'));a.equal(t.line.expired,4);a.equal(t.next.whole,2);
 const x={...T.open(),day:3,whole:2,chips:4,press:true,liner:true,cash:30};
 const y=T.preview(x,parse('60-n'));a(y.ok);a.deepEqual([y.line.scrap,y.line.expired,y.next.whole,y.next.chips],[2,4,2,4]);
 const z=T.preview({...x,day:4},parse('00-n'));a.equal(z.line.melted,1);a.equal(z.next.whole,1);
 const bare=T.preview({...x,day:4,liner:false},parse('00-n'));a.equal(bare.line.melted,2);a.equal(bare.line.kept,0)
});
group('R06','purchase timing, persistence, no double purchase',()=>{
 const y=play('43Fl 12-n 60Fp').rows.at(-1);
 a.equal(y.line.costFit,17);a.equal(y.line.cap,6);a(y.after.liner&&y.after.press);
 a.deepEqual([y.after.cash,y.after.due,y.after.whole,y.after.chips],[12,15,2,2]);
 for(const p of ['00-p','00-l'])a(!T.preview(y.after,parse(p)).ok);
 a.equal(T.preview(y.after,parse('04-n')).next.cash,58)
});
group('R07','rent floor and prepaid budget equality',()=>{
 const x=play('20Fp').state;a.deepEqual([x.mode,x.cash,x.due,x.sails],['closed',3,23,1]);a.deepEqual(T.choices(x),[]);
 a.throws(()=>play('20Fp 00-n'));
 a.equal(T.preview({...initial,cash:10},T.empty()).next.mode,'open');
 a.equal(T.preview({...initial,cash:9},T.empty()).next.mode,'closed');
 const y=T.preview({...initial,cash:14},parse('33Fn'));a(y.ok);a.equal(y.next.cash,15)
});
group('R07 R08','last day pays both ships exactly once and clears stock',()=>{
 const pre=paths.floor.steps.slice(0,7),s=T.replay(pre).state;
 a.deepEqual([s.day,s.cash,s.due,s.sails],[8,61,39,5]);
 const x=T.preview(s,parse('50Fn')),y=T.preview(s,parse('60Fn')),z=T.preview(s,parse('62Fn'));
 a.deepEqual([x.next.mode,x.next.cash,x.next.due,x.line.scrap,x.line.out],['won',105,0,1,28]);
 a.deepEqual([y.next.mode,y.next.cash,y.line.scrap],['short',101,2]);
 a.deepEqual([z.next.mode,z.next.cash,z.line.receipt],['won',115,14]);
 a.equal(z.next.whole+z.next.chips,0);a(!T.preview(z.next,T.empty()).ok);
 a.equal(T.preview({...s,sails:4},parse('62Fn')).next.mode,'missed')
});
group('R08 R09','nine independent routes, all prefixes and conserved resources',()=>{
 let total=0;
 for(const {steps,mode,cash,sails} of Object.values(paths)){
   const before=JSON.stringify(steps),result=T.replay(steps);
   a.deepEqual([result.state.mode,result.state.cash,result.state.sails],[mode,cash,sails]);
   let profit=0;
   for(const [i,row] of result.rows.entries()){
     total++;a.deepEqual(T.replay(steps.slice(0,i+1)).state,row.after);
     a.deepEqual(T.replay(steps.slice(0,i)).state,row.before);
     const l=row.line;profit+=l.net;
     a.equal(row.after.cash+row.after.due,initial.cash+profit);
     a.equal(row.before.whole+row.before.chips+row.plan.make,l.need+row.plan.market+l.waste+row.after.whole+row.after.chips);
   }
   a.equal(JSON.stringify(steps),before);a.throws(()=>T.replay(steps.concat(T.empty())));
 }
 a.equal(total,65);console.log('Verified route prefixes',total);
});
group('R08 R09','local greedy tie rule and a one-block intervention',()=>{
 let s=T.open();const plans=[];
 while(s.mode==='open'){
   const m=T.choices(s).sort((a,b)=>b.line.net-a.line.net||b.next.cash-a.next.cash)[0];
   s=m.next;plans.push(m.plan)
 }
 a.deepEqual(plans,paths.greedy.steps);
 a.deepEqual(paths.floor.steps.slice(0,7),paths.extra.steps.slice(0,7));
 a.deepEqual({...paths.floor.steps[7],make:6},paths.extra.steps[7])
});
console.log(counter,'groups passed');
