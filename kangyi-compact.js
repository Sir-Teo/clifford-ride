// Restore the walk-ups between 蝶舞七街 and 康怡一街.
// Let the same door planner handle changes to the terrain or a new tree.
// A different footprint or floor count keeps its generic shell.
import {diewuSite,kangyiGardenId} from './diewu-site.js';
import {compactWalkup} from './diewu-corners.js';
import {planDiewuDoors,diewuDoors} from './diewu-doors.js';
import {walkupPlan,walkupTrim} from './diewu-elevation.js';
import {kangyiLoggias} from './kangyi-loggias.js';
import {kangyiParapet} from './kangyi-parapet.js';
import {kangyiVerge} from './kangyi-verge.js';
import {apartmentGlass} from './kangyi-walk.js';
import {kangyiLanding,bindKangyiCanopy} from './kangyi-canopy.js';
import {wallSeed} from './architecture.js';

const hits=new Set();
export const atKangyiDoor=({x,z,k})=>hits.has((Math.round(10*x)*65536+Math.round(10*z))*8+k);

export function compactKangyi(W,tops){
  hits.clear();
  const {roads,D,pts,inside,ground,roadGap,walls}=W;
  if(roads[490]?.n!=='康怡三街')return;
  const nearby=tops.filter(({p})=>p.some(([x,z])=>x> -460&&x< -155&&z>402&&z<840));
  const outlines=new Map(nearby.map(t=>[t.p.join(),{p:t.p}]));
  for(const [bi,b] of D.buildings.entries()){
    const diewu=diewuSite(b);
    if(diewu?.side!=='south'||!kangyiGardenId(diewu))continue;
    const p=pts(b[4]);
    const shell=outlines.get(p.join())||outlines.get(p.reverse().join());
    if(shell)Object.assign(shell,{bi,diewu});
  }
  for(const t of nearby){
    const shell=outlines.get(t.p.join());
    if(shell?.diewu&&t.st===1&&t.floors===6&&Math.abs(t.top-t.lo-19.6)<.02)
      Object.assign(shell,{lo:t.lo,t});
    else delete shell.diewu;
  }
  const items=D.items;
  const planned=[...outlines.values()];
  planDiewuDoors(planned,{ground,roadGap,items});
  for(const {t,walkup,diewu,bi} of planned){
    if(!walkup)continue;
    const {p}=t,elevations=walkupPlan(p,diewu,walkup);
    const centre=elevations[walkup.edge].kangyiCentre;
    for(const key of walkup.hits)hits.add(key);
    bindKangyiCanopy(t,diewu,walkup);
    W.tops.push({p});
    for(let i=0;i<p.length;i++)walls.push([...p[i],...p[(i+1)%p.length]]);
    if(centre)draw(W,t,bi,elevations);
    else compactWalkup(W,t,bi,elevations,kangyiParapet);
    diewuDoors([{p,walkup,diewu,lo:t.lo}],W);
    const indoors=(x,z)=>nearby.some(o=>inside(o.p,x,z));
    kangyiVerge(walkup,{...W,items,front:centre?null:p,blocked:atKangyiDoor,indoors});
  }
  kangyiLanding(W);
}

function draw(W,{p,lo,top:lip},bi,elevations){
  const {buf,ground,lin,rng}=W,top=lip-1,[cx,cz]=p[0];
  const Q=buf('plain',cx,cz);
  const trim=lin('#f8f6ee'),tint=lin('#eae7df'),stone=lin('#bcaf99');
  const detail={p,hi:lo,top,par:1,trim,tint,Q,buf,cx,cz,bi,rng,elevations};
  for(const [i,a] of p.entries()){
    const b=p[(i+1)%p.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);
    const plan=elevations[i],dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;
    const P=(u,y,d=0)=>[a[0]+dx*u-dz*d,y,a[1]+dz*u+dx*d];
    const quad=(m,l,r,y,Y,d,c,id,shade,other=d)=>{
      const u=(d-other)/Math.hypot(r-l,d-other),v=(r-l)/Math.hypot(r-l,d-other);
      m.quad(P(l,y,d),P(r,y,other),P(r,Y,other),P(l,Y,d),[dx*u-dz*v,0,dz*u+dx*v],
        [[0,0],[(r-l)/3,0],[(r-l)/3,(Y-y)/3],[0,(Y-y)/3]],c,id,shade);
    };
    const foot=Math.min(ground(...a),ground(...b),ground((a[0]+b[0])/2,(a[1]+b[1])/2))-.3;
    quad(Q,0,L,foot,lo,0,stone,undefined,[.43,.43,.79,.79]);
    const width=L/plan.cells.length;
    if(plan.endBay)walkupTrim(plan,{...detail,a,b});
    if(plan.kangyiCentre){
      walkupTrim(plan,{...detail,a,b});
      kangyiLoggias(plan,{...detail,a,b},i);
    }else quad(Q,0,L,top,lip,0,trim);
    for(const [k,cell] of plan.cells.entries()){
      if(cell==='stair'||cell==='loggia')continue;
      const l=k*width,r=l+width;
      quad(Q,l,r,lo,top,0,tint,undefined,[.66,.66,1,1]);
      if(cell==='solid')continue;
      const bay=cell==='bay'&&plan.kangyiCentre;
      const s=width*.14,e=bay?.43:.01;
      // Faceted window ends and the pale solid wall between floors.
      const corners=bay?[[l+s,.035],[l+s+.53,e],[r-s-.53,e],[r-s,.035]]:
        [[l+s,e],[r-s,e]];
      for(let j=1;j<corners.length;j++){
        const [u,d]=corners[j-1],[v,D]=corners[j];
        if(bay)quad(Q,u,v,lo,top,d,trim,undefined,[.61,.61,1,1],D);
        for(let f=0;f<6;f++){
          const y=lo+3.1*f,id=wallSeed(bi,i,64*f+k),tone=id%3;
          quad(buf(apartmentGlass(W,id),cx,cz),u,v,y+.67,y+2.55,d+.027,[[.13,.23,.2],[.22,.31,.29],[.093,.154,.16]][tone],
            id,[.67,.74,1,.88],D+.027);
          if(!plan.kangyiCentre)continue;
          quad(Q,u,v,y+.51,y+.67,d+.06,trim,undefined,[.56,.56,1,1],D+.06);
          quad(Q,u,v,y+2.22,y+2.266,d+.041,stone,undefined,undefined,D+.041);
          if(v-u>1)for(const frac of [.333,.667]){
            const x=u+(v-u)*frac;
            quad(Q,x-.025,x+.025,y+.66,y+2.57,d+.048,stone);
          }
        }
      }
      if(bay)Q.quad(...corners.map(([s,d])=>P(s,top,d)),[0,1,0],
        [[0,0],[0,1],[1,1],[1,0]],trim);
    }
    if(plan.wing)for(let j=1;j<4;j++)
      quad(Q,0,L,lo+4.65*j,lo+4.65*j+.037,.014,stone);
  }
  kangyiParapet(detail);
}
