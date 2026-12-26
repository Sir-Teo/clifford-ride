import {ShapeUtils,Vector2} from './lib/three.module.min.js';
import {wallSeed} from './architecture.js';
import {campusFloor as base,teachingWing as plan,lakesideMap} from './lakeside-site.js';
import {makeSchoolGrounds} from './lakeside-yard.js';

const white='#f6f5ee',lemon='#ebd345',rose='#cc5560',indigo='#254d81',sky='#82aacc';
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
function lights(f,u,y,w,h,id,cage=false){
  const {box,face}=f,cols=cage?2:Math.round(w/.88);
  face(u,y-.067,.024,w+.145,h+.147,ink);
  face(u,y,.051,w,h,id%3?'#6996a0':'#577e86',id);
  face(u,y+h*.69,.074,w,.067,white);
  for(let i=0;i<=cols;i++)face(u+w*(i/cols-.5),y,.08,.063,h,white);
  box(u,y-.145,.127,w+.256,.125,.31,cage?sky:grey);
  if(!cage)return;
  // Projecting blue surrounds, opening lights and the protective grilles.
  box(u,y+h,.18,w+.31,.126,.44,sky);
  for(const s of [-1,1])box(u+s*(w/2+.097),y-.138,.157,.149,h+.178,.39,sky);
  for(let i=0;i<=7;i++)face(u+w*(i/7-.5),y,.371,.029,h,white);
  box(u,y+.615,.352,w+.12,.047,.05,white);
  for(let i=0;i<4;i++)face(u-.61+.38*i,y+.026,.13,.19,.27,[lemon,rose,sky,lemon][(i+id)%4]);
}
function entrance(W,f){
  const {w,face,box,P,yaw}=f,u=w/2;
  for(let i=0;i<3;i++){
    const y=base+i*pitch;
    face(u,y,.009,w,3.67,'#687171');
    lights(f,u,y+.035,5.5,2.75,1494+i);
    for(const j of [-1,1])lights(f,u+j*4.86,y+.78,3.2,2.01,300+i+j);
    if(i===0)continue;
    box(u,y-.2,1.1,w,.22,2.24,white);
    for(let s=0;s<=50;s++)face(s*w/50,y,2.17,.036,1.14,white);
    for(const h of [.09,1.11])box(u,y+h,2.18,w,.054,.079,white,'metal');
  }
  for(const s of [-1,1]){
    box(u+s*3.18,base,2.09,.95,11.47,.5,rose);
    box(u+s*2.94,base-.18,7.06,.85,3.36,.82,rose);
    const [x,,z]=P(u+s*2.94,base,7.06);W.solid(x,z,.82,.85);
    // The canopy has a shallow gable in the photograph.
    W.box('plain',...P(u+s*1.68,base+3.34,4.44),3.5,.19,6.3,rose,yaw,0,-s*.20);
    box(u+s*.26,base+.87,.149,.064,.67,.09,white,'metal');
  }
  box(u,roof-.23,1.1,w,.52,2.21,lemon);
  box(u,roof-.68,2.08,7.31,1.11,.56,rose);
  W.sign(['CLIFFORD KINDERGARTEN','祈福倚湖湾幼儿园'],...P(u,roof-.11,2.397),yaw,6.51,.92,{fg:'#143e71',glow:.29});
  box(u,base+2.65,7.1,6.72,.52,.71,rose);
  const front=W.buf('plain',728,717),t=front.nv;
  for(const [a,h] of [[-3.38,3.15],[3.38,3.15],[0,3.84]])
    front.v(...P(u+a,base+h,7.47),-1,0,0,a,h,...W.lin(rose));
  front.tri(t,t+1,t+2);
  W.sign('INTERNATIONAL PROGRAM',...P(u,base+3.03,7.512),yaw,5.21,.51,{fg:'#173958',glow:.28});
}
function wall(W,j){
  const p=plan[j],q=plan[(j+1)%plan.length],f=facade(W,p,q),{w,box,face}=f;
  W.walls.push([...p,...q]);
  face(w/2,base-2.6,0,w,2.6,'#9fa59c');
  face(w/2,base,0,w,roof-base,white);
  if(j===10)entrance(W,f);
  else{
    const end=j===8||j===12,court=j>=3&&j<15;
    for(let k=0;k<3;k++){
      const y=base+pitch*k,n=end&&k?1:Math.max(1,Math.round(w/3.69));
      if(end&&!k)face(w/2,y,.011,w,pitch,lemon);
      if(!end){
        box(w/2,y+pitch-.21,.034,w,.16,.124,court?lemon:white);
        face(w/2,y,.009,w,.46,court?lemon:sky);
      }
      for(let a=0;a<n;a++){
        const u=(a+.5)*w/n,id=wallSeed(22016+j,k,a);
        const h=end&&k?2.21:2.37;
        lights(f,u,y+.74,end&&k?1.81:w/n-.66,h,id,!!(end&&k));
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
function playground(W){
  const sheet=W.buf('plain',728,714),start=sheet.nv;
  for(const [x,z] of plan)sheet.v(x,roof,z,0,1,0,x/4,z/4,...W.lin('#4c6c96'));
  for(const tri of ShapeUtils.triangulateShape(plan.map(p=>new Vector2(...p)),[]))sheet.tri(...tri.map(i=>start+i));
  // The covered running lanes are on the hillside edge. The truss opening
  // and width are estimated from the facilities photo and the aerial.
  const box=(...a)=>W.box('plain',...a);
  box(720,roof+.012,675.45,46,.057,8.31,'#457d52');
  for(let n=0;n<6;n++)box(720,roof+.07,672.63+1.14*n,46,.013,.055,white);
  for(let i=0;i<9;i++){
    const x=697.36+i*5.66;
    for(const z of [671.6,679.35])box(x,roof+.07,z,.115,3.43,.115,white);
    for(const y of [3.23,3.61])box(x,roof+y,675.5,.098,.091,8.31,white);
    for(let j=0;j<10;j++)W.box('metal',x,roof+3.39,671.9+j*.8,.055,.062,.88,white,0,(j%2?1:-1)*.43);
  }
  for(let i=0;i<11;i++)box(720,roof+3.68,671.45+i*.82,46,.071,.081,white);
  // Open teaching gallery between the projecting wings.
  box(726.82,roof-.18,717,2.38,.25,14,white);
  for(const z of [710.6,723.4])box(728,roof+.02,z,3.7,1.25,1.12,grey);
}
export function makeLakeside(W){
  plan.forEach((_,i)=>wall(W,i));
  playground(W);
  makeSchoolGrounds(W);
  W.tops.push({p:plan,st:7,lo:base,top:roof+3.751,floors:3,name:'祈福倚湖湾幼儿园',lakeside:true});
  return lakesideMap.trees;
}
