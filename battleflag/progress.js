/* Each pass grants one first-clear reward and retains the player's best star result. */
(function(host){
'use strict';
const primaryKey='mosswatch-campaign-v6';
const kinds=['guard','bomb','spear','bow'],recruits=['bomb','spear'];
const validStar=n=>Number.isInteger(n)&&n>=1&&n<=3;
function campaign(storage,nodes,stages,rookie=false){
 const key=rookie?primaryKey+'-rookie':primaryKey;
 let memory,storageWritable=true;
 const numbers=stages.map((s,i)=>i+1),byId=new Map(nodes.map(n=>[n.id,n]));
 const valid=list=>numbers.filter(n=>Array.isArray(list)&&list.includes(n));
 const sumAwards=awards=>awards.reduce((sum,id)=>sum+stages[id-1].reward,0);
 const invested=learned=>learned.reduce((sum,id)=>sum+byId.get(id).cost,0);
 const available=state=>sumAwards(state.awards)-invested(state.learned);
 function read(name){try{return JSON.parse(storage?.getItem(name)||'null')}catch{return null}}
 function persist(s){
  memory=s;
  try{storage?.setItem(key,JSON.stringify(s));storageWritable=true}catch{storageWritable=false}
  return s
 }
 function roster(s=load()){
  const owned=new Set(['guard',...s.veterans]);
  if(s.firstRecruit)owned.add(s.firstRecruit);
  if(s.clears.includes(2))for(const k of recruits)owned.add(k);
  if(s.clears.includes(3))owned.add('bow');
  return kinds.filter(k=>owned.has(k))
 }
 function offer(s=load()){
  if(!s.clears.includes(1))return [];
  const owned=roster(s);
  return recruits.some(k=>owned.includes(k))?[]:recruits.slice()
 }
 function recruit(kind){
  const s=load();if(!offer(s).includes(kind))return false;
  s.firstRecruit=kind;s.unreadUnits.push(kind);persist(s);return true
 }
 function normalize(raw){
  const clears=valid(raw.clears),awards=valid([...valid(raw.awards),...clears]);
  const s={clears,awards,learned:[],stars:{},firstRecruit:clears.includes(1)&&recruits.includes(raw.firstRecruit)?raw.firstRecruit:null,
   veterans:kinds.filter(k=>Array.isArray(raw.veterans)&&raw.veterans.includes(k))};
  for(const id of clears)if(validStar(raw.stars?.[id]))s.stars[id]=raw.stars[id];
  for(const n of nodes)if(Array.isArray(raw.learned)&&raw.learned.includes(n.id)&&(!n.requires||s.learned.includes(n.requires))&&available(s)>=n.cost)s.learned.push(n.id);
  s.unreadPoints=Math.max(0,Math.min(available(s),Number.isInteger(raw.unreadPoints)?raw.unreadPoints:0));
  s.unreadUnits=roster(s).filter(k=>Array.isArray(raw.unreadUnits)&&raw.unreadUnits.includes(k));
  return s
 }
 // Earlier versions opened the whole roster for each reachable pass, including trained recruits.
 function migrate(raw){
  const s=normalize(raw);
  if(s.clears.length||s.awards.length){
   s.veterans=['bomb'];
   if(unlocked(2,s))s.veterans.push('spear');
   if(numbers.some(id=>id>=3&&unlocked(id,s)))s.veterans.push('bow');
   for(const id of s.learned){const k=byId.get(id).kind;if(!s.veterans.includes(k))s.veterans.push(k)}
   s.unreadUnits=kinds.filter(k=>roster(s).includes(k)&&Array.isArray(raw.unreadUnits)&&raw.unreadUnits.includes(k))
  }
  return persist(s)
 }
 function load(){
  const raw=(storageWritable&&read(key))||memory;
  if(raw)return normalize(raw);
  if(rookie)return persist(normalize({}));
  const prior=read('mosswatch-campaign-v5')||read('mosswatch-campaign-v4');
  if(prior)return migrate(prior);
  const old=read('mosswatch-campaign-v3'),legacyClears=read('mosswatch-clear-v1')||{},legacyAwards=read('mosswatch-training-v2')||{};
  const ids=[1,2,3],map=id=>[0,1,3,5][id];
  const clears=ids.filter(i=>old?old.clears?.includes(i):legacyClears[i]).map(map);
  const awards=ids.filter(i=>old?old.awards?.includes(i):Object.hasOwn(legacyAwards,i)).map(map);
  return migrate({clears,awards,learned:old?.learned||[]})
 }
 function unlocked(id,s=load()){return numbers.includes(id)&&(id===1||s.clears.includes(id-1)||s.clears.includes(id))}
 function clear(id,stars){
  const s=load();
  if(!unlocked(id,s)||(id>1&&offer(s).length)||(stars!==undefined&&!validStar(stars)))return 0;
  const fresh=!s.awards.includes(id),before=new Set(roster(s));
  if(!s.clears.includes(id))s.clears.push(id);
  if(fresh){s.awards.push(id);s.unreadPoints+=stages[id-1].reward}
  for(const k of roster(s))if(!before.has(k)&&!s.unreadUnits.includes(k))s.unreadUnits.push(k);
  if(validStar(stars)&&stars>(s.stars[id]||0))s.stars[id]=stars;
  persist(s);return fresh?stages[id-1].reward:0
 }
 function learn(id){
  const s=load(),n=byId.get(id);
  if(!n||!roster(s).includes(n.kind)||s.learned.includes(id)||available(s)<n.cost||(n.requires&&!s.learned.includes(n.requires)))return false;
  s.learned.push(id);persist(s);return true
 }
 function resetTraining(){
  const s=load(),points=invested(s.learned);
  if(points){s.learned=[];persist(s)}
  return points
 }
 function readPoints(){const s=load();if(s.unreadPoints){s.unreadPoints=0;persist(s)}}
 function meet(kind){const s=load();if(s.unreadUnits.includes(kind)){s.unreadUnits=s.unreadUnits.filter(k=>k!==kind);persist(s)}}
 return {load,clear,learn,resetTraining,available,unlocked,roster,offer,recruit,readPoints,meet}
}
host.MossProgress={campaign};if(typeof module==='object')module.exports=host.MossProgress;
})(typeof window==='object'?window:globalThis);
