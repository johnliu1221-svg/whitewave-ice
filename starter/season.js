"use strict";
// All prices and quantities are integers. Both projects get the same market calendar.
(function(root){
 const days=[
   ['晴湾',  1,2, 3,5, 3,23],
   ['东风',  1,4, 2,8, 4,30],
   ['阵雨',  0,2, 3,4, 2,15],
   ['热浪',  3,7, 4,9, 5,42],
   ['阴天',  0,3, 2,6, 3,21],
   ['雾港',  1,2, 1,4, 4,24],
   ['热浪',  3,6, 4,9, 5,39],
   ['落霞',  2,4, 3,7, 4,33]
 ].map(([sky,heat,rate,near,price,far,ticket],n)=>Object.freeze({day:n+1,sky,heat,rate,near,price,far,ticket}));
 const limits={rent:5,dispatch:3,freezer:4,hold:6, press:17,liner:12, target:105, sailings:6};
 const initial={day:1,cash:32,due:0,whole:2,chips:1,press:false,liner:false,sails:0,mode:'open'};
 const spec=Object.freeze({days:Object.freeze(days),limits:Object.freeze(limits),initial:Object.freeze(initial)});
 if(typeof module!=='undefined'&&module.exports)module.exports=spec;
 else root.Briefing=spec;
})(globalThis);
