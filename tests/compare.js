"use strict";
(()=>{
 const $=id=>document.getElementById(id),P=Routes.paths,R=Trade;
 const labels={open:'可以继续',won:'续约成功',short:'现金不足',missed:'供船不足',closed:'提前停业'};
 const fields=[['make','制冰',[0,1,2,3,4,5,6]],['market','现卖',[0,1,2,3,4]],['ferry','渡轮',['不供','供船']],['fit','改装',['无','扩产','保温']]];
 const parts=['none','press','liner'];
 let line,day,origin;
 const put=(id,t)=>$(id).textContent=t;
 for(const [id,p] of Object.entries(P))$('route').add(new Option(p.label,id));
 for(const k of ['old','new']){
   for(const [key,name,values] of fields){
     const label=document.createElement('label');label.textContent=name;
     const el=document.createElement('select');el.id=k+key;el.disabled=k==='old';
     for(const [i,v] of values.entries())el.add(new Option(v,i));
     label.appendChild(el);$(k).appendChild(label);el.onchange=refresh;
   }
 }
 function set(k,p){
  for(const [name] of fields)$(k+name).selectedIndex=name==='fit'?parts.indexOf(p.fit):Number(p[name]);
 }
 function current(){
   const val=k=>$('new'+k).selectedIndex;
   return {make:val('make'),market:val('market'),ferry:val('ferry')===1,fit:parts[val('fit')]};
 }
 function row(label,value){return '<p><span>'+label+'</span><strong>'+value+'</strong></p>'}
 function draw(where,r){
  if(!r.ok){$(where).innerHTML='<div class="status no">计划无效</div><h3>'+r.reason+'</h3><p>本日不结算，未改变任何库存和现金。</p>';return}
  const l=r.line,n=r.next;
  const invoice=origin.day===8?l.invoice:0;
  $(where).innerHTML=row('预付仓租、设备、电费与运费','−'+l.out)+row('鱼市现收','+'+l.receipt)+row('昨日船款 + 当日结清','+'+origin.due+' / +'+invoice)+row('待收船款',n.due)+row('留存整冰 / 碎冰 / 总损耗',n.whole+' / '+n.chips+' / '+l.waste)+
    '<h3>收工 '+n.cash+' 贝　供船 '+n.sails+' 次</h3><div class="status '+(['won','open'].includes(n.mode)?'':'no')+'">'+labels[n.mode]+'</div>';
 }
 function refresh(){
  const a=R.preview(origin,line[day]),b=R.preview(origin,current());
  draw('left',a);draw('right',b);
  let m=a.next.cash,n=b.next?.cash||0,amount=n-m;
  put('delta',b.ok?'改动后'+(amount>0?'多 '+amount+' 贝':amount<0?'少 '+(-amount)+' 贝':'收工现金相同'):'改动后的计划不可执行');
  $('bands').innerHTML=b.ok?[m,n].map((v,i)=>'<div>'+(i?'改动后':'原计划')+'<i style="width:'+v/Math.max(m,n,1)*100+'%"></i><b>'+v+' 贝</b></div>').join(''):'';
  $('right').dataset.result=b.next?.mode||'invalid';$('right').dataset.cash=b.ok?String(b.next.cash):'';
 }
 function visit(index){
  day=index;origin=R.replay(line.slice(0,day)).state;const d=Briefing.days[index];
  put('base','第 '+(day+1)+' 天 · '+d.sky+'　开门 '+origin.cash+' 贝，今晚可收 '+origin.due+' 贝，现有 '+origin.whole+' 整、'+origin.chips+' 碎，已供 '+origin.sails+' 次。电费 '+d.rate+' 贝，鱼市 '+d.near+' × '+d.price+' 贝，渡轮 '+d.far+' 块换 '+d.ticket+' 贝。');
  [...$('days').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
  set('old',line[day]);set('new',line[day]);refresh()
 }
 function load(id){
  $('route').value=id;line=P[id].steps;
  $('days').replaceChildren();
  const {rows}=R.replay(line);
  rows.forEach(({after},i)=>{
    const b=document.createElement('button');b.innerHTML='第 '+(i+1)+' 天<span>'+after.cash+' 贝</span>';b.onclick=()=>visit(i);$('days').appendChild(b);
  });
  visit(line.length-1)
 }
 function fork(){load('floor');set('new',P.extra.steps[7]);refresh()}
 $('align').onclick=()=>{set('new',line[day]);refresh()};$('fork').onclick=fork;
 $('route').onchange=()=>load($('route').value);fork();
})();
