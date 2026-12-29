"use strict";
const Harbor=(()=>{
 const A=Coast;
 const paint=(parent,texture,x,y,z=0,scale=1)=>{
   const s=new cc.Sprite(texture);s.setScale(scale);s.setPosition(x,A.H-y);parent.addChild(s,z);return s;
 };
 function mount(get,choose){
  const Layer=cc.Layer.extend({
   ctor:function(){
    this._super();this.age=0;this.sailing=0;this.prev=0;this.scheduleUpdate();return true;
   },
   onEnter:function(){
    this._super();this.bays=[];this.last=-1;this.bg=paint(this,this.bays[0]=A.bay(0),560,283);
    const wave=A.chop(),bird=A.bird(),vapor=A.mote(),streak=A.squall();
    this.waves=Array.from({length:18},(_,i)=>paint(this,wave,23,332+(i*47)%230,i<8?1:8,.35+(i%6)*.12));
    this.gulls=Array.from({length:6},(_,i)=>paint(this,bird,723,62+(i*23)%125,1,.42+i*.084));
    paint(this,A.wharf(),365,277,3);
    this.fan=paint(this,A.turbine(),338,159,4,.80);
    this.extra=paint(this,A.turbine(),125,159,4,.80);
    this.clouds=Array.from({length:6},()=>paint(this,vapor,75,75,2));
    this.rain=Array.from({length:45},()=>paint(this,streak,50,50,8,.7));
    this.ship=new cc.Node();this.addChild(this.ship,5);
    this.hull=paint(this.ship,A.boat(),165,109,4);
    this.textures=[A.block(false),A.block(true)];
    this.boxes=Array.from({length:12},(_,i)=>paint(this,this.textures[0],155+50*(i%4),360-33*Math.floor(i/4),7,.93));
    this.load=Array.from({length:5},(_,i)=>paint(this.ship,this.textures[0],190+30*(i%3),128-25*Math.floor(i/3),3,.60));
    const el=document.getElementById('harbor');
    const codes={87:'makeUp',83:'makeDown',65:'sellDown',68:'sellUp',70:'ship',49:'press',50:'liner',13:'advance',90:'undo',88:'forward',76:'ledger',72:'guide',27:'clear'};
    let suppressed=false;
    window.addEventListener('keydown',e=>{suppressed=e.repeat||e.altKey||e.metaKey||e.ctrlKey},true);
    cc.eventManager.addListener({event:cc.EventListener.KEYBOARD,onKeyPressed:k=>{
      if(document.activeElement===el&&!suppressed&&codes[k])choose(codes[k])
    }},this);
    el.addEventListener('click',evt=>{
      const r=el.getBoundingClientRect(),x=(evt.clientX-r.left)*A.W/r.width,y=(evt.clientY-r.top)*A.H/r.height;
      if(y>252&&x>696)choose('ferry');
      else if(x<135&&y>220&&y<418)choose('market');
      else if(x<517&&y>87&&y<414)choose('make');
    });
    this.update(0);
    el.dataset.loaded='true';
   },
   update:function(dt){
    const v=get();this.age+=Math.min(dt,.08);const t=this.age;
    if(v.day!==this.last){
      this.bg.setTexture(this.bays[v.day-1]||(this.bays[v.day-1]=A.bay(v.day-1)));
      this.last=v.day;
    }
    if(this.prev!==v.depart){if(v.depart)this.sailing=1;this.prev=v.depart}
    this.sailing=Math.max(0,this.sailing-dt*.65);
    this.ship.setPosition(706+(v.ferry?0:26)+16*Math.sin(t*.65)+this.sailing*370,-253+3.5*Math.sin(2*t));
    for(const [i,b] of this.load.entries())b.setVisible(i<v.cargo);
    for(const [i,b] of this.boxes.entries()){
      b.setVisible(i<v.whole+v.chips);
      const tx=this.textures[+(i>=v.whole)];
      if(b.getTexture()!==tx)b.setTexture(tx);
    }
    this.extra.setVisible(v.press);
    this.fan.setRotation((t*58+v.speed)%360);this.extra.setRotation(-(t*75+v.speed)%360);
    for(const [i,m] of this.clouds.entries()){
      const u=(t*.49+i/6)%1;
      m.setPosition(74+u*98,493+u*76);m.setOpacity((1-u)*200);m.setScale(.46+u*1.55)
    }
    for(const [i,m] of this.waves.entries()){
      m.setPositionX(1203-((i*231+t*(10+i))%1290));m.setOpacity(114+90*Math.sin(i+t*1.6));
    }
    for(const [i,g] of this.gulls.entries()){
      g.setPositionX(1220-((526-i*74+t*(24+i*2))%1350));
      g.setRotation(12*Math.sin(i+t));g.setScaleY((.7+Math.sin(t*3+i)*.42)*(.51+i*.08))
    }
    for(const [i,d] of this.rain.entries()){
      d.setVisible(v.day===3);
      if(v.day===3)d.setPosition(1222-((i*148+t*153)%1280),595-((i*203+t*380)%620))
    }
    document.getElementById('harbor').dataset.scene=String(v.day);
   }
  });
  const Bay=cc.Scene.extend({onEnter:function(){this._super();this.addChild(new Layer())}});
  cc.game.run({id:'harbor',width:A.W,height:A.H,frameRate:30,renderMode:1,debugMode:0,showFPS:false,registerSystemEvent:true},()=>cc.director.runScene(new Bay()));
 }
 return {mount};
})();
