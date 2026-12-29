"use strict";
// All images are drawn locally into transparent Cocos textures. Coordinates below are top-down.
const Coast=(()=>{
 const W=1120,H=566,navy='#103a48',milk='#fff4d6',fire='#ee6740',lemon='#ffd063',green='#157b72';
 function make(w,h,fn){
  const el=document.createElement('canvas');el.width=w;el.height=h;
  const c=el.getContext('2d');c.lineJoin=c.lineCap='round';
  function fill(col,edge,width=2){if(col){c.fillStyle=col;c.fill()}if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke()}}
  function path(points,col,edge,width){c.beginPath();for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);if(col)c.closePath();fill(col,edge,width)}
  function line(points,col,width=2){path(points,null,col,width)}
  function box(x,y,w,h,col,r=0,edge=null,n=2){c.beginPath();c.roundRect(x,y,w,h,r);fill(col,edge,n)}
  function circle(x,y,r,col,edge,n){c.beginPath();c.arc(x,y,r,0,Math.PI*2);fill(col,edge,n)}
  function arc(x,y,r,a,b,col,n=2){c.beginPath();c.arc(x,y,r,a,b);fill(null,col,n)}
  function type(text,x,y,size,col,weight=900,align='center',face='"Microsoft YaHei UI",sans-serif'){c.font=weight+' '+size+'px '+face;c.textAlign=align;c.fillStyle=col;c.fillText(text,x,y)}
  function fade(y1,y2,...cols){let g=c.createLinearGradient(0,y1,0,y2);cols.forEach((col,i)=>g.addColorStop(i/(cols.length-1),col));return g}
  function seed(v){return ()=>{v=(v*48271)%2147483647;return v/2147483647}}
  fn({c,fill,path,line,box,circle,arc,type,fade,seed});
  const t=new cc.Texture2D();t.initWithElement(el);t.handleLoadedTexture();return t;
 }
 function bay(weather=0){
  return make(W,H,({c,path,line,circle,box,arc,type,fade,seed})=>{
   const rnd=seed(734);const hues=[
    ['#60c7d3','#b8e7df','#ffedb4','#49cac7','#087789','#075269'],
    ['#77b1cc','#bfdbdf','#ffddaa','#4fbdc8','#197c96','#104960'],
    ['#869eb2','#afcacf','#cfdfd1','#73b3b8','#267d88','#1b4a5d'],
    ['#fd9e72','#ffcd97','#ffe4a8','#52cbc3','#118693','#13586d'],
    ['#9fbbc3','#c4dad6','#f3e8c2','#6fcdbf','#20888a','#145b6a'],
    ['#b4c9c7','#dbe5d8','#f8ebcd','#92d6c6','#338f96','#1d646d'],
    ['#f7996c','#ffc995','#ffeaab','#62cdbf','#138592','#10586d'],
    ['#ac88a5','#fa9b86','#ffc28e','#6bbabe','#285e80','#293e5f']
   ][weather];
   box(0,0,W,310,fade(0,310,...hues.slice(0,3)));
   const x=790+weather*12,y=[122,142,115,102,146,183,104,250][weather];
   circle(x,y,104,'#ffefb52b');circle(x,y,87,'#fff5be54');circle(x,y,71,'#fff7cb');
   function cloud(x,y,k,a){
    c.save();c.translate(x,y);c.scale(k,k);c.globalAlpha=a;
    for(let [u,r] of [[0,9],[19,19],[45,33],[82,47],[115,33],[152,27],[174,14],[196,7]])circle(u,-r*.55,r,milk);
    box(-15,-8,225,14,milk,7);box(-32,12,106,4,milk,2);box(95,17,94,4,milk,2);c.restore();
   }
   cloud(160,93,1.32,.86);cloud(443,131,.8,.7);cloud(976,84,.75,.82);cloud(661,191,.62,.84);
   if(weather===2||weather===5||weather===4){cloud(726,138,1.43,.85);cloud(340,60,.9,.58)}
   path([0,276,115,188,204,242,320,215,388,219,428,236,495,209,570,198,688,249,744,259,811,239,864,255,982,185,1042,192,1120,158,1120,319,0,319],'#5d9e9d');
   path([0,286,192,271,312,240,523,271,616,253,728,288,861,275,957,260,1022,234,1120,243,1120,318,0,318],'#3f8686');
   path([1120,162,1065,182,1040,235,992,243,969,270,935,282,925,309,1120,310],'#1a6569');
   for(let i=0;i<55;i++){
    let u=582+rnd()*543,high=(u>978?(u-968)*.52:0)+(u<730?(730-u)*.2:0);
    let v=293-rnd()*high,bw=6+rnd()*14,bh=rnd()*15+5;
    box(u,v-bh,bw,bh,i%4?'#ffedc9':'#ecad7d');box(u+bw*.68,v-bh,bw*.32,bh,'#9cc6ae');
    path([u-2,v-bh,u+5,v-bh-5,u+bw-4,v-bh-5,u+bw+2,v-bh],i%2?'#d45d46':'#307176');
    box(u+2,v-bh+3,3,5,'#366e71');
   }
   // Distant headland, lantern and low breakwater.
   const a=958;
   path([a-18,293,a-8,168,a+7,168,a+17,283],milk);
   path([a+2,173,a+7,173,a+17,283,a+3,288],'#eec198');
   path([a-12,204,a+10,204,a+12,226,a-14,226],fire);
   path([a-16,257,a+15,257,a+16,273,a-17,273],fire);
   box(a-14,156,28,22,navy,3);box(a-10,159,20,12,lemon);
   box(a-19,174,38,5,fire);path([a-18,156,a,143,a+18,156],fire);line([a,147,a,132],navy,2);
   box(a-3,235,5,12,navy,2);
   path([790,310,863,294,909,282,990,269,1088,286,1120,266,1120,314],green);
   path([784,312,910,299,955,288,1030,302,1120,296,1120,321],navy);
   box(0,308,W,H-308,fade(307,H,...hues.slice(3)));
   box(0,308,W,3,'#fff3d9');box(0,311,W,2,'#fff3d969');
   for(let i=0;i<47;i++){
    let sy=314+rnd()*200,sw=7+rnd()*58,w=44+(sy-314)*.61;
    box(x+rnd()*2*w-w-sw/2,sy,sw,2+rnd()*4,i%3?'#fff9be7c':'#fff6cfb0',3)
   }
   for(let i=0;i<350;i++){
    const u=rnd()*W,sy=315+rnd()*250,bw=5+rnd()*38+Math.max(0,sy-450)*.18;
    box(u,sy,bw,1+rnd()*(sy-310)/65,i%5===0?'#a5faf7ae':i%2?'#05576533':'#c2f4ea61',4)
   }
   // Far sail and mooring.
   for(let [sx,sy,k] of [[652,337,.8],[1060,352,1.15]]){
    path([sx-18*k,sy,sx+19*k,sy,sx+11*k,sy+6*k,sx-12*k,sy+6*k],navy);
    path([sx-16*k,sy-4*k,sx,sy-42*k,sx,sy-4*k],milk);
    path([sx+3*k,sy-34*k,sx+15*k,sy-4*k,sx+3*k,sy-4*k],lemon)
   }
   // Offset ink grain, fixed per scene.
   for(let i=0;i<18500;i++)box(rnd()*W,rnd()*H,1.5,1.5,i%2?'#fff6df22':'#153e4714');
  })
 }
 function wharf(){
  return make(730,505,({c,path,line,circle,box,arc,type,fade,seed})=>{
   const rnd=seed(484);const teal='#14757b',brick='#c14e32',ice='#b5eee3';
   path([0,247,0,136,50,88,103,147,168,123,244,196,293,242,280,346,0,367],'#2b807c');
   for(let i=0;i<33;i++){let x=rnd()*330,y=171+Math.abs(141-x)*.4+rnd()*60;circle(x,y,12+rnd()*30,i%2?'#276a62':'#2f8a73')}
   for(let x=28;x<355;x+=51){
    box(x,380,22,95,navy);box(x,426,22,5,'#42868b');
    path([x,474,x+26,473,x+26,478,x+3,480],'#0d526653')
   }
   for(let x=390;x<690;x+=89){
    box(x,379,23,78,navy,3);box(x+12,382,7,69,'#835848');
    line([x+1,448,x+72,392],'#7e523d',9);box(x-4,434,31,5,'#207b86',3)
   }
   // Slatted pier.
   box(0,381,705,28,navy,2);box(0,373,705,19,'#ab6442',4);box(0,372,705,7,'#ffbd7a');
   for(let i=0;i<21;i++){box(i*34+3,381,29,4,'#e09559',1)}
   // Chimneys, cables and attic.
   box(59,52,31,212,navy,4);box(64,54,17,198,'#f4bb7a');
   for(let i=0;i<4;i++)box(60,65+i*48,28,26,fire);
   box(52,47,44,11,navy,3);box(53,48,39,5,fire);
   line([3,106,116,147,274,111],navy,3);
   line([445,168,494,175,552,172,612,152,674,118,728,112],navy,2);
   for(let i=0;i<10;i++){
    let x=478+i*18,y=176-Math.pow((x-499)/27,2);
    path([x,y,x+15,y-3,x+10,y+17],[milk,fire,lemon][i%3])
   }
   box(607,127,7,251,navy);box(598,135,25,4,navy);
   path([611,127,657,135,641,143,657,150,611,151],fire);
   box(81,143,334,222,navy,4);
   path([70,165,224,79,389,159,388,359,72,359],milk,navy,5);
   path([220,79,402,84,513,148,380,164],teal,navy,5);
   for(let i=0;i<9;i++){line([242+i*18,85,382+i*15,154],'#52a79b',3)}
   box(376,154,121,206,'#e9b477',0,navy,4);
   for(let i=0;i<12;i++){let y=171+i*15;line([81,y,369,y],'#ebd2a9',2);line([384,y,496,y],'#c98956',2)}
   path([54,159,224,66,388,155,516,147,516,161,381,175,225,88,61,175],fire,navy,4);
   line([228,72,399,79,515,145],navy,6);line([227,76,399,82,513,147],'#f0b563',4);
   // Round factory emblem.
   circle(225,134,25,green,navy,4);circle(225,134,19,teal,milk,2);
   for(let i=0;i<6;i++){const a=i*Math.PI/3;line([225,134,225+Math.sin(a)*14,134+Math.cos(a)*14],milk,3)}
   box(106,171,243,55,navy,5);box(108,168,238,54,teal,5,milk,3);
   type('白 浪 制 冰',227,207,33,milk);
   for(let i of [130,325])circle(i,196,4,lemon);
   box(115,239,223,123,navy);
   for(let i=0;i<7;i++)box(121+i*30,249,26,100,'#175059');
   box(113,355,248,13,'#b36b3c',2,navy,3);
   // Striped canvas awning.
   for(let i=0;i<11;i++){
    let a=94+i*24;
    path([a+9,224,a+32,224,a+25,251,a,251],i%2?milk:fire,navy,1.5);
    box(a,247,24,16,i%2?'#ffe4b2':brick,6,navy,1.5);
   }
   for(let u of [392,437]){
    box(u,183,39,65,navy,2);for(let k=0;k<2;k++)for(let j=0;j<3;j++)box(u+4+k*17,187+j*20,13,16,k===0?ice:'#64b9bc',1)
   }
   box(388,281,81,79,teal,2,navy,4);box(395,288,66,26,navy);box(398,291,60,20,'#83c0b0');
   box(451,323,6,12,lemon,2);
   // Fisherman's hut.
   path([0,265,55,228,110,266,110,369,0,369],'#f58648',navy,4);
   path([0,255,54,219,124,259,117,270,53,236,0,270],teal,navy,4);
   box(9,272,93,30,navy,2);type('鱼 市',55,295,22,milk);
   for(let i=0;i<2;i++){box(7+i*46,307,41,57,teal,1,navy,3);box(11+i*46,310,32,21,ice)}
   // Solar salt sacks, spools and lifering.
   for(let i=0;i<3;i++){let x=492+i*22;box(x,335,21,34,'#df833f',7,navy,3);box(x+1,342,18,4,milk)}
   circle(432,400,20,milk,navy,2);circle(432,400,10,navy);
   for(let i=0;i<4;i++)arc(432,400,15,i*1.571-.31,i*1.571+.31,fire,9);
   for(let i=0;i<4;i++){let x=461+i*77;box(x,358,17,34,navy,3);box(x-4,356,25,8,'#5e4840',3)}
   for(let i=0;i<35;i++){let x=rnd()*680,y=466+rnd()*33;box(x,y,9+rnd()*47,2,'#a7f0dc88',2)}
  });
 }
 function boat(){
  return make(331,218,({path,line,circle,box,arc,type})=>{
   const k='#103949';
   box(89,39,6,133,k,2);box(64,75,60,4,k,1);box(86,32,13,10,fire,4,k,2);
   path([94,44,137,53,94,66],fire,k,2);line([90,46,23,161],k,2);
   line([94,45,188,106,282,150],k,2);
   box(58,98,106,68,milk,4,k,4);
   box(48,91,125,12,fire,4,k,3);
   for(let i=0;i<3;i++){box(66+i*31,109,26,27,k,3);path([68+i*31,111,87+i*31,111,68+i*31,131],'#69b1ae')}
   box(34,117,21,47,'#f7b850',2,k,4);box(31,113,26,8,k,2);
   for(let i=0;i<4;i++){line([175+i*34,128,175+i*34,157],k,3)}
   line([173,130,228,130,285,121],k,3);
   path([19,147,178,147,310,131,274,195,226,202,46,201],k,k,5);
   path([25,152,176,153,299,140,288,160,184,170,31,167],fire);
   path([36,174,179,177,283,168,277,179,193,187,41,184],milk);
   for(let x of [73,129]){circle(x,168,15,k,milk,2);circle(x,168,7,'#bc593a')}
   type('白 浪  07',227,161,14,milk);
   line([8,201,53,207,118,206,159,210,218,206,275,206,306,192,324,195],'#daf7e9',5);
   line([52,214,140,215],'#a1eee5',2)
  });
 }
 function block(crushed=false){
  return make(54,46,({path,box,line})=>{
   const col=crushed?'#f3b96b':'#a8eef1';
   path([3,11,36,7,51,16,51,39,17,44,3,36],col,navy,2.5);
   path([4,11,36,7,51,16,17,21],crushed?'#ffe2a2':'#ecfff6',navy,2);
   path([3,11,17,21,17,43,3,36],crushed?'#df8941':'#4ca4c0',navy,2);
   if(crushed)line([18,33,25,26,33,33,40,24,49,30],milk,3);
   else{line([24,26,21,31],'#fff',3);line([34,25,26,37],'#fff',3)}
  });
 }
 function turbine(){
  return make(82,82,({c,path,circle})=>{
    circle(41,41,38,'#124c56',navy,4);circle(41,41,32,'#1e6970',milk,2);
    c.translate(41,41);
    for(let i=0;i<4;i++){c.rotate(Math.PI/2);path([0,0,-10,-19,-9,-26,5,-28,8,-11],milk)}
    circle(0,0,7,fire,navy,2)
  });
 }
 function bird(){return make(50,20,({line})=>{line([1,7,11,6,20,10,26,16,32,8,40,4,48,4],navy,3)})}
 function chop(){return make(103,15,({line})=>{line([3,8,16,10,29,6,41,10,56,7,69,9,80,6,97,8],'#fffbd984',3)})}
 function mote(){return make(22,22,({circle})=>circle(11,11,10,'#fff8e4b0'))}
 function squall(){return make(20,30,({line})=>line([15,2,3,25],'#ecf9ffad',3))}
 return {W,H,bay,wharf,boat,block,turbine,bird,chop,mote,squall};
})();
