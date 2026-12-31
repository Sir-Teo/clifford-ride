import {playground} from './lakeside-roof.js';
import {wallSeed} from './architecture.js';
import {campusFloor as base,teachingWing as plan,lakesideMap} from './lakeside-site.js';
import {badge,schoolMaterials} from './lakeside-gate.js';
import {classroomLobby} from './lakeside-lobby.js';
import {schoolLights} from './lakeside-light.js';
import {makeSchoolGrounds} from './lakeside-yard.js';

const white='#f6f5ee',lemon='#e2ca4d',rose='#d76168',indigo='#183b65',sky='#7898cb';
const grey='#96a2a4',ink='#294349',pitch=3.68,roof=base+3*pitch;
const uv=[[0,0],[1,0],[1,1],[0,1]],pane=uv.map(pair=>pair.map(t=>.003+t*.244));
function facade(W,[x,z],[X,Z]){
  const w=Math.hypot(X-x,Z-z),dx=(X-x)/w,dz=(Z-z)/w,yaw=Math.atan2(-dz,dx);
  const P=(u,y,v)=>[x+dx*u-dz*v,y,z+dz*u+dx*v];
  const box=(u,y,v,a,h,d,c,m='plain')=>W.box(m,...P(u,y,v),a,h,d,c,yaw);
  function face(u,y,v,a,h,c,id){
    const t=u-a/2,s=u+a/2;
    W.buf(id===undefined?'plain':'dquPane',x,z).quad(P(t,y,v),P(s,y,v),P(s,y+h,v),
      P(t,y+h,v),[-dz,0,dx],id===undefined?uv:pane,W.lin(c),id);
  }
  return {w,box,face,P,yaw};
}
function lights(f,u,y,w,h,id){
  const {box,face}=f,cols=Math.round(w/.88);
  face(u,y-.067,.024,w+.145,h+.147,ink);
  face(u,y,.051,w,h,id%3?'#6996a0':'#577e86',id);
  face(u,y+h*.69,.074,w,.067,white);
  for(let i=0;i<=cols;i++)face(u+w*(i/cols-.5),y,.08,.063,h,white);
  box(u,y-.145,.127,w+.256,.125,.31,grey);
}
// Both projecting rooms face west. The history photo shows short guards
// and two white side lights swinging out above them (docs/lakeside-facade.md).
function blueBay(W,{face,P},u,y,id){
  const h=2.21,r=.905,bar=.815,depth=.4;
  const [x,,z]=P(u,y,0),b=W.buf('plain',x,z);
  const p=(a,t,v)=>P(u+a,y+t,v);
  // Four-sided hollow surround, without embedded backs or overlapping ends.
  for(const s of [-1,1]){
    face(u+s*(r+.075),y,depth,.15,h,sky);
    face(u,y+(s<0?-.15:h),depth,2*r+.3,.15,sky);
    for(const outer of [false,true]){
      const e=outer?.15:0,a=s*(r+e),lo=-e,hi=h+e,t=s<0?lo:hi;
      const n=outer?s:-s,c=W.lin(sky),v=n>0?depth:0,V=depth-v;
      b.quad(p(a,lo,v),p(a,lo,V),p(a,hi,V),p(a,hi,v),[0,0,n],uv,c);
      b.quad(p(-r-e,t,V),p(-r-e,t,v),p(r+e,t,v),p(r+e,t,V),[0,n,0],uv,c);
    }
  }
  face(u,y,.051,2*r,h,'#577e86',id);
  face(u,y+bar,.351,2*r,.054,white);
  for(let i=1;i<13;i++)face(u+r*(i/6.5-1),y,.346,.028,bar,white);
  for(let i=0;i<4;i++)face(u-.61+.38*i,y+.14,.13,.19,.27,[lemon,rose,sky,lemon][(i+id)%4]);
  for(const s of [-1,1]){
    face(u+s*.344,y,.08,.056,h,white);
    // Narrow upper casements hinge at the jambs. Reuse the double-sided
    // plaster batch for the four strips around each clear opening.
    const edge=(a,t)=>p(s*(r-a*.47),t,.38+a*.31);
    const length=Math.hypot(.47,.31);
    const strip=(a,t,A,T)=>b.quad(edge(a,t),edge(A,t),edge(A,T),edge(a,T),
      [.47*s/length,0,-.31/length],uv,W.lin(white));
    strip(0,.87,.08,h);
    strip(.92,.87,1,h);
    for(const t of [.87,h-.05])strip(.08,t,.92,t+.05);
  }
}
function entrance(W,f){
  const {w,face,box,P,yaw}=f,u=w/2;
  for(let i=0;i<3;i++){
    const y=base+i*pitch;
    if(i===0){
      face(u,y+2.84,0,w,.84,white);
      for(const side of [-1,1])face(u+side*4.86,y,0,4.28,2.84,'#697378');
      classroomLobby(W);
    }else{
      face(u,y,.009,w,3.67,'#687171');
      lights(f,u,y+.035,5.5,2.75,1494+i);
    }
    for(const j of [-1,1])lights(f,u+j*4.86,y+.78,3.2,2.01,300+i+j);
    if(i===0)continue;
    box(u,y-.2,1.1,w,.22,2.24,white);
    for(let s=0;s<=50;s++)face(s*w/50,y,2.17,.036,1.14,white);
    for(const h of [.09,1.11])box(u,y+h,2.18,w,.054,.079,white,'metal');
  }
  for(const s of [-1,1]){
    box(u+s*3.18,base,2.09,1.11,11.47,.5,rose,'schoolTile');
    box(u+s*2.94,base+2.74,4.59,.86,.55,5.28,rose,'schoolTile');
    box(u+s*2.56,base+.063,.53,.195,2.8,.93,white);
    for(const y of [base+1.02,base+1.32])box(u+s*1.26,y,.101,2.26,.045,.07,indigo,'metal');
    box(u+s*2.94,base-.18,7.06,.85,3.36,.82,rose,'schoolTile');
    const [x,,z]=P(u+s*2.94,base,7.06);W.solid(x,z,.82,.85);
    // The canopy has a shallow gable in the photograph.
    W.box('schoolTile',...P(u+s*1.68,base+3.535,4.44),3.502,.152,6.25,rose,yaw,0,-s*.25);
    box(u+s*.26,base+.87,.149,.064,.67,.09,white,'metal');
  }
  box(u,roof-.23,1.1,w,.52,2.21,lemon);
  box(u,roof-.92,2.08,7.47,1.43,.558,rose,'schoolTile');
  const ink={fg:indigo,weight:700,glow:.25,fill:.91};
  W.sign(['CLIFFORD INTERNATIONAL KINDERGARTEN','祈福倚湖湾幼儿园'],...P(u,roof-.21,2.397),yaw,6.57,1.147,ink);
  box(u,base+2.52,7.10,6.74,.635,.75,rose,'schoolTile');
  const front=W.buf('schoolTile',728,717),t=front.nv;
  for(const [a,h] of [[-3.38,3.15],[3.38,3.15],[0,4.03]])
    front.v(...P(u+a,base+h,7.475),-1,0,0,a/3,h/3,...W.lin(rose));
  front.tri(t,t+1,t+2);
  W.sign('',...P(u,base+3.63,7.506),yaw,.59,.59,{draw:badge,glow:.28});
  W.sign('INTERNATIONAL PROGRAM',...P(u,base+3.092,7.512),yaw,4.74,.377,ink);
  W.sign('全英文国际教育部',...P(u,base+2.766,7.512),yaw,4.4,.331,ink);
  // Canopy soffit and glazed vestibule set deep behind the two tiled piers.
  box(u,base+2.92,4.39,5.22,.1,5.2,white);
  // Carry both soffit lights and the transom glow across the threshold.
  // Shared vertices sample the baked light between the four corners.
  const stones=W.buf('schoolBrick',724,717),stone=W.lin('#cbb9a2');
  for(let j=0;j<=6;j++)for(let i=0;i<=4;i++){
    const a=5.09*(i/4-.5),d=.055+7.31*j/6;
    const k=stones.v(...P(u+a,base+.056,d),0,1,0,a/6,d/6,...stone);
    if(i&&j)stones.tri(k-6,k-1,k,k-6,k,k-5);
  }
  box(u,base,1.82,2.62,.087,1.18,'#543d39');
  for(const a of [-1.21,1.21])box(u+a,base+2.879,5.77,.226,.057,.226,'#fff2c7','schoolLamp');
}
// Street end beside the scooter yard. The vertical pipe separates
// narrow and wide barred casements, both in yellow projecting frames.
function streetEnd({box,face,w}){
  const gold='#e7b930';
  box(w/2,base,.008,w,3.38,.049,'#b0afa2','schoolTile');
  for(const a of [.48,2.23,3.91,5.54,6.52])
    face(a,base+1.61,.036,.66,.94,'#bb685c');
  box(3.59,base,.103,.074,pitch*3,.083,'#bdbdb4','metal');
  for(let k=0;k<3;k++){
    const y=base+pitch*k+.83;
    for(const [a,d,n] of [[2.54,1.03,2],[5.27,1.83,3]]){
      lights({box,face},a,y,d,2.03,wallSeed(22016+2,k,n));
      for(const s of [-1,1]){
        box(a+s*(d/2+.083),y-.15,.165,.166,2.33,.326,gold,'schoolTile');
        box(a,y+1.015+s*1.09-.075,.165,d+.16,.15,.328,gold,'schoolTile');
      }
      for(let j=1;j<n*5;j++)face(a+d*(j/(n*5)-.5),y,.201,.024,.89,paleBar);
      box(a,y+.86,.207,d,.048,.061,paleBar,'metal');
    }
  }
}
const paleBar='#f1efe9';

function wall(W,j){
  const p=plan[j],q=plan[(j+1)%plan.length],f=facade(W,p,q),{w,box,face}=f;
  W.walls.push([...p,...q]);
  face(w/2,base-2.6,0,w,2.6,'#9fa59c');
  if(j!==10)face(w/2,base,0,w,roof-base,white);
  if(j===10)entrance(W,f);
  else if(j===2)streetEnd(f);
  else{
    const track=j===plan.length-1,end=j===8||j===12,court=j>=3&&j<15;
    for(let k=0;k<3;k++){
      const y=base+pitch*k,n=end&&k?1:Math.max(1,Math.round(w/3.69));
      if(end&&!k){
        box(w/2,y,-.012,w,pitch,.058,lemon,'schoolTile');
        for(const s of [-1,1])box(w/2+s*2.56,y,.033,1.28,pitch,.085,rose,'schoolTile');
      }
      if(!end){
        const colour=j===6?grey:court?lemon:white;
        box(w/2,y+pitch-.43,-.009,w,.43,.059,colour,'schoolTile');
        box(w/2,y,-.009,w,.64,.059,colour,'schoolTile');
      }
      for(let a=0;a<n;a++){
        const u=(a+.5)*w/n,id=wallSeed(22016+j,k,a);
        const h=2.37;
        if(track&&a>1&&a<11){
          // Yellow returns framing the windows behind the sports day line-up.
          const span=w/n-.32;
          for(const s of [-1,1])face(u+s*(span-.16)/2,y+.54,.101,.16,h+.4,lemon);
          for(const v of [y+.54,y+.74+h])face(u,v,.101,span-.32,.2,lemon);
        }
        if(k&&court&&!end){
          for(let l=0;l<12;l++)face(u+(l-5.5)*(w/n-.7)/12,y+.74,.16,.032,.791,white);
          box(u,y+1.49,.174,w/n-.615,.063,.056,white,'metal');
        }
        if(end&&k)blueBay(W,f,u,y+.74,id);
        else lights(f,u,y+.74,w/n-.66,h,id);
        if(!end&&court&&a%3===0)box(u-w/(2*n)+.082,y,.094,.16,3.45,.21,lemon);
      }
    }
  }
  box(w/2,roof,-.112,w,.39,.224,white);
  box(w/2,roof+.39,-.112,w+.014,.088,.279,grey);
  // Mesh playground guard, with an unobstructed view from the street.
  if(j===9||j===10||j===11) return;
  const count=Math.max(1,Math.floor(w/2.7));
  for(let i=0;i<=count;i++)box(w*i/count,roof+.45,-.11,.062,1.67,.062,grey,'metal');
  for(let n=0;n<6;n++)face(w/2,roof+.59+.284*n,-.11,w,.024,grey);
  box(w/2,roof+2.1,-.11,w,.047,.067,grey,'metal');
}
export function makeLakeside(W){
  schoolMaterials(W);
  plan.forEach((_,i)=>wall(W,i));
  playground(W);
  const court=makeSchoolGrounds(W);
  schoolLights(W,court);
  W.tops.push({p:plan,st:7,lo:base,top:roof+3.751,floors:3,name:'祈福倚湖湾幼儿园',lakeside:true});
  return lakesideMap.trees;
}
