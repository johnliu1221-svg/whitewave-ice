"use strict";
(()=>{
 const $=id=>document.getElementById(id),txt=(id,value)=>{$(id).textContent=String(value)};
 const {days,limits:L}=Briefing,T=Trade;
 const fmt=n=>(n>0?'+':'')+n,pad=n=>String(n).padStart(2,'0');
 const fitNames={none:'无',press:'扩产机组',liner:'保温仓'};
 const endNames={won:'白浪冰社续约成功',missed:'渡轮供货未达标',short:'期末现金未达标',closed:'明早付不起仓租'};
 const dialog=$('dialog'),main=document.querySelector('main');
 let archive=[],cursor=0,state=T.open(),plan=T.empty(),rows=[],depart=0;
 function view(){
  const result=T.preview(state,plan),v=result.ok?result.line:null;
  return {day:state.day,whole:v?Math.max(0,v.left):state.whole,chips:v?v.expired:state.chips,
    ferry:!!v?.need,cargo:v?.need||0,press:state.press||plan.fit==='press',speed:plan.make*34,depart};
 }
 const vals=['makeDown','makeUp','sellDown','sellUp','ship','press','liner','advance','clear'];
 function growth(id,label){
   $(id).setAttribute('aria-pressed',String(plan.fit===id));
   $(id).disabled=state[id]||state.mode!=='open';
   $(id).querySelector('b').textContent=label+(state[id]?' · 已装':plan.fit===id?' · 选中':' · '+L[id]);
 }
 function schedule(){
   const fields=[['日期',d=>d.day+'日'],['电费 / 块',d=>d.rate],['夜融 / 块',d=>d.day===8?'结清':d.heat],['鱼市 量×价',d=>d.near+'×'+d.price],['渡轮 量/款',d=>d.far+'/'+d.ticket]];
   return fields.map(([k,f])=>'<tr><th scope="row">'+k+'</th>'+days.map(d=>'<td class="'+(d.day===state.day?'now':d.day<state.day?'past':'')+'">'+f(d)+'</td>').join('')+'</tr>').join('');
 }
 function show(){
   const s=state,d=days[s.day-1],open=s.mode==='open',last=s.day===8,liner=s.liner||plan.fit==='liner';
   const r=T.preview(s,plan),l=r.line,cap=L.freezer+(s.press||plan.fit==='press'?2:0);
   const values={stamp:'第 '+s.day+' / 8 天',cash:s.cash,due:s.due,fresh:s.whole,chips:s.chips,sails:s.sails,
     sky:d.sky,loss:last?'今晚结清':('夜融 '+Math.max(0,d.heat-(liner?2:0))+' 块'),
     port:open?(plan.ferry?(r.ok?'已装 '+d.far+' 块 · 预览':'供货待调整'):'渡轮候货'):'本季停船',
     stock:open&&r.ok?'余冰预览 · 蓝整黄碎':open?'开门库存 · 蓝整黄碎':'收工库存',
     ticket:'DAY '+pad(s.day)+'　/　DISPATCH',billName:open?'今日出货单':endNames[s.mode],
     unit:d.rate+' 贝 / 块　上限 '+cap+' 块',shipCost:d.far+' 整冰换 '+d.ticket+' 贝 · '+(last?'今晚收':'明晚收'),
     sale:d.price+' 贝 / 块　最多 '+d.near+' 块',made:plan.make,sold:plan.market,ship:plan.ferry?'已选供货 ✓':'不供货',
     paid:l?'-'+l.out:'—',earn:l?'+'+l.receipt:'—',debt:l?'+'+l.invoice:'—'};
   for(const k in values)txt(k,values[k]);
   $('ship').setAttribute('aria-pressed',String(plan.ferry));growth('press','扩产机组');growth('liner','保温仓');
   $('tides').innerHTML=schedule();$('undo').disabled=!cursor;
   $('clear').disabled=!open||!(plan.make||plan.market||plan.ferry||plan.fit!=='none');
   $('ship').disabled=!open;
   $('makeDown').disabled=!open||plan.make===0;$('makeUp').disabled=!open||plan.make===cap;
   $('sellDown').disabled=!open||plan.market===0;$('sellUp').disabled=!open||plan.market===d.near;
   $('forecast').classList.toggle('bad',open&&(!r.ok||r.next.mode==='closed'||(last&&r.next.mode!=='won')));
   if(!open){
      txt('explain','最终现金 '+s.cash+' 贝，供货 '+s.sails+' 次');txt('hint','退一天可调整历史决策，账本保留每笔收支。');
   }else if(!r.ok){
      txt('explain','这份计划暂时不能执行');txt('hint',r.reason);
   }else{
      const n=r.next;
      txt('explain',(last?'结清':'收工')+'现金 '+n.cash+' 贝　'+(last?'供货 '+n.sails+' / 6 次':'本日损益 '+fmt(l.net)+' 贝'));
      txt('hint',last?endNames[n.mode]:n.mode==='closed'?'明早不足 5 贝付租，继续会停业':n.sails+8-s.day<L.sailings?'按此计划，剩余天数不足以供满 6 次':
         '明早 '+n.whole+' 整冰、'+n.chips+' 碎冰，今夜损耗 '+l.waste+' 块');
   }
   $('advance').disabled=open&&!r.ok;
   $('advance').innerHTML=(open?(last?'结清本季':'结算今天'):'查看结局')+' <span>→</span>';
   main.dataset.mode=s.mode;main.dataset.cursor=String(cursor);
 }
 function sheet(kind,title,html,actions){
   if(dialog.open)dialog.close();
   dialog.dataset.kind=kind;txt('dLabel','WHITEWAVE　/　'+kind.toUpperCase());txt('dTitle',title);
   $('details').innerHTML=html;$('actions').replaceChildren();
   for(const [label,fn] of actions){
     const b=document.createElement('button');b.textContent=label;b.onclick=()=>{dialog.close();if(fn)fn()};$('actions').appendChild(b)
   }
   dialog.showModal();dialog.scrollTop=0;
 }
 function guide(){
   sheet('guide','经营白浪冰社的八天',
    '<p>八天内完成至少 <b>6 次渡轮供货</b>，结清时至少有 <b>105 贝</b>。开局 32 贝、2 整冰、1 碎冰。所有行情都列在图下方，时间只在你结算时推进。</p>'+
    '<h3>第一次开张</h3><p>先制 3 块，选供船，鱼市卖 3 块。渡轮用去 3 块整冰，鱼市先卖碎冰。预付 14 贝，现收 15 贝，今晚手头有 33 贝，另有 23 贝明晚到账。可以自己调整，或者退一天重来。</p>'+
    '<h3>先付后收</h3><p>开门预付仓租 5、设备费、当日电费和渡轮运费 3（不供船免运费）。鱼市当晚收现，渡轮只接整单，次日晚上才回款。今晚回款也不能抵开工费。第八晚结清全部款项，多余冰块没有残值。此前若收工不足 5 贝，次日无法开工，提前停业。</p>'+
    '<h3>先装船，再赶集</h3><p>每天新制的都是整冰。鱼市先用即将失效的碎冰，不足再用整冰。每晚剩下的碎冰全部报废，余下整冰按当日夜融数损耗，最多存 6 块，次日变成碎冰。</p>'+
    '<h3>设备可当日生效</h3><p>扩产机组 17 贝，让每天产能从 4 增至 6。保温仓 12 贝，夜融少 2 块（最低为零），并让存下的前 2 块保持整冰。每天最多装一项，不可重复。</p>'+
    '<p>W / S 调产量，A / D 调鱼市，F 切换供船，1 / 2 选设备，Enter 结算，Z / X 退回或前进，L 看账本。可点图上厂房、鱼市或船身。刷新网页清空本局。</p>',[['回到港口']])
 }
 function ledger(){
   const a=rows.map((r,i)=>'<tr><td>'+(i+1)+'</td><td>'+r.before.cash+'</td><td>−'+r.line.out+'</td><td>'+r.line.receipt+'</td><td>'+(r.before.due+(i===7?r.line.invoice:0))+'</td><td>'+r.after.due+'</td><td><b>'+r.after.cash+'</b></td></tr>').join('');
   const lines=rows.map((r,i)=>{
     const l=r.line,p=r.plan,b=r.before,n=r.after;
     return '<details><summary>第 '+(i+1)+' 日　制 '+p.make+' · 供船 '+l.need+' · 现卖 '+p.market+'　损益 '+fmt(l.net)+'</summary>'+
       '<p>设备 '+fitNames[p.fit]+'。共预付 '+l.out+' 贝，含仓租 5、电费 '+l.power+'、设备 '+l.costFit+'、运费 '+l.dispatch+'。鱼市回款 '+l.receipt+' 贝，船款 '+l.invoice+' 贝'+(i===7?'当晚结清':'次日晚收')+'。</p>'+
       '<p>开门 '+b.whole+' 整、'+b.chips+' 碎。鱼市用了 '+l.usedChips+' 碎冰。过期 '+l.expired+'，融化 '+l.melted+'，'+(i===7?'期末清空 ':'超仓舍弃 ')+l.scrap+'，留下 '+n.whole+' 整、'+n.chips+' 碎。</p></details>';
   }).join('');
   const row=cursor?'<table class="record"><tr><th>日</th><th>开门</th><th>预付</th><th>鱼市</th><th>回款</th><th>待收</th><th>收工</th></tr>'+a+'</table><p>点开任意一天看费用和损耗。第八晚的回款包括当天的船款。</p>'+lines:'<p>今天还没有结算。仓租和制冰电费都要先付，鱼市与渡轮回款在收工时记账。</p>';
   const actions=[['回到港口']];if(cursor)actions.push(['退一天',()=>move(-1)]);if(cursor<archive.length)actions.push(['前进一天',()=>move(1)]);
   sheet('ledger','八日账本',row,actions)
 }
 function end(){
   const s=state,reason=s.mode==='closed'?'仓租要先付，船款要等到晚上才来。回到上一步，尝试少开机器，或把部分存冰带到鱼市换成现金。':
    s.mode==='won'?'渔会已经续约。账本保留了每晚的现金、待收船款和库存损耗。':
    s.mode==='missed'?'渡轮只接整单。查看哪一天可以把整冰留给船队，用碎冰满足鱼市。':'回顾第 3、6 天的低电价，以及随后两天的高价鱼市。提前存冰可以降低成本。';
   sheet('result',endNames[s.mode],'<div class="outcome"><div class="'+(s.cash<105?'low':'')+'"><b>'+s.cash+'</b>现金 / 105 贝</div><div class="'+(s.sails<6?'low':'')+'"><b>'+s.sails+'</b>供船 / 6 次</div><div><b>'+cursor+'</b>已营业天数</div></div><p>'+reason+'</p>',[['查看账本',ledger],['退一天',()=>move(-1)],['重新开业',restart]])
 }
 function restart(){archive=[];cursor=0;state=T.open();rows=[];depart=0;plan=T.empty();show()}
 function reset(){sheet('reset','从第一天重新经营？','<p>重开将清除本局账本和所有计划。也可以选择退一天，保留已经完成的决策。</p>',[['保留本局'],['确认重开',restart]])}
 function restore(){
   const sim=T.replay(archive.slice(0,cursor));state=sim.state;rows=sim.rows;
   plan=archive[cursor]?{...archive[cursor]}:T.empty();show()
 }
 function move(d){
   if(cursor+d<0||cursor+d>archive.length)return;
   cursor+=d;restore();if(state.mode!=='open')end()
 }
 function closeDay(){
   if(state.mode!=='open')return end();
   const r=T.preview(state,plan);if(!r.ok)return;
   if(plan.ferry)depart++;
   archive=archive.slice(0,cursor);archive.push({...plan});cursor++;restore();
   if(state.mode!=='open')end();
 }
 function act(k){
   if(dialog.open)return;
   if(k==='ledger')return ledger();if(k==='guide')return guide();if(k==='reset')return reset();
   if(k==='undo'||k==='forward')return move(k==='undo'?-1:1);
   if(k==='advance')return closeDay();if(state.mode!=='open')return;
   const d=days[state.day-1];
   if(k==='clear')plan=T.empty();
   if(k==='press'||k==='liner'){if(state[k])return;plan.fit=plan.fit===k?'none':k}
   if(k==='ferry'||k==='ship')plan.ferry=!plan.ferry;
   const cap=L.freezer+(state.press||plan.fit==='press'?2:0);
   const qty=(key,v)=>Math.max(0,Math.min(key==='make'?cap:d.near,v));
   plan.make=qty('make',plan.make+Number(k==='makeUp'||k==='make')-Number(k==='makeDown'));
   plan.market=qty('market',plan.market+Number(k==='sellUp'||k==='market')-Number(k==='sellDown'));
   show()
 }
 for(const id of [...vals,'ledger','guide','undo','reset'])$(id).onclick=e=>{if(id==='advance'&&e.detail>1)return;act(id)};
 $('x').onclick=()=>dialog.close();
 const map={w:'makeUp',s:'makeDown',d:'sellUp',a:'sellDown',f:'ship','1':'press','2':'liner',enter:'advance',z:'undo',x:'forward',l:'ledger',h:'guide',escape:'clear'};
 window.addEventListener('keydown',e=>{
    const k=e.key.toLowerCase();
    if(dialog.open||e.altKey||e.metaKey||e.ctrlKey||!Object.hasOwn(map,k))return;
    if(k==='enter'&&e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible')&&e.target.id!=='advance'&&e.target.dataset.fromTab==='1')return;
    if(e.target===$('harbor'))return;
    e.preventDefault();if(!e.repeat)act(map[k])
 });
 window.addEventListener('keydown',e=>{if(e.key==='Tab')main.dataset.tab='1'},true);
 window.addEventListener('pointerdown',()=>{main.dataset.tab='0';if(document.activeElement?.dataset)document.activeElement.dataset.fromTab='0'},true);
 main.addEventListener('focusin',e=>{e.target.dataset.fromTab=main.dataset.tab||'0'});
 window.readIce=()=>JSON.parse(JSON.stringify({state,plan,rows,cursor,history:archive,offer:T.preview(state,plan)}));
 show();Harbor.mount(view,act);
})();
