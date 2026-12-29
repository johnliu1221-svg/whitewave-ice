"use strict";
(function(root){
 const {days,limits:L,initial}=typeof module==='object'?require('./season.js'):root.Briefing;
 function open(){return {...initial}}
 const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
 const empty=()=>({make:0,market:0,ferry:false,fit:'none'});
 function preview(s,plan){
   if(s.mode!=='open')return {ok:false,reason:'本季已经结束'};
   if(!plan||typeof plan!=='object'||Object.keys(plan).length!==4||
     !['make','market','ferry','fit'].every(k=>has(plan,k))||
     !Number.isInteger(plan.make)||!Number.isInteger(plan.market)||
     plan.make<0||plan.market<0||typeof plan.ferry!=='boolean'||
     !['none','press','liner'].includes(plan.fit))return {ok:false,reason:'无效的指令'};
   const d=days[s.day-1],last=s.day===days.length;
   const press=s.press||plan.fit==='press',liner=s.liner||plan.fit==='liner';
   const cap=L.freezer+(press?2:0),costFit=plan.fit==='none'?0:L[plan.fit],power=d.rate*plan.make;
   const dispatch=plan.ferry?L.dispatch:0,out=costFit+power+L.rent+dispatch;
   const supply=s.whole+plan.make,need=plan.ferry?d.far:0,usedChips=Math.min(s.chips,plan.market);
   const left=supply-need-(plan.market-usedChips),expired=s.chips-usedChips;
   const freshShort=Math.max(0,need-supply),short=Math.max(0,-left);
   const receipt=plan.market*d.price,invoice=plan.ferry?d.ticket:0;
   const def=s.cash-out,closing=def+receipt+s.due+(last?invoice:0);
   const sails=s.sails+Number(plan.ferry);
   let reason='';
   if(plan.fit!=='none'&&s[plan.fit])reason='这项设备已经安装';
   else if(plan.make>cap)reason='制冰超过今日上限 '+cap+' 块';
   else if(plan.market>d.near)reason='鱼市只收 '+d.near+' 块';
   else if(def<0)reason='开工还差 '+(-def)+' 贝，晚到账款不能垫付';
   else if(freshShort)reason='渡轮还缺 '+freshShort+' 块整冰，碎冰只能给鱼市';
   else if(short)reason='派完船后，鱼市还差 '+short+' 块冰';
   const line={cap,power,costFit,rent:L.rent,dispatch,out,supply,need,receipt,invoice,left,expired,usedChips,closing,sails};
   if(reason)return {ok:false,reason,line};
   const melted=last?0:Math.min(left,Math.max(0,d.heat-(liner?2:0)));
   const kept=last?0:Math.min(L.hold,left-melted);
   const scrap=left-melted-kept,whole=liner?Math.min(2,kept):0,chips=kept-whole;
   const waste=expired+melted+scrap,net=receipt+invoice-out;
   const mode=last?(sails>=L.sailings&&closing>=L.target?'won':sails<L.sailings?'missed':'short'):closing<L.rent?'closed':'open';
   const next={day:s.day+(last?0:1),cash:closing,due:last?0:invoice,whole,chips,press,liner,sails,mode};
   return {ok:true,reason:'',line:{...line,melted,kept,scrap,waste,net},next};
 }
 function choices(s){
   if(s.mode!=='open')return [];
   let options=[];
   for(const fit of ['none','press','liner']){
     if(fit!=='none'&&s[fit])continue;
     for(let make=0;make<=L.freezer+(s.press||fit==='press'?2:0);make++)
     for(let market=0;market<=days[s.day-1].near;market++)
     for(const ferry of [false,true]){
       const p={make,market,ferry,fit},r=preview(s,p);
       if(r.ok)options.push({plan:p,...r});
     }
   }
   return options;
 }
 function replay(commands){
   if(!Array.isArray(commands)||commands.length>days.length)throw Error('指令序列长度无效');
   let state=open();const rows=[];
   for(const p of commands){
     const r=preview(state,p);
     if(!r.ok)throw Error('第 '+state.day+' 天 · '+r.reason);
     rows.push({before:state,plan:{...p},line:r.line,after:r.next});
     state=r.next;
   }
   return {state,rows};
 }
 const api={open,empty,preview,choices,replay};
 if(typeof module==='object')module.exports=api;else root.Trade=api;
})(globalThis);
