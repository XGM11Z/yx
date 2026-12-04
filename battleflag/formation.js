/* A battleground can offer more posts than the number of squads that have arrived. */
(function(host){
 'use strict';
 function position(stage,slot){
  const row=slot>=3?1:0,lane=stage===1?1:slot%3;
  const x=stage===1?(slot%3===0?165:219):[90,192,294][lane];
  return {x,y:row===0?180:225,lane,row}
 }
 function slots(stage,lanes){return stage===1?[0,4]:[0,1,2,3,4,5].filter(slot=>lanes.includes(slot%3))}
 function capacity(round,stage){return stage===1?2:Math.min(4,2+round)}
 host.MossFormation={position,slots,capacity};
 if(typeof module==='object')module.exports=host.MossFormation;
})(typeof window==='object'?window:globalThis);
