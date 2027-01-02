// The places the two maps know: a few favourites for the opening, then every
// named start, school spot, room and street for the menu's one search box.
import {districts,rideStart} from './ride-starts.js';
import {campusStops} from './campus-grounds.js';
import {streetStops} from './campus-street.js';
import {showcaseStops,facilityStops} from './international-plan.js';
import {schoolDirectory} from './school-directory.js';
import {doorFor} from './school-entries.js';
import {normalize,streetName} from './explore-places.js';

export const favourites=[
  ['#schoolcourt','Clifford School','祈福英校'],['#xueyuan','Xueyuan Road','学院路'],['#parkride','Qianse Garden','千色园'],
  ['#lakewalk','Clifford Lake','祈福湖'],['#wonderland','Wonderland','缤纷世界'],['#maingate','Main gate','正门']
].map(([hash,en,zh])=>({hash,en,zh,...rideStart(hash)}));
export const namedStarts=()=>districts.flatMap(([,,rows])=>rows.map(([id,en,zh])=>({hash:'#'+id,en,zh,...rideStart('#'+id)})));
// Everywhere the search box can send someone. `dot` marks those the map shows:
// named starts always, school spots once they stand apart. Rooms share a door.
export function allPlaces(roads=[]){
  const spot=(tag,s,dot)=>({hash:'#'+tag+'/'+s.id,en:s.en,zh:s.zh,x:s.x,z:s.z,h:s.h,dot});
  const school=' Clifford School 祈福英语实验学校 祈福英校';
  // A favourite keeps its short name. Its longer one still finds it.
  const list=namedStarts().map(p=>{
    const f=favourites.find(f=>f.hash===p.hash);
    return {...p,...f,also:f&&p.en+' '+p.zh,dot:1};
  });
  for(const s of campusStops)list.push({...spot('campus',s,2),also:school});
  for(const s of streetStops)list.push({...spot('xueyuan',s,2),also:' Xueyuan Road 学院路'});
  for(const [id,en,zh,also] of schoolDirectory){
    const d=id==='lower'?campusStops[0]:doorFor(id);
    list.push({hash:'#school/'+id,en,zh,x:d.x,z:d.z,also:also+school});
  }
  for(const s of showcaseStops)list.push({...spot('showcase',s),en:s.id+' · '+s.en,zh:s.id+' · '+s.zh,also:' Open Day 开放日 International 国际楼'+school});
  for(const s of facilityStops){
    const no=/^\d/.test(s.id)?s.id+' · ':'';
    list.push({...spot('showcase',s),en:no+s.en,zh:no+s.zh,also:' International 国际楼'+school});
  }
  const longest=new Map();
  for(const r of roads)if(r.n&&r.c>=3&&r.c<=8&&!(longest.get(r.n)?.len>=r.len))longest.set(r.n,r);
  const known=new Map(list.map(p=>[p.en,p]));
  for(const [zh,r] of longest){
    const en=streetName(zh),same=known.get(en);
    if(same){same.also=(same.also||'')+' '+zh;continue}
    // The vertex nearest the middle is always on the street itself.
    const i=Math.max(0,r.L.findIndex(v=>v>=r.len/2)),[x,z]=r.p[i];
    known.set(en,list[list.push({en,zh,x,z})-1]);
  }
  for(const p of list)p.key=normalize(p.en+' '+p.zh+' '+(p.also||''));
  return list;
}
// One flat list. Before anything is typed the favourites lead. After that come
// the exact name, names that begin with it, places and streets, nearest first.
export function findPlaces(list,query,from){
  const q=normalize(query),words=query.split(/\s+/).map(normalize).filter(Boolean);
  const named=f=>p=>f(normalize(p.en))||f(normalize(p.zh)),exact=named(n=>n===q),begins=named(n=>n.startsWith(q));
  const rank=p=>q?exact(p)?0:begins(p)?1:p.hash?2:3:favourites.some(f=>f.hash===p.hash)?0:p.hash?2:3;
  return list.filter(p=>words.every(w=>p.key.includes(w))).map(p=>[p,rank(p),Math.hypot(p.x-from.x,p.z-from.z)])
    .sort((a,b)=>a[1]-b[1]||a[2]-b[2]).map(r=>r[0]);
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
