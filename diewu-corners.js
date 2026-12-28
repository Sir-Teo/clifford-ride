// Eastern ends of 蝶舞七街 through 十街. Reuse the same stairs, motifs
// and massing as the detailed streets. See docs/diewu-corners.md.
import {ShapeUtils,Vector2} from './lib/three.module.min.js';
import {wallSeed} from './architecture.js';
import {diewuSite} from './diewu-site.js';
import {planDiewuDoors,diewuDoors} from './diewu-doors.js';
import {walkupPlan,walkupTrim} from './diewu-elevation.js';
import {apartmentGlass} from './kangyi-walk.js';

const mouths=[1042,1051,1055,1056,1063,1073,1092,1099,1100,1102];
let blocked=()=>false;
export const atDiewuDoor=t=>blocked(t);

export function compactDiewu(W,tops){
  blocked=()=>false;
  const {D,pts,ground,inside,roadGap}=W;
  if(!D.estate?.[0]||W.roads[485]?.n!=='蝶舞八街')return;
  const estate=pts(D.estate[0]);
  const outlines=new Map();
  for(const t of tops)if(t.p.some(([x,z])=>x> -290&&x< -125&&z>65&&z<455))
    outlines.set(t.p.join(),{p:t.p,lo:t.lo,t});
  for(const bi of mouths){
    const b=D.buildings[bi],diewu=diewuSite(b);
    if(!diewu)continue;
    const p=pts(b[4]);
    const o=outlines.get(p.join())||outlines.get(p.reverse().join());
    if(!o||o.t.st!==1||o.t.floors!==6||Math.abs(o.t.top-o.lo-19.6)>.02)continue;
    if(p.every(([x,z])=>inside(estate,x,z)))Object.assign(o,{diewu,bi});
  }
  const nearby=[...outlines.values()];
  blocked=planDiewuDoors(nearby,{ground,roadGap,items:D.items});
  for(const {p,t,bi,walkup,diewu} of nearby){
    if(!walkup)continue;
    W.tops.push({p});
    for(const [i,a] of p.entries())W.walls.push([...a,...p[(i+1)%p.length]]);
    draw(W,t,bi,walkupPlan(p,diewu,walkup));
  }
  diewuDoors(nearby,W);
}

const uv=[[0,0],[1,0],[1,1],[0,1]];
const iron=[.025,.032,.03];
const panes=[[.13,.23,.2],[.22,.31,.29],[.093,.154,.16]];

function draw(W,{p,lo,top:lip},bi,plans){
  const {buf,lin,ground}=W,[cx,cz]=p[0],top=lip-1,Q=buf('plain',cx,cz);
  const trim=lin('#f8f6ee'),tint=lin('#eae7df'),sill=lin('#b8b1a5');
  const start=Q.nv,roof=lin('#bcb8ad');
  for(const [x,z] of p)Q.v(x,lip,z,0,1,0,x*.25,z*.25,...roof);
  for(const [a,b,c] of ShapeUtils.triangulateShape(p.map(q=>new Vector2(...q)),[]))Q.tri(start+a,start+b,start+c);
  for(const [i,a] of p.entries()){
    const b=p[(i+1)%p.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);
    const dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;
    const P=(u,y,d=0)=>[a[0]+dx*u-dz*d,y,a[1]+dz*u+dx*d];
    const face=(M,l,r,y,Y,d,c,D=d,id,shade)=>{
      const span=Math.hypot(r-l,D-d),s=(d-D)/span,t=(r-l)/span;
      const w=span/(M===Q?3:1.2),h=M===Q?(Y-y)/3:1;
      M.quad(P(l,y,d),P(r,y,D),P(r,Y,D),P(l,Y,d),[dx*s-dz*t,0,dz*s+dx*t],
        [[0,0],[w,0],[w,h],[0,h]],c,id,shade);
    };
    const low=Math.min(ground(...a),ground(...b),ground((a[0]+b[0])/2,(a[1]+b[1])/2))-.42;
    face(Q,0,L,low,lo,0,sill);
    face(Q,0,L,lo,lip,0,tint,0,undefined,[.59,.59,1,1]);
    const plan=plans[i],width=L/plan.cells.length;
    walkupTrim(plan,{a,b,hi:lo,top,par:1,trim,tint,Q,buf,cx,cz,bi});
    for(const [j,kind] of plan.cells.entries()){
      if(kind==='solid')continue;
      const stair=kind==='stair',balcony=kind==='balcony',bay=kind==='bay';
      const mid=(j+.5)*width,half=stair?.79:width*.35;
      const ends=bay?[[-half,.03],[-half+.49,.43],[half-.49,.43],[half,.03]]:[[-half,.02],[half,.02]];
      for(let k=1;k<ends.length;k++){
        const [u,d]=ends[k-1],[v,D]=ends[k],l=mid+u,r=mid+v;
        if(bay)face(Q,l,r,lo,top,d,trim,D);
        for(let f=stair?1:0;f<6;f++){
          const y=lo+3.1*f,id=wallSeed(bi,i,64*f+j);
          const bottom=y+(stair?.37:balcony?.26:.66),head=y+(stair?1.87:2.54);
          face(buf(stair?'foyer':apartmentGlass(W,id),cx,cz),l,r,bottom,head,d+.019,
            panes[id%3],D+.019,id,[.65,.72,1,.88]);
          if(d!==D)continue;
          face(Q,mid-.028,mid+.028,bottom,head,d+.036,sill);
          face(Q,l,r,head-.36,head-.31,d+.041,sill);
          face(Q,l,r,bottom-.09,bottom,d+.067,trim);
        }
      }
      if(bay)Q.quad(...ends.map(([s,d])=>P(mid+s,top,d)),[0,1,0],uv,trim);
      if(!balcony)continue;
      // Three facets read as a curved edge even obliquely down the street.
      const rail=buf('walkupIron',cx,cz);
      for(let f=1;f<6;f++)for(let k=0;k<3;k++){
        const y=lo+f*3.1,l=mid+width*(k-1.5)*.31,r=l+width*.31;
        const d=k===0?.31:.86,D=k===2?.31:.86;
        face(Q,l,r,y-.1,y+.12,d,trim,D);
        Q.quad(P(l,y+.12),P(l,y+.12,d),P(r,y+.12,D),P(r,y+.12),[0,1,0],uv,trim);
        Q.quad(P(l,y-.1),P(r,y-.1),P(r,y-.1,D),P(l,y-.1,d),[0,-1,0],uv,sill);
        face(rail,l,r,y+.12,y+1.09,d-.042,iron,D-.042);
      }
    }
  }
}

// Baidu shows a closed double gate here. Fold both leaves back against
// the railings so the mapped connection remains usable by the rider.
function gardenRail(W,x,from,to,gate){
  const {ground,box,buf,walls}=W,steps=Math.ceil(Math.abs(to-from)/3.55);
  const at=i=>from+(to-from)*i/steps;
  const panel=(a,b,y,Y,offset,h,material='rail')=>{
    const n=Math.abs(b-a)/1.46;
    buf(material,x,a).quad([x+offset,y,a],[x+offset,Y,b],[x+offset,Y+h,b],[x+offset,y+h,a],
      [Math.sign(a-b),0,0],[[0,0],[n,0],[n,1],[0,1]],iron);
  };
  const cap='#e9e5d7';
  for(let i=0;i<=steps;i++){
    const z=at(i),y=ground(x,z),entry=gate&&i===0;
    const h=entry?2.02:1.73,w=entry?.53:.33;
    box('plain',x,y-.15,z,w,h+.15,w,'#d1cbbd');
    box('plain',x,y-.07,z,w+.07,.33,w+.07,'#ac9f8e');
    box('plain',x,y+h-.085,z,w+.06,.09,w+.06,cap);
    box('plain',x,y+h+.005,z,w+.15,.095,w+.15,cap);
    if(entry){
      box('metal',x+w/2,y+1.13,z,.065,.23,.14,'#2c3131');
      box('white',x+w/2+.036,y+1.23,z,.016,.06,.088,'#acb1a6');
      const a=z+.25*Math.sign(to-from),b=z+3.08*Math.sign(to-from);
      const j=ground(x,b)+.19;
      panel(a,b,y+.19,j,.19,1.59,'walkupIron');
      for(const [d,H] of [[a,y+.19],[b,j]])box('metal',x+.19,H,d,.062,1.66,.069,'#222823');
    }
    if(!i)continue;
    const a=at(i-1),Y=ground(x,a),base=Math.min(y,Y)-.14;
    box('plain',x,base,(a+z)/2,.23,Math.min(y,Y)-base+.34,Math.abs(a-z),'#b5ad9f');
    panel(a,z,Math.min(y,Y)+.31,Math.min(y,Y)+.31,0,1.27);
  }
  walls.push([x,from,x,to]);
}

function benches({box,buf,ground,solid}){
  // A short paved recess in front of the clipped hedge. Stop before
  // the verge parking so its existing surface stays visible.
  const pad=buf('pave',-164,229);
  const pt=(x,z)=>[x,ground(x,z)+.064,z];
  for(let i=0;i<10;i++){
    const a=220.25+i*1.6,b=a+1.6;
    const corners=[pt(-164.5,a),pt(-164.5,b),pt(-162.29,b),pt(-162.29,a)];
    pad.quad(...corners,[0,1,0],corners.map(([x,,z])=>[x*.6,z*.6]),[.73,.67,.57]);
    box('hedge',-165.08,ground(-165.08,a+.8)-.16,a+.8,.87,.97,1.6,'#749052');
  }
  solid(-165.08,228.25,.87,16);
  for(const z of [228.05,230.57]){
    const x=-163.93,y=ground(x,z)+.075,c='#387a72';
    for(const d of [-.82,.82]){
      for(const u of [-.17,.17])box('metal',x+u,y-.19,z+d,.051,.59,.05,c);
      box('metal',x-.2,y+.36,z+d,.046,.44,.05,c);
    }
    for(let i=0;i<4;i++)box('metal',x-.15+.11*i,y+.39,z,.097,.055,2.12,c);
    for(let j=0;j<2;j++)box('metal',x-.185,y+.57+j*.12,z,.056,.104,2.12,c);
    solid(x,z,.46,2.12);
  }
}

function clearBox({buf,ground,lin}){
  const paint=buf('white',-160,314),gold=lin('#c69936');
  const mark=(a,b,c,d)=>{
    const h=.053/Math.hypot(c-a,d-b),u=(d-b)*h,v=(a-c)*h;
    const p=(x,z)=>[x,ground(x,z)+.146,z];
    paint.quad(p(a+u,b+v),p(a-u,b-v),p(c-u,d-v),p(c+u,d+v),[0,1,0],uv,gold);
  };
  const l=-161.51,r=-159.05,t=312.82,b=315.51;
  mark(l,t,r,t);mark(l,b,r,b);mark(l,t,l,b);mark(r,t,r,b);
  mark(l,t,r,b);mark(l,b,r,t);
}

export function diewuCorners(W){
  if(W.roads[485]?.n==='蝶舞八街'&&W.roads[485].p.at(-1)[0]===-152.5){
    gardenRail(W,-162.63,310.91,297.1,true);
    gardenRail(W,-162.63,317.49,331.3,true);
    clearBox(W);
  }
  if(W.roads[483]?.n==='蝶舞九街'&&W.roads[483].p.at(-1)[0]===-174.9){
    gardenRail(W,-165.93,219.6,236.9,false);
    benches(W);
  }
}
