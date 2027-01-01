// The named starts, sorted by neighbourhood for the opening and the pause
// map. ride-starts.js keeps the positions and both names.
import {districts,rideStart} from './ride-starts.js';

const groups=[
  ['school','Clifford School','祈福英语实验学校','academy schoolcourt yardride northgarage xueyuan xueyuannorth'],
  ['luyi','Lüyi and Qianse Garden','绿怡花园 · 千色园','parkride brickride ride18 turn18 ride9'],
  ['zones','Zones A to E','A至E区','aqu fuxiang10 bqu fulin11 cqu fuhua22 equ'],
  ['lake','Clifford Lake','祈福湖','lakewalk northbank westbank southcourt sailwalk lakeplaza lakepier'],
  ['yihu','Yihuwan and Hupan','倚湖湾 · 湖畔豪庭','yihu yihugardens lakeside kindergate playride haojing haojingsouth hupangap'],
  ['hujing','Lake View and Kangyi','湖景居 · 康怡居','hujing hujing12 hu18 hujingrise hujing1 lakebend station firecourt kangyi kywalk'],
  ['tianhu','Tianhu and Funing Road','天湖居 · 福宁路','tianhu tianhuroad elite serenity yuxian yuxiangate yuxianfield coveredwalk'],
  ['haiqing','Haiqing, Kornville and Xiaofeng','海晴居 · 康怡雅园 · 晓峰园','haiqing fanentry palmbank kornville tileclimb upperclimb xiaofeng peakdrive peakreturn'],
  ['hills','Spring Garden and the west hills','山泉居 · 迎风阁 · 月明轩','shanquan seventh springbridge yueming moonentry moonwalk breeze breezeentry rainbowdrive crescent clubdrive yuzhengride gymroad carelane yuxiu yuxiuclimb yuxiuentry'],
  ['mingdu','Mingdu','祈福名都','mingdu mingduentry estates estatesdrive'],
  ['mall','Wonderland and the clubs','缤纷世界 · 会所','wonderland hongfubridge mingwang club culture tenniscourt hoopcourt hongfutunnel fuhuaride'],
  ['north','Main gate and the north','正门 · 北区','maingate hospital hospitalcrossing fuyi huoli huoliwalk terminal office metrob jinshan busyard shelters yard depotlane']
];
export function placeGroups(){
  const names=new Map();
  for(const [,,rows] of districts)for(const [id,en,zh] of rows)names.set(id,{en,zh});
  return groups.map(([id,en,zh,ids])=>({id,en,zh,places:ids.split(' ').map(key=>{
    const hash='#'+key;
    return {hash,...names.get(key),...rideStart(hash)};
  })}));
}
const plain=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\s·.]/g,'');
// Search both languages at once. A neighbourhood's name finds all of it.
export function findPlaces(groups,query){
  const q=plain(query);
  if(!q)return groups;
  return groups.map(g=>plain(g.en+g.zh).includes(q)?g:
    {...g,places:g.places.filter(p=>plain(p.en+p.zh).includes(q))}).filter(g=>g.places.length);
}

// The last choice survives a visit. Anything unreadable counts as none.
const key='qf-start';
export function readStart(store,box){
  try{
    const v=JSON.parse(store.getItem(key));
    if(!v||!Number.isFinite(v.x)||!Number.isFinite(v.z))return null;
    if(box&&(v.x<box[0]||v.x>box[1]||v.z<box[2]||v.z>box[3]))return null;
    return {x:v.x,z:v.z,h:Number.isFinite(v.h)?v.h:undefined,
      place:typeof v.place==='string'&&/^#[a-z0-9]+$/.test(v.place)?v.place:undefined,
      resident:typeof v.resident==='string'?v.resident:undefined};
  }catch{return null}
}
export function writeStart(store,{x,z,h,place,resident}){
  try{store.setItem(key,JSON.stringify({x:+x.toFixed(2),z:+z.toFixed(2),h,place,resident}))}catch{}
}
export const readResident=store=>{try{return store.getItem('qf-resident')}catch{return null}};
export const writeResident=(store,id)=>{try{store.setItem('qf-resident',id)}catch{}};
