"use strict";
(()=>{
 const nav=document.querySelector('nav');
 const preview={day:1,whole:2,chips:1,ferry:false,cargo:0,press:false,speed:0,depart:0};
 function set(day){
   preview.day=day;const d=Briefing.days[day-1];
   for(const b of nav.children)b.setAttribute('aria-pressed',String(Number(b.value)===day));
   document.getElementById('numbers').textContent='第 '+day+' 天 · '+d.sky+'　电费 '+d.rate+' 贝　'+(day===8?'今晚结清':'夜融 '+d.heat+' 块')+'　鱼市 '+d.near+' 块 × '+d.price+' 贝　渡轮 '+d.far+' 块整冰换 '+d.ticket+' 贝';
 }
 for(const d of Briefing.days){
   const b=document.createElement('button');b.value=d.day;b.textContent=d.day+' '+d.sky;b.onclick=()=>set(d.day);nav.appendChild(b)
 }
 window.addEventListener('keydown',e=>{
   if(!e.altKey&&!e.metaKey&&!e.ctrlKey&&/^[1-8]$/.test(e.key)){e.preventDefault();set(Number(e.key))}
 },true);
 set(1);
 Harbor.mount(()=>preview,k=>{
   const label={make:'制冰厂房',market:'鱼市',ferry:'渡轮'}[k];
   if(label)document.getElementById('zone').textContent='点选区域　'+label;
 });
})();
