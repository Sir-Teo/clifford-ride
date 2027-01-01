// Estate positions are fitted to the modelled glazing and stairs. Destination
// assignments and lobby dimensions are gameplay estimates, not a floor plan.
import {campusPose} from './international-axis.js';
import {studioDoors} from './international-plan.js';
import {passageRooms} from './school-passage.js';
import {readingDoors,hallMouth} from './school-reading-hall.js';
import {reading,upperFoyer} from './school-upper-foyer.js';
import {studyDoors} from './school-secondary-hall.js';
import {highFoyer,discussionBay} from './school-high-foyer.js';
import {gymDoorZ} from './school-apron.js';
import {sportsFoyer} from './school-sports-foyer.js';
import {schoolDirectory} from './school-directory.js';
import {highX,highZ} from './secondary-stair.js';
import {entries as southDoors} from './school-south-plan.js';
import {upperX,upperZ} from './upper-entry.js';

export const nearSchool=(x,z)=>x>140&&x<520&&z> -530&&z<230;

const east=Math.PI/2,west=-east;
export const foyers={
  upper:['Upper Elementary','小学高年级部','classroom','stacks','robotics','calligraphy','computers'],
  high:['Secondary studies','中学部','secondary','science','lab','dining','ca'],
  sports:['Recreation Center','体艺综合楼','arena','fitness','stage','hall','dance']
};
// Walking, directory shortcuts and labels all use the same open sills.
export const openRooms={theatre:'south',boarding:'south',cafeteria:'south',well:'wing',shelves:'wing',art:'wing',maker:'wing',drama:'wing',atrium:'lower',gym:'lower',garden:'lower',library:'lower',music:'lower',clinic:'lower',classroom:'upper',stacks:'upper',computers:'upper',robotics:'upper',calligraphy:'upper',ca:'high',secondary:'high',lab:'high',science:'high',dining:'high',dance:'sports',arena:'sports',fitness:'sports',stage:'sports',hall:'sports'};
export const entrances=[
  ...passageRooms,
  {id:'atrium',x:307.65,z:-95.46,h:Math.PI,inside:true},
  {id:'gym',x:307.2,z:-67.86,h:Math.PI,inside:true},
  {id:'upper',x:upperX,z:upperZ,h:0},
  {id:'high',x:highX,z:highZ,h:Math.PI},
  ...studioDoors.map(campusPose),
  {id:'sports',x:265,z:gymDoorZ,h:east},
  ...['theatre','boarding','cafeteria'].map(id=>({
    id,x:southDoors[id].x,z:southDoors[id].z,h:id==='boarding'?west:east
  }))
];
export function foyerDoors(id){
  if(id==='high')return [...studyDoors,{id:'ca',x:2.195,z:hallMouth,h:east}];
  if(id==='upper')return [{id:'classroom',x:0,z:-9.89,h:0},...readingDoors];
  return foyers[id].slice(2).map((id,i)=>i?
    {id,x:(i%2?-1:1)*2.195,z:i<=2?-3.13:-6.91,h:i%2?west:east}:
    {id,x:0,z:-9.89,h:0});
}
export const doorFor=id=>entrances.find(d=>d.id===id||foyers[d.id]?.slice(2).includes(id));
export const names=id=>foyers[id]||schoolDirectory.find(r=>r[0]===id).slice(1);

export function doorstep(door,back=1.44){
  const {x,z,h}=door;
  const p={x:x-Math.sin(h)*back,z:z+Math.cos(h)*back,h};
  if(door.storey!=null)p.storey=door.storey;
  return p;
}
// Walk towards the leaf. Passing across the mouth of a corridor or
// standing near an entrance while turning should never open it.
export function entering(doors,b){
  for(const d of doors){
    if(d.storey!=null&&d.storey!==(b.storey??0))continue;
    const x=d.x-b.x,z=d.z-b.z;
    if(x*x+z*z>1.65)continue;
    const s=Math.sin(d.h),c=Math.cos(d.h),a=x*s-z*c;
    if(a>=-.15&&a<.55&&Math.abs(x*c+z*s)<.74&&
      b.dx*s-b.dz*c>.35*Math.hypot(b.dx,b.dz))return d;
  }
}

const teal='#175f60',brass='#d9b778',cream='#f3ecdc',trim='#a9b4aa';
// Batch lettering into a single atlas for all doors in a given hall.
export function roomDoors(W,doors,originX=0,originZ=0,openExit=false){
  const {box,panel,art}=W;
  const count=doors.length;
  // Reduce notice lettering first so that the art on tablets, books
  // and classroom walls retains its resolution across the whole wing.
  const scale=doors.some(d=>d.id==='classroom')?(W.compact?.625:.8125):
    doors.some(d=>d.id==='ca'||d.id==='dining')?(W.compact?.75:.8125):1;
  art('doorLabels',512*scale,128*count*scale,g=>{
    if(scale!==1)g.scale(scale,scale);
    for(const [i,d] of doors.entries()){
      const [en,zh]=d.label|| (d.id==='stage'?['Spring concert','春季音乐会']:
        d.id==='hall'?['Badminton    4F    →','羽毛球馆    四楼    →']:d.id==='exit'?['Exit','出口']:names(d.id));
      g.fillStyle=d.id==='exit'?'#176947':'#155652';g.fillRect(0,128*i,512,128);
      g.fillStyle='#ffe2a9';g.fillRect(0,i*128+122,512,6);
      g.textAlign='center';g.fillStyle=cream;
      g.font='bold 50px sans-serif';g.fillText(zh,256,128*i+56,480);
      g.font='bold 34px sans-serif';g.fillText(en,256,128*i+103,474);
    }
  },true);
  for(const [i,d] of doors.entries()){
    const x=d.x-originX,z=d.z-originZ,a=-d.h,s=Math.sin(a),c=Math.cos(a);
    const b=(u,y,v,w,h,t,col,m='plain')=>box(m,x+u*c+v*s,y,z-u*s+v*c,w,h,t,col,a);
    const outside=d.id==='exit',lo=1-(i+1)/count,hi=1-i/count;
    if(outside&&openExit||openRooms[d.id]){
      // Only the name board spans the opening. Attach it to the lintel.
      const y=d.label?d.y:d.id==='hall'||d.id==='stage'?1.64:d.id==='dance'?2.667:outside?2.576:openRooms[d.id]==='sports'?2.56:2.482;
      b(0,y,-.074,1.76,.49,.088,teal);
      panel('doorLabels',x-s*.023,y+.03,z-c*.023,1.72,.425,a,cream,[[0,lo],[1,lo],[1,hi],[0,hi]]);
      continue;
    }
    b(0,.01,-.06,1.71,2.49,.17,'#324f53');
    for(const side of [-1,1]){
      b(.406*side,.016,.031,.786,2.388,.058,outside?'#7a735d':'#28716e');
      b(.406*side,1.071,.065,.534,1.158,.03,teal);
      b(.406*side,1.11,.082,.46,1.08,.015,outside?'#ffffff':'#9db4b1',outside?'outlook':'plain');
      b(.406*side,1.82,.091,.46,.033,.016,cream);
      b(.406*side,.015,.069,.776,.152,.022,trim,'metal');
      b(.091*side,.697,.103,.071,.39,.083,teal);
      b(.091*side,.737,.167,.034,.316,.065,brass,'metal');
      b(.857*side,.001,.01,.087,2.5,.21,trim);
    }
    b(0,2.405,.018,1.8,.087,.22,trim);
    b(0,2.517,.018,1.77,.473,.18,teal);
    panel('doorLabels',x+s*.115,2.54,z+c*.115,1.722,.423,a,cream,[[0,lo],[1,lo],[1,hi],[0,hi]]);
    b(0,.006,.538,1.59,.016,.836,teal);
    b(0,.023,.908,1.54,.004,.033,brass);
    for(const sign of [-1,1])
      box('plain',x+.55*s+.123*c*sign,.024,z+.55*c-.123*s*sign,.309,.006,.069,brass,a-sign*.5);
  }
}

// Short internal lobbies behind the existing glazed entrances. A central
// route leads to the main room and side aisles to the other subjects.
export function makeFoyer(W,id){
  const {box,panel,art}=W,b=(...args)=>box('plain',...args);
  // Side windows look out. Glass towards other rooms keeps its own colour.
  W.mats.hallPanes=W.frosted(.2);
  const col={sports:'#416388',high:'#35616e',upper:'#297967'}[id];
  const doors=foyerDoors(id);
  if(id==='upper'){
    // Bilingual sign pairs on the approach, actual door plates in the hall.
    for(const d of doors.slice(1)){
      const side=d.x<0?-1:1,west=side<0,far=Math.abs(d.x)>16;
      const [en,zh]=names(d.id);
      doors[doors.indexOf(d)]={id:d.id,x:2.26*side,h:side*east,z:-3.13,y:far?1.11:1.64,
        label:west?[en+' →',zh+' →']:['← '+en,'← '+zh]};
    }
  }
  if(id==='high'){
    // The four subject plates are now on the actual door heads.
    doors.splice(0,4,
      {id:'science',x:-2.27,z:-3.13,h:west,y:1.61,label:['Science and optics  →','科学实验室 · 物理实验室  →']},
      {id:'dining',x:-2.27,z:-3.13,h:west,y:1.095,label:['Classroom and dining  →','中学课室 · 餐厅  →']},
      {id:'secondary',x:0,z:-9.9,h:0,y:1.49,label:['←  2F   /   CA  →','←  科创长廊   /   CA  →']});
  }
  // The west foyer runs back far enough to keep the studio windows
  // within the surveyed wall. The last rug sits behind the open pair.
  const extra=id==='sports'?3.45:0,mid=-5+extra/2;
  b(0,-.15,mid,4.68,.15,10.42+extra,'#d9d3bf');
  b(0,3.27,mid,4.88,.18,10.52+extra,cream);
  for(let i=extra?-5:0;i<16;i++)b(0,.001,-.125-i*.65,4.68,.002,.009,'#aea48f');
  for(let j=-3;j<=3;j++)b(j*.665,.002,mid,.009,.002,10.4+extra,'#aea48f');
  b(0,2.5,.28+extra,4.82,.86,.18,cream);
  for(const s of [-1,1]){
    b(s*1.67,-.1,.28+extra,1.48,2.6,.18,cream);
    if(extra)continue;
    box('hallPanes',s*1.431,.204,.171,.89,2.23,.034,'#b0cbd1');
    for(const x of [.937,1.432,1.912])b(s*x,.014,.136,.054,2.502,.099,trim);
    for(let i=0;i<=4;i++)b(s*1.43,.155+i*.578,.139,1.014,.053,.087,trim);
    b(s*2.014,.002,.103,.184,2.544,.227,cream);
  }
  if(id!=='high'){
    const gap=extra?.925:.68;
    for(const s of [-1,1])b(s*(2.41+gap)/2,-.1,-10.12,2.41-gap,3.46,.18,cream);
    b(0,2.4,-10.12,2*gap,.96,.18,cream);
  }else b(0,-.1,-10.12,4.82,3.46,.18,cream);
  for(const s of [-1,1]){
    const x=2.4*s;
    // The CA classroom shares the last bays of the east wall. The
    // studio mirror has its own backing behind the sports hall wall.
    const shared=id==='high'&&s===1,dance=extra&&s===1;
    const upper=id==='upper'||id==='high'&&s<0;
    const gap=shared?.58:dance?.742:extra?.895:upper?.878:0,at=extra&&s<0?-3.13:hallMouth;
    if(upper){
      b(x,2.48,at,.12,.85,gap*2,cream);
      for(const d of [-1,1])b(x,0,at+d*gap,.219,2.51,.081,teal);
      b(x,2.416,at,.219,.102,gap*2+.08,teal);
      b(x,.001,at,.234,.008,gap*2,trim);
    }
    if(shared)discussionBay(W);
    if(dance)b(x,2.59,-6.91,.12,.74,2*gap,'#f6f1e5');
    if(extra&&!dance)b(x,2.4,at,.12,.93,2*gap,'#f6f1e5');
    for(const [a,bz] of gap?[[-10.2,at-gap],[at+gap,shared?-5.4:.2+extra]]:[[-10.2,.2+extra]]){
      const z=(a+bz)/2,d=bz-a;
      if(!shared)b(x,0,z,.12,3.33,d,'#f6f1e5');
      b(2.322*s,0,z,.045,1.04,d,'#e7decd');
      b(2.308*s,1,z,.075,.11,d,col);
      b(2.31*s,0,z,.097,.135,d,'#798987');
    }
    b(1.947*s,.004,mid,.061,.004,10.36+extra,col);
    const panes=shared?[-8.9]:id==='upper'?[-1.15,-8.9]:[-1.15,-5.04,-8.9];
    if(!upper&&!doors.some(d=>d.z===-6.91&&Math.sign(d.x)===s))panes.push(-6.91);
    for(const z of panes){
      b(2.31*s,1.19,z,.09,1.74,1.48,trim);
      box('hallPanes',2.251*s,1.23,z,.035,1.64,1.4,'#d7e9e9');
      for(const h of [1.23,2.39,2.86])b(2.208*s,h,z,.084,.049,1.43,cream);
      b(2.212*s,1.233,z,.081,1.61,.042,cream);
      b(2.199*s,1.165,z,.32,.078,1.59,'#d9c6ad');
      b(2.299*s,2.966,z,.12,.087,1.624,col);
    }
  }
  for(let k=extra?-1:0;k<4;k++){
    const z=-1.13-2.54*k;
    b(0,3.16,z,4.71,.11,.18,'#e9e7de');
    b(0,3.095,z,1.82,.071,.217,trim);
    for(const s of [-1,1])box('glow',0,3.061,z+s*.056,1.69,.034,.058,'#fffff7');
  }
  // Subject notices flank the principal door.
  const sheetH=id==='sports'?608:480,base=1-480/sheetH;
  const k=W.compact?(id==='upper'?.6875:id==='high'?.75:1):1;
  art('bulletin',640*k,sheetH*k,g=>{
    if(k!==1)g.scale(k,k);
    if(id==='upper')reading(g);
    else displays(g,id,col);
  });
  for(const s of [-1,1]){
    const x=1.602*s,u=s<0?0:.5;
    b(x,1,-10,.993,1.51,.098,'#ac7949');
    panel('bulletin',x,1.05,-9.94,.931,1.4,0,cream,[[u,base],[u+.5,base],[u+.5,1],[u,1]]);
    // Low lacquered shelves, with different collections in each wing.
    b(x,.03,-9.818,1.02,.572,.449,col);
    b(x,.592,-9.818,1.051,.067,.472,'#ac774d');
    b(x,.094,-9.586,.932,.426,.033,'#413831');
    for(let i=0;i<8;i++){
      const c=['#eaab54','#799fab','#c56849','#568c79','#dfd5be'][(i*7+(s>0?0:2))%5];
      const a=x+(i-3.5)*.104;
      b(a,.116,-9.56,.091,.306+.055*Math.cos(i*7),.109,c);
      b(a,.147,-9.503,.074,.058,.008,cream);
    }
    if(id==='sports'){
      for(let i=-1;i<=1;i++){
        const a=x+.31*i,h=i?.155:.202;
        b(a,.66,-9.819,.173,.058,.157,'#48382c');
        W.cyl('metal',a,.718,-9.819,.025,.094,brass,8);
        W.cyl('metal',a,.81,-9.819,.049,h,i===s?'#bbbdbd':brass,12,.122);
      }
    }else{
      W.cyl('plain',x,.66,-9.81,.107,.159,'#b97149',12,.14);
      for(let i=0;i<13;i++){
        const a=i*2.4,h=.23+.09*Math.sin(i*17);
        box('plain',x+.068*Math.sin(a),.799,-9.81+.068*Math.cos(a),.057,h,.032,i%2?'#76a466':'#4e854e',a,.68);
      }
    }
  }
  roomDoors(W,[...doors,{id:'exit',x:0,z:.04+extra,h:Math.PI}],0,0,true);
  if(id==='upper')upperFoyer(W);
  if(id==='high')highFoyer(W);
  if(extra)sportsFoyer(W,extra);
}

// Original subject illustrations, one pair per wing. They also make a
// useful landmark for distinguishing the three lobbies on the return walk.
function displays(g,id,col){
  const paint=['#cd6743','#5c87a0','#d89d35',col,'#688342'];
  const circle=(x,y,r,c)=>{
    g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
  };
  const line=(x,y,u,v,w,c)=>{
    g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();
  };
  const captions={
    high:['OPTICS','天文  •  Astronomy'],
    sports:['BADMINTON','田径  •  Athletics']
  };
  for(const j of [0,1]){
    g.save();g.translate(j*320,0);
    g.fillStyle=col;g.fillRect(0,0,320,480);
    g.fillStyle='#faf0dc';g.fillRect(9,10,302,460);
    g.fillStyle=col;g.textAlign='center';g.font='bold 36px sans-serif';g.fillText(foyers[id][1],160,76,270);
    g.font='bold 26px sans-serif';g.fillText(captions[id][j],160,424,267);
    line(37,104,283,104,3,col);line(37,380,283,380,3,col);
    if(id==='sports'){
      if(!j){
        g.translate(162,231);g.rotate(-.55);line(0,0,0,159,11,col);
        line(0,94,0,155,18,'#be7148');
        g.beginPath();g.ellipse(0,-40,63,81,0,0,Math.PI*2);
        g.fillStyle=cream;g.fill();g.lineWidth=12;g.strokeStyle='#377080';g.stroke();g.clip();
        for(let i=-5;i<=5;i++){
          line(i*12,-122,i*12,46,2,col);line(-68,i*13-40,68,i*13-40,2,col);
        }
      }else{
        for(let i=0;i<6;i++){
          g.beginPath();g.arc(29,123,83+24*i,0,Math.PI/2);g.lineWidth=20;g.strokeStyle=paint[i%5];g.stroke();
          line(112+24*i,123,112+24*i,148,16,paint[i%5]);
        }
      }
    }else{
      if(j){
        circle(160,236,40,'#e8a73d');
        for(let i=0;i<5;i++){
          const r=57+15*i,a=i*3.8;
          g.beginPath();g.arc(160,236,r,0,Math.PI*2);g.strokeStyle='#7d95a4';g.lineWidth=2;g.stroke();
          circle(160+r*Math.sin(a),236+r*Math.cos(a),10,paint[i]);
        }
      }else{
        line(47,275,145,151,9,col);line(145,151,233,275,9,col);
        line(47,275,233,275,9,col);line(23,223,96,203,6,'#a7c4bb');line(96,203,187,212,6,'#a7c4bb');
        for(let i=0;i<6;i++)line(187,212,290,213+20*i,6,['#cf5632','#ed8f38','#e7b93c','#72a356','#4781a4','#966e90'][i]);
      }
    }
    g.restore();
  }
}
