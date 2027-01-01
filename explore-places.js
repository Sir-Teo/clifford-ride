import {atriumStops,lobby} from './campus-map-start.js';
import {groundRooms} from './international-ground.js';
import {streetStops} from './campus-street.js';
import {avenueStops} from './luyi-crossings.js';
import {labelSections} from './villa-streets.js';
import {campusStops} from './campus-grounds.js';
import {schoolDirectory} from './school-directory.js';
import {at,pts} from './road-surface.js';
import {districts,rideStart} from './ride-starts.js';
import {photoStops} from './explore-photos.js';

// English map names follow the ride directory. Retain the imported names
// outside Clifford and the Chinese names used for district lookups.
const neighbourhoods={
  A区:'Zone A',B区:'Zone B',C区:'Zone C',D区:'Zone D',E区:'Zone E',
  康怡雅园:'Kornville',海晴居:'Haiqing',山泉居:'Spring Garden',活力花园:'Huoli Garden',活力花园二期:'Huoli Garden II',
  青怡居:'Qingyi',康怡居:'Kangyi',湖景居:'Lake View',天湖居:'Tianhu',湖畔豪庭:'Hupan',倚湖湾:'Yihuwan',
  绿怡花园:'Lüyi Garden',绿怡居:'Lüyi',翠怡居:'Cuiyi',迎风阁:'The Breeze',倚云居:'Rainbow Court',
  祈福缤纷汇:'Binfenhui',祈福名都:'Mingdu','祈福·半山臻品':'Banshan Zhenpin','祈福·名望天下':'Mingwang Tianxia'
};
export const districtName=zh=>neighbourhoods[zh]||zh;
const lakeNames=['祈福湖','Clifford Lake'],parkNames=['千色园','Qianse Garden'],luyiNames=['绿怡居','Lüyi'],cuiyiNames=['翠怡居','Cuiyi'];
const hongfuRoad=['鸿福路','Hongfu Road'],fuyinRoad=['福荫路','Fuyin Road'],academyRoad=['学院路','Xueyuan Road'],southRoad=['绿怡南路','Lüyi South Road'];
export const walkArea=r=>r?.campus==='xueyuan'?academyRoad:r?.campus==='luyisouth'?southRoad:r?.campus==='fuyin'?fuyinRoad:r?.campus==='hongfu'?hongfuRoad:
  r?.park?parkNames:r?.shore?lakeNames:r?.luyi?luyiNames:r?.cuiyi?cuiyiNames:null;
// Road 4 serves the six shared gates along 绿怡南路.
const entries=[null,...['一','二','三','南','五','六','七','八','九','十','十一','十二','十三',null,'十五','十六','十七'].map((n,i)=>
  i===3?['南路院门','South Rd entrance']:[n+'街院门',(i+1)+(['st','nd','rd'][i]||'th')+' St entrance'])];
export const walkTitle=r=>r?.title||entries[r?.luyi||r?.cuiyi]||null;
const streets={
  千色园:'Qianse Garden',
  豪景西路:'Haojing West Road',倚湖路:'Yihu Road',倚湖街:'Yihu Street',青怡路:'Qingyi Road',
  康怡径:'Kangyi Path',双帆亭步道:'Twin Sails Walk',祈福大道:'Clifford Avenue',绿怡南路:'Lüyi South Road',市广路:'Shiguang Road',福荫路:'Fuyin Road',
  鸿福路:'Hongfu Road',福宁路:'Funing Road',福怡路:'Fuyi Road',福华路:'Fuhua Road',福临路:'Fulin Road',
  学院路:'Xueyuan Road',学艺路:'Xueyi Road',绿怡东路:'Lüyi East Road',耀福街:'Yaofu Street',
  环湖南路:'South Lake Road',环湖北路:'North Lake Road',环湖西路:'West Lake Road',湖景路:'Hujing Road',湖景径:'Lakeview Path',
  毓秀东路:'Yuxiu East Road',毓秀西路:'Yuxiu West Road',金山大道西:'Jinshan Avenue West',
  新光快速路:'Xinguang Expressway',广台高速:'Guangtai Expressway',祈福天湖路:'Tianhu Road'
};
const prefixes={海晴:'Haiqing',祈福天湖:'Tianhu',山泉居:'Spring Garden',绿怡花园:'Lüyi',绿怡:'Lüyi',福临:'Fulin',福祥:'Fuxiang',福华:'Fuhua',湖景:'Hujing',
  蝶舞:'Diewu',康怡:'Kangyi',青怡:'Qingyi',翠湖:'Cuihu',天湖:'Tianhu',倚湖湾:'Yihuwan'};
function digits(s){
  return s.replace(/[一二三四五六七八九十]+/g,v=>{
    const n=x=>'〇一二三四五六七八九'.indexOf(x);
    if(v.length===1&&v!=='十')return n(v);
    const t=v.split('十');
    return t.length===2?10*(n(t[0])||1)+n(t[1]):v;
  });
}
export function streetName(n){
  if(streets[n])return streets[n];
  const m=digits(n).match(/^(.+?)(\d+)(街|路)$/);
  if(!m||!prefixes[m[1]])return n;
  const k=+m[2],suffix=k%100>=11&&k%100<=13?'th':['th','st','nd','rd'][k%10]||'th';
  return prefixes[m[1]]+' '+k+suffix+(m[3]==='街'?' Street':' Road');
}
export const normalize=s=>digits(s.toLowerCase().normalize('NFD')).replace(/新邨/g,'新村')
  .replace(/[\s.·\u0300-\u036f]/g,'').replace(/(\d+)(st|nd|rd|th)/g,'$1');
const pinStarts={'千色园':'#parkride','祈福湖':'#lakewalk','祈福大道正门':'#maingate','市广路站':'#metrob',
  '祈福水上世界':'#club','祈福名都':'#mingduentry','绿怡花园十八街':'#ride18'};
const nearbyPhoto={'#sailwalk':'#sails','#parkride':'#tortoise','#brickride':'#brickwalk','#lakewalk':'#lakeview','#ride18':'#pan18','#turn18':'#pan18'};
function icon(n,type){
  if(/医院/.test(n))return 'hospital';
  if(/学校|幼儿园|中学|小学/.test(n))return 'school';
  if(/千色园|公园|山$/.test(n))return 'park';
  if(/祈福湖|水上世界/.test(n))return 'lake';
  if(/路站|交通中心/.test(n))return 'metro';
  if(/缤纷世界|市场/.test(n))return 'market';
  return type;
}
// Older addresses use 街 for the numbered roads in 翠湖居.
function cuihuAliases(n){
  const row=n.slice(2,-1);
  return '翠湖居'+row+'路 翠湖居'+row+'街 翠湖'+row+'街';
}
export function catalogue({D,roads,mapRoads=roads,box},pins){
  const all=[],seen=new Set(),addresses=new Map();
  function add(p){
    if(!p.zh||p.x<box[0]||p.x>box[1]||p.z<box[2]||p.z>box[3])return;
    const id=p.zh+'|'+p.x+'|'+p.z;
    if(seen.has(id))return;
    seen.add(id);
    p.en||=p.zh;
    // Keep the existing ride and exterior camera bookmarks independent.
    // A classroom reconstruction has no surveyed eye or map coordinates.
    if(!p.photo&&p.type!=='ground'&&p.zh==='祈福英语实验学校'){
      p.start='#walkschool';
      p.alias=(p.alias||'')+' 祈福英校 英校 Clifford School';
    }
    p.key=normalize(p.en+' '+p.zh+' '+(p.alias||''));
    p.start||=pinStarts[p.zh];
    p.photo||=nearbyPhoto[p.start];
    p.icon=p.type==='view'?'camera':icon(p.zh,p.type==='photo'?'poi':p.type);
    all.push(p);
    if(p.type==='street'&&p.r.source)addresses.set(normalize(p.zh),p);
    if(p.type==='zone'&&p.en!==p.zh)addresses.set(normalize(p.en),p);
  }
  for(const p of pins)add({...p,type:'poi',pr:p.zh==='千色园'?-1:p.pr});
  for(const [zh,en,x,z] of D.pois)add({zh,en,x,z,type:'poi',pr:3});
  let cuiyi;
  for(let [name,x,z] of D.zones){
    const zh=name.replace(/^祈福新[村邨]/,'');
    // Zone 34 spans two neighbourhoods. Use the middle of a through
    // street on each side of Eleventh. See docs/qinglu-evidence.md.
    if(zh==='绿怡居'&&roads[594]?.n==='绿怡十一街'&&roads[591]?.n==='绿怡六街'&&roads[596]?.n==='绿怡十三街'){
      [x,z]=at(roads[591],roads[591].len/2);
      cuiyi=at(roads[596],roads[596].len/2);
    }
    add({zh,en:districtName(zh),x,z,alias:name,type:'zone',pr:4});
  }
  const street=new Map();
  const qingyi=new Map(mapRoads.filter(r=>r.qingyi).map(r=>[r.n,r]));
  const district=districtNames(D.zones,roads);
  // Preserve existing catalogue order for history entries.
  for(const r of roads)if(r.n)street.set(r.n,null);
  const original=street.size,labelRoads=roads.flatMap(labelSections);
  for(const r of labelRoads)if(r.n){
    const best=street.get(r.n);
    if(!best||best.len<r.len)street.set(r.n,r);
  }
  function addStreet([zh,r]){
    if(!r)return;
    const [x,z]=at(r,r.len/2);
    const east=qingyi.has(zh)||r.i===677&&zh==='翠湖二十五路';
    const alias=qingyi.has(zh)?'青怡居'+zh.slice(2):zh.startsWith('翠湖')&&zh.endsWith('路')
      ?cuihuAliases(zh)+(r.i===677?' 翠湖二十五路东 Cuihu 25 East':''):undefined;
    add({zh:zh+(east?'（东）':''),en:streetName(zh)+(east?' · East':''),x,z,type:'street',r,
      alias});
  }
  const entries=[...street];
  entries.slice(0,original).forEach(addStreet);
  // Several oval signs carry the same number on the two sides of
  // Spring Garden. Keep each approach searchable at its own position.
  const walks=mapRoads.filter(r=>r.foot&&r.n&&!r.verge);
  for(const r of walks){
    const [x,z]=at(r,r.len/2),en=streetName(r.n);
    const pair=r.qingyi?street.get(r.n):walks.find(t=>t!==r&&t.n===r.n);
    let suffix='',side='';
    if(pair){
      const west=x<at(pair,pair.len/2)[0];
      suffix=west?'（西）':'（东）';
      side=west?' · West':' · East';
    }
    const alias=r.qingyi?'青怡居'+r.n.slice(2):'Shanquan '+en.slice('Spring Garden '.length);
    add({zh:r.n+suffix,en:en+side,x,z,type:'street',r,alias});
  }
  for(const [,,entries] of districts)for(const [id,en,zh] of entries){
    const start='#'+id,p=rideStart(start);
    if(p){
      const ride={zh,en,x:p.x,z:p.z,type:'ride',start};
      add(ride);
      // Preserve exact English bookmarks when a road or zone shares the name.
      if(ride.key&&(en===districtName(zh)||en===streetName(zh)))addresses.set(normalize(en),ride);
    }
  }
  for(const [zh,x,z,floors,id,access,approach,turnAround] of D.buildings){
    const villa=zh==='绿怡花园十八街2号',mart=zh==='福荫路 · 便利店';
    const en=villa?'No. 2 · Lüyi 18th Street':mart?'Fuyin Road · Convenience store':undefined;
    // The villa faces 18th Street. Its side lane happens to be closer.
    const entrance=villa?street.get('绿怡花园十八街'):mart?street.get('福荫路'):undefined;
    const building={zh,en,x,z,floors,id,entrance,type:'building'};
    // Other districts reuse these short addresses. Resolve only Qingyi
    // rows, including the west arm that stops at the kettle fountain.
    const match=district&&zh.match(/^([一二三五六七八九十]街)(\d+)栋$/);
    // Bare tower numbers repeat across the estate. Keep the map label
    // short while identifying the neighbourhood in the search and dock.
    const tower=zh.match(/^(\d+)[座栋]$/);
    if(tower){
      const area=district(x,z),name=neighbourhoods[area];
      if(name){
        const num=tower[1],local=area.replace(/^祈福·?/,'');
        building.zh=area+zh;
        building.en=name+' · Tower '+num;
        building.short={zh,en:num};
        building.alias=local+zh+' '+name+' '+num;
        for(const text of [building.zh,local+zh,building.en,name+' '+num])
          addresses.set(normalize(text),building);
      }
    }
    if(match&&district(x,z)==='青怡居'){
      const [,row,num]=match,n='青怡'+row,walk=qingyi.get(n);
      if(walk){
        building.entrance=x>walk.p.at(-1)[0]&&street.has(n)?street.get(n):walk;
        building.zh='青怡'+zh;
        building.en=streetName(n)+' · Block '+num;
        const code='Qingyi '+digits(row[0])+'-'+num;
        building.alias='青怡居'+zh+' '+code;
        building.short={zh,en:streetName(n).slice(7).replace(' Street',' St')+' · '+num};
        // A short number can also prefix 10, 11, 12, etc. Keep partial
        // results available while giving the chosen address first place.
        for(const text of [building.en,code])addresses.set(normalize(text),building);
      }
    }
    // The way's addr:street identifies the home. The extra road index
    // is often a different, unnamed lane on the entrance side.
    const garden=Number.isInteger(access)&&roads[access]&&
      zh.match(/^(康怡径|康怡[一二三五六]街|蝶舞[七八九十]街)(\d+)栋(?:（([南北])排）)?$/);
    if(garden){
      const [,row,num,side]=garden,en=streetName(row);
      const base=en+' · Block '+num;
      const code=en.replace(/(\d+)(?:st|nd|rd|th) Street/,'$1')+'-'+num;
      const suffix=side?(side==='北'?'North':'South'):'';
      building.entrance=roads[access];
      building.approach=approach;
      building.turnAround=turnAround;
      if(side)building.sharedNumber=true;
      building.en=base+(suffix?' · '+suffix:'');
      const short=en.replace(' Street',' St')+' · '+num;
      building.caption={en:side?code+' '+suffix:short};
      building.short={zh:row==='康怡径'?zh:zh.slice(2),en:short.replace(/^(Kangyi|Diewu) /,'')};
      const local=row.startsWith('康怡')?'康怡居'+zh.slice(2):'蝶舞轩'+zh.slice(2);
      building.alias=[local,code,suffix,row+num+'号',local.replace('栋','号'),en+' '+num].join(' ');
      if(!side)for(const text of [base,code,en+' '+num])addresses.set(normalize(text),building);
    }
    if(zh==='海晴居会所'){
      building.en='Watermark Clubhouse';
      building.alias='Haiqing Clubhouse';
      building.entrance=roads[455];
    }
    if(mart)building.look={x:406.46,z:54.38,h:-Math.PI/2};
    if(villa){
      building.photo='#no2';
      building.start='#turn18';
    }
    add(building);
  }
  // Preserve the original address and district matches ahead of related
  // views. For a balcony, the nearest lane may be across the next block.
  for(const p of photoStops){
    add({...p,type:'photo',entrance:street.get(p.road),alias:p.alias+' '+p.photo+' photos photo views 照片 实景视角'});
  }
  // Preserve address, street and reference photo priority. Each additional
  // gallery location points to an established, rideable start in that area.
  for(const [area,areaZh,rows] of D.views||[]){
    for(const [photo,en,zh,start,x,z] of rows)
      add({en,zh,x,z,start,photo,type:'view',pr:5,alias:photo+' '+area+' '+areaZh});
  }
  const cameras=new Map(all.filter(p=>p.type==='photo'||p.type==='view').map(p=>[p.photo,p]));
  // Only a room with a mapped ground entrance can leave the school pin.
  const school=all.find(p=>p.start==='#walkschool'&&p.zh==='祈福英语实验学校');
  if(school)for(const [id,en,zh,aliases] of schoolDirectory){
    const alias=aliases.split(' ').map(word=>(/[a-z]/i.test(word)?'Clifford School ':'祈福英校')+word).join(' ');
    const look=id==='well'?lobby:undefined;
    add({type:'room',x:look?.x??school.x,z:look?.z??school.z,look,en:'Clifford School · '+en,zh:'祈福英校 · '+zh,
      tour:'#school/'+id,alias:'#school/'+id+' 祈福英语实验学校'+zh+' '+aliases+' '+alias});
  }
  // Search-only outdoor walks use the existing directory. Do not add
  // another layer of symbols over the school or reorder saved entries.
  if(school)for(const {id,en,zh,x,z} of campusStops){
    const start='#campus/'+id;
    add({type:'ground',x,z,en,zh,start,alias:start+' Clifford School '+en+' 祈福英校'+zh});
  }
  if(school)for(const {id,en,zh,x,z} of streetStops){
    const start='#xueyuan/'+id;
    add({type:'ground',x,z,en,zh,start,alias:start+' Xueyuan Road '+en+' College Road '+en+' 学院路'+zh});
  }
  if(school)for(const look of [...groundRooms,...atriumStops]){
    const {en,zh,x,z,start}=look;
    add({type:'ground',x,z,en,zh,start,look,alias:start+' Clifford School '+en+' 国际楼'+zh});
  }
  if(cuiyi)add({zh:'翠怡居',en:districtName('翠怡居'),x:cuiyi[0],z:cuiyi[1],alias:'祈福新邨翠怡居',type:'zone',pr:4});
  entries.slice(original).forEach(addStreet);
  // The B section separates two 福华 stretches on 17th and 18th.
  // Keep the longer D section and offer the western C section too.
  for(const r of labelRoads)if(r.source&&r.n===r.source.n&&street.get(r.n)!==r){
    const [x,z]=at(r,r.len/2),zone=district(x,z);
    add({zh:r.n+'（'+zone+'）',en:streetName(r.n)+' · '+districtName(zone),x,z,type:'street',r});
  }
  for(const r of mapRoads)if(r.villa&&r.title){
    // The middle of the C walk is a road crossing. Start on the first tiled link.
    const [x,z]=at(r,(r.villa==='C区'?r.L[1]:r.len)/2);
    add({zh:r.villa+' · '+r.title[0],en:districtName(r.villa)+' · '+r.title[1],
      alias:r.villa+'花园步道 '+districtName(r.villa)+' Garden walk',x,z,type:'street',r});
  }
  // Disconnected stretches with the same imported name. Retain the
  // existing primary matches and append the other street entrances.
  for(const [id,zh,zone] of [[684,'福华二十街','C区'],[706,'福华二十一街','D区'],[651,'翠湖二十五路','西']]){
    const r=roads[id];
    if(r?.n!==zh||r===street.get(zh))continue;
    const [x,z]=at(r,r.len/2),en=streetName(zh),west=zone==='西';
    add({zh:zh+'（'+zone+'）',en:en+' · '+(west?'West':districtName(zone)),x,z,type:'street',r,
      alias:west?cuihuAliases(zh)+' 翠湖二十五路西 Cuihu 25 West':zone+zh+' '+districtName(zone)+' '+en});
  }
  // The green D plates use local numbers. Nineteenth stands beside
  // 绿怡南路, whose imported name stays on the map and in directions.
  if(roads[4]?.n==='绿怡南路'&&roads[258]?.n==='福华十七街'&&roads[709]?.n==='福华十八街'){
    for(const [number,word,x,z,h] of [
      ['十七','Seventeenth',858,-1.8,1.75],['十八','Eighteenth',858,38.1,1.96],['十九','Nineteenth',880.43,85,Math.PI]
    ]){
      const zh='第'+number+'街',en=digits(number)+'th Street';
      add({zh:'D区 · '+zh+'路牌',en:'Zone D · '+en+' sign',x,z,type:'view',look:{x,z,h},
        alias:word+' Street D区'+number+'街 '+(number==='十九'?'绿怡南路':'')});
    }
  }
  for(const r of mapRoads)if(r.garden&&r.title){
    // Face the basin on arrival, avoiding a heading flip at exactly halfway.
    const [x,z]=at(r,r.len*(r.garden==='绿怡南路'?.46:.5)),en=districtName(streetName(r.garden));
    add({zh:r.garden+' · '+r.title[0],en:en+' · '+r.title[1],x,z,type:'street',r,
      caption:{zh:r.title[0],en:r.title[1].replace(' Road gate',' gate')},
      alias:r.garden==='E区'?'翠湖居 '+r.title[0]+' '+r.title[1]:'第十九街棕榈步道 19th Street palm walk'});
  }
  for(const r of mapRoads)if(r.title&&walkArea(r)){
    const [x,z]=at(r,r.len*(r.stop??.5)),[zh,en]=r.title;
    const area=walkArea(r);
    add({zh:area[0]+' · '+zh,en:area[1]+' · '+en,x,z,type:'street',r,caption:{zh,en},
      alias:r.luyi||r.cuiyi<100?'绿怡'+zh:undefined});
  }
  const avenue=mapRoads.find(r=>r.verge===8&&r.p.length>2);
  if(avenue)for(const [,z,[zh,en]] of avenueStops){
    const i=avenue.p.findIndex(p=>p[1]<=z);
    if(i<=0)continue;
    const [a,b]=avenue.p[i-1],[u,v]=avenue.p[i],x=a+(z-b)*(u-a)/(v-b);
    add({zh,en,x,z,type:'street',r:avenue,alias:'祈福大道 绿怡'+zh});
  }
  const rank=p=>p.type==='ground'?4:p.type==='room'?3:p.type==='view'?2:p.type==='photo'?1:0;
  const labels=all.filter(p=>p.pr!=null).sort((a,b)=>a.pr-b.pr);
  function search(query){
    const key=normalize(query);
    if(!key)return labels.slice(0,7);
    const address=addresses.get(key);
    return all.filter(p=>p.key.includes(key)).sort((a,b)=>
      Number(b===address)-Number(a===address)||
      Number(b.type==='ground'&&b.start===key)-Number(a.type==='ground'&&a.start===key)||
      Number(b.tour===key)-Number(a.tour===key)||
      Number(b.photo===key&&cameras.get(key)===b)-Number(a.photo===key&&cameras.get(key)===a)||
      rank(a)-rank(b)||
      Number(!a.key.startsWith(key))-Number(!b.key.startsWith(key))).slice(0,40);
  }
  return {search,labels,all,cameras,school,district,labelRoads};
}

export function districtNames(zones,roads){
  const edge=roads?.[594]?.n==='绿怡十一街'&&roads[594].p;
  const rings=zones.map(([name,,,r])=>{
    const ring=pts(r),xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1]);
    return {n:name.replace(/^祈福新[村邨]/,''),ring,left:Math.min(...xs),right:Math.max(...xs),
      top:Math.min(...zs),bottom:Math.max(...zs)};
  });
  return (x,z)=>{
    for(const {n,ring,left,right,top,bottom} of rings){
      if(x<left||x>right||z<top||z>bottom)continue;
      let inside=false;
      for(let i=0,j=ring.length-1;i<ring.length;j=i++){
        const [a,b]=ring[i],[c,d]=ring[j];
        if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)inside=!inside;
      }
      if(inside&&edge&&n==='绿怡居'){
        for(let i=1;i<edge.length;i++){
          const [l,a]=edge[i-1],[r,b]=edge[i];
          if(x<=r||i===edge.length-1)return z<a+(b-a)*Math.max(0,Math.min(1,(x-l)/(r-l)))?'翠怡居':'绿怡居';
        }
      }
      if(inside)return n;
    }
    return '';
  };
}
