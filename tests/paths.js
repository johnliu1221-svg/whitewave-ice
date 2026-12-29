"use strict";
(function(root){
 const data={
  tide:['双改装 · 余 115 贝','43Fl 12-n 60Fp 04-n 62Fn 60Fn 64Fn 62Fn','won',115,6],
  floor:['仅够续约 · 105','43Fl 12-n 60Fp 04-n 62Fn 60Fn 64Fn 50Fn','won',105,6],
  extra:['多开一块 · 101','43Fl 12-n 60Fp 04-n 62Fn 60Fn 64Fn 60Fn','short',101,6],
  basic:['不改装 · 110','42Fn 41Fn 40Fn 24-n 41Fn 40Fn 44-n 40Fn','won',110,6],
  one:['只保温 · 111','42Fn 41Fn 40-l 43Fn 40Fn 40-n 44Fn 40Fn','won',111,6],
  power:['只扩产 · 111','33Fn 22-n 60Fp 04-n 62Fn 61Fn 62Fn 62Fn','won',111,6],
  greedy:['当日损益优先 · 103','33Fn 40Fn 42Fn 44-n 41Fn 40Fn 44-n 40Fn','short',103,6],
  cash:['多钱少船 · 117','33Fn 22-n 60Fp 04-n 52Fn 61-n 54Fn 62Fn','missed',117,5],
  frozen:['款未到先停业','20Fp','closed',3,1]
 };
 function parse(v){
   if(!/^[0-6][0-4][F-][nlp]$/.test(v))throw Error('Bad path token');
   return {make:Number(v[0]),market:Number(v[1]),ferry:v[2]==='F',fit:({n:'none',l:'liner',p:'press'})[v[3]]};
 }
 const paths=Object.fromEntries(Object.entries(data).map(([id,[label,code,mode,cash,sails]])=>[id,{label,code,mode,cash,sails,steps:code.split(' ').map(parse)}]));
 const api={paths,parse};
 if(typeof module==='object')module.exports=api;else root.Routes=api;
})(globalThis);
