import {sixthFront} from './qingyi-sixth-corner.js';
import {addTenthEnds,tenthBack} from './qingyi-tenth-ends.js';
import {addCourtRings,courtReturn,longHood,courtFinish} from './qingyi-courts.js';
import {atTwelve,wingStart,twelvePorch,galleryInset} from './qingyi-twelve.js';
import {hillsideBase} from './hillside-base.js';
import {firstBlocks,firstAddress,firstRear} from './qingyi-first.js';
// Gate, circle and interior 青怡居 housing, including the western courts.
// See docs/qingyi-fronts.md and docs/qingyi-first.md.
import {ShapeUtils,Vector2,MeshStandardMaterial,DoubleSide} from './lib/three.module.min.js';
import {wallSeed} from './architecture.js';
import {apartmentGlass} from './kangyi-walk.js';
import {qingyiSite} from './qingyi-site.js';
import {planDiewuDoors} from './diewu-doors.js';
import {qingluDoors,qingyiPlates} from './qinglu-doors.js';
import {qingluPlan,qingluTrim} from './qinglu-elevation.js';
import {qingyiPaths} from './qingyi-lanes.js';

const homes=[370,371,372,409,419,420];
let blocked=()=>false;
export const atQingyiDoor=t=>blocked(t);
const uv=[[0,0],[1,0],[1,1],[0,1]];

// Match actual rings in either winding, with no assumptions about compact
// roof order. Recheck the address and estate boundary before drawing.
function frontageRings({D,inside,pts,roads}){
  const allowed=new Map();
  if(!D.estate?.[0]||roads[78]?.n!=='青怡六街')return allowed;
  const estate=pts(D.estate[0]);
  const west=D.qiRim?[369,408]:[];
  const seventh=D.qiNorth?[398,400,413]:[];
  const eighth=D.qiTurn?[399,411,415,440]:[];
  const ninth=D.qiTurn?[416]:[];
  for(const bi of D.qiBays?[...homes,...firstBlocks,...west,...seventh,...eighth,...ninth]:homes){
    const b=D.buildings[bi],qingyi=qingyiSite(b,roads);
    if(!qingyi||!(qingyi.roadIndex===78||firstAddress(qingyi)||
      west.includes(bi)&&qingyi.street==='青怡六街'||
      seventh.includes(bi)&&qingyi.street==='青怡七街'||eighth.includes(bi)&&qingyi.street==='青怡八街'||
      ninth.includes(bi)&&qingyi.street==='青怡九街'))continue;
    const p=pts(b[4]);
    if(!p.every(([x,z])=>inside(estate,x,z)))continue;
    const address={qingyi,bi};
    allowed.set(p.join(),address);
    allowed.set(p.reverse().join(),address);
  }
  addTenthEnds({D,inside,pts,roads},allowed);
  if(D.qiBays)addCourtRings({D,inside,pts,roads},allowed);
  return allowed;
}

export function compactQingyi(W,tops,{allPassages=false}={}){
  blocked=()=>false;
  const allowed=frontageRings(W);
  if(!allowed.size)return;
  const nearby=[];
  for(const {p,lo,top,st,floors} of tops){
    if(!p.some(([x,z])=>x< -165&&(x> -318&&z> -310&&z< -186||x> -462&&z>19&&z<89||
       W.D.qiRim&&x> -380&&x< -348&&z> -280&&z< -218||
       W.D.qiNorth&&x> -462&&z> -358&&z< -292||
       W.D.qiTurn&&x> -462&&z> -512&&z< -368||
       W.D.qiTenth&&x> -462&&z> -584&&z< -518||
       W.D.qiSecond&&x> -462&&z> -282&&z<6)))continue;
    const b=st===1&&floors===5&&Math.abs(top-lo-16.5)<.02&&allowed.get(p.join());
    nearby.push({p,lo,top,...b});
  }
  const items=W.D.items;
  const porch=planDiewuDoors(nearby,{...W,items});
  // Keep the individually fitted rows together on the atlas. Nine private
  // courts share this same sheet, materials and door batches.
  const plans=nearby.filter(o=>o.walkup&&!o.court);
  for(const t of nearby)if(t.court&&t.walkup)plans.push(t);
  if(!plans.length)return;
  // Standalone grounds flush before compactBlocks installs the tower atlas.
  if(plans.some(t=>t.court))W.mats.compactTower??=W.mats.dquPane;
  const path=qingyiPaths(plans,{...W,items,approachesOnly:!allPassages});
  blocked=t=>porch(t)||path(t);
  for(const t of plans){
    const {p}=t;
    W.tops.push(t);
    for(const [i,a] of p.entries())W.walls.push([...a,...p[(i+1)%p.length]]);
    compactWalkupShell(W,t);
  }
  qingluDoors(plans,{...W,plates:compactPlates(W,plans)});
  for(const t of plans){
    if(firstAddress(t.qingyi))firstRear(W,t);
    else details(W,t,t.bi,t.court,true);
    compactWalkupGarden(W,t);
  }
}

// Pack rows evenly as the list grows. Compact canvas settings yield
// 64 px per number, also for the last partial row.
export function compactPlates({cv,tx,mats,night},plans){
  const rows=Math.ceil(plans.length/16),cols=Math.ceil(plans.length/rows);
  const [sheet,g]=cv(256*cols,256*rows);
  const w=128*cols,h=128*rows;
  g.setTransform(sheet.width/w,0,0,sheet.height/h,0,0);
  const numbers=qingyiPlates(plans,g,cols);
  for(const coords of numbers.values())for(const point of coords){
    point[0]*=2048/w;
    point[1]=1-(1-point[1])*2048/h;
  }
  const map=tx(sheet);
  mats.qingyiNumber=new MeshStandardMaterial({map,emissiveMap:map,emissive:0xffffff,
    emissiveIntensity:.13,side:DoubleSide,roughness:.47});
  night.push([mats.qingyiNumber,.65,.13]);
  return numbers;
}

const pane=[[.075,.128,.125],[.18,.24,.215],[.088,.136,.157],[.17,.205,.21]];
// The neighbouring 翠怡居 pairs use the same windows and recessed wings
// but supply their own stepped deck and pediments instead of this flat roof.
export function compactWalkupShell(W,t,roofBuilder,frontEdges){
  const {lin,buf,ground,fits,rng}=W,{bi,p,lo:hi,top:lip}=t,[cx,cz]=p[0];
  const top=lip-1,Q=buf('plain',cx,cz),tint=lin('#eae8e2'),trim=lin('#fbfaf5');
  const stone=lin('#c2bcad'),roof=lin('#bdbbb4'),frame=lin('#6a7470');
  if(!roofBuilder?.({bi,p,site:t.cuiyi,Q,top,par:1,lin,buf,cx,cz,frontOnly:!!frontEdges})){
    const start=Q.nv;
    for(const [x,z] of p)Q.v(x,lip,z,0,1,0,x*.25,z*.25,...roof);
    for(const [a,b,c] of ShapeUtils.triangulateShape(p.map(q=>new Vector2(...q)),[]))
      Q.tri(start+a,start+b,start+c);
  }
  for(const [i,plan] of qingluPlan(p,t).entries()){
    if(frontEdges&&!frontEdges.has(i))continue;
    const a=p[i],b=p[(i+1)%p.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);
    const dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L,angle=Math.atan2(-dz,dx);
    const P=(s,y,d=0)=>[a[0]+dx*s-dz*d,y,a[1]+dz*s+dx*d],n=[-dz,0,dx];
    const panel=(M,l,r,y,Y,d,c,id,shade)=>M.quad(P(l,y,d),P(r,y,d),P(r,Y,d),P(l,Y,d),n,
      M===Q?[[0,0],[(r-l)/3,0],[(r-l)/3,(Y-y)/3],[0,(Y-y)/3]]:uv,c,id,shade);
    if(t.tenth&&i>=t.tenth[0]&&i<=t.tenth[1]){
      tenthBack({Q,buf,lin,ground},t,i,{cx,cz,L,P,n});
      continue;
    }
    const low=Math.min(ground(...a),ground(...b),ground((a[0]+b[0])/2,(a[1]+b[1])/2))-.4;
    panel(Q,0,L,low,hi,0,stone);
    // Follow the landing below the first full floor at 十街's eastern end.
    if(t.qingyi?.street==='青怡十街'&&plan.principal&&hi-t.walkup.y>1.25)
      hillsideBase({buf,lin,ground},{a,b,hi,elevation:plan,stone});
    if(t.court&&!plan.principal&&!plan.shoulders&&!plan.wingEdge&&!plan.seven&&plan.service===undefined){
      courtReturn({Q,buf,cx,cz,P,L,n,tint,trim,top,hi,i,bi,plan});
      continue;
    }
    panel(Q,0,L,hi,lip,0,tint,undefined,[.69,.69,1,1]);
    qingluTrim(plan,{a,b,top,hi,par:1,trim,tint,Q,buf,cx,cz,bi,fits,rng,env:W});
    const w=L/plan.cells.length;
    for(const [j,type] of plan.cells.entries()){
      if(type==='solid'||type==='stair')continue;
      const balcony=type==='balcony',back=plan.firstBack&&!balcony;
      const mid=(j+(back?109/256:.5))*w;
      const width=balcony?w*.72:back?w*130/256:Math.min(1.85,w*.54);
      const l=mid-width/2,r=mid+width/2;
      for(let f=0;f<5;f++){
        const id=wallSeed(bi,i,j+64*f),y=hi+f*3.1;
        const sill=y+(balcony?.23:.76),head=y+(balcony?2.58:2.37);
        panel(buf(apartmentGlass(W,id),cx,cz),l,r,sill,head,.018,pane[id%4],id,[.66,.73,1,.87]);
        panel(Q,mid-.024,mid+.024,sill,head,.032,frame);
        panel(Q,l,r,head-.36,head-.32,.04,frame);
        const fit=(kind,s,h,width,height,c)=>fits.push([kind,...P(s,h,.026),angle,width,height,c]);
        fit(0,mid,(sill+head)/2,width,head-sill,trim);
        if(balcony)continue;
        if((f<2&&id%3===0)||id%13===0)
          fit(id%2?1:2,mid,(sill+head)/2,width,head-sill,[.54,.56,.54]);
        // Keep each condenser on its own wall, including inside the notches.
        if(back)fit(3,(j+215/256)*w,y+97/256*3.1,1,1,[.84,.84,.79]);
        else if(w-width>1.86)
          fit(3,r+.49,sill+.27,1,1,[.84,.84,.79]);
      }
    }
  }
}

export function qingyiDoorDetail(W,tops){
  const allowed=frontageRings(W);
  for(const t of tops){
    if(!t.walkup||!t.qingyi)continue;
    const saved=allowed.get(t.p.join());
    if(!saved||saved.qingyi.address!==t.qingyi.address)continue;
    if(firstAddress(t.qingyi))firstRear(W,t);
    else details(W,t,saved.bi,saved.court);
  }
}


// The original higher-detail front already has a garden fence. Recreate
// just the entrance-side sections on the replacement compact shells.
export function compactWalkupGarden({D,ground,box,buf,walls},{p,walkup:e}){
  const {x,z,dx,dz,nx,nz,edge}=e,angle=Math.atan2(-dz,dx);
  const point=(u,d)=>[x+dx*u+nx*d,z+dz*u+nz*d];
  const rail=buf('walkupIron',x,z);
  for(const side of [-1,1]){
    const [a,b]=p[(edge+(side>0?1:0))%p.length];
    if(side>0&&sixthFront(D,...point(1.65,0),a,b))continue;
    const length=Math.hypot(a-x,b-z)-1.65,N=Math.ceil(length/2.7),w=length/N;
    let prev;
    for(let j=0;j<=N;j++){
      const pos=side*(1.65+j*w),[X,Z]=point(pos,1.7),base=ground(X,Z);
      const h=j?1.63:2.02,size=j?.3:.42;
      box('plain',X,base-.25,Z,size,h+.25,size,'#f4f1e9',angle);
      box('plain',X,base+h,Z,size+.12,.095,size+.12,'#e3dcd1',angle);
      if(prev){
        const [u,v,y]=prev;
        const [mx,mz]=point(pos-side*w*.5,1.7);
        box('plain',mx,Math.min(y,base)-.27,mz,w,.58,.18,'#e8e2d6',angle);
        const [hx,hz]=point(pos-side*w*.5,2.15);
        box('hedge',hx,ground(hx,hz)-.14,hz,w+.02,.72,.5,'#98aa78',angle);
        rail.quad([u,y+.25,v],[X,base+.25,Z],[X,base+1.54,Z],[u,y+1.54,v],
          [nx,0,nz],[[0,0],[w,0],[w,1],[0,1]],[.024,.03,.027]);
        walls.push([u,v,X,Z]);
      }
      prev=[X,Z,base];
    }
  }
}

export {details as qingyiTrim};

// Full and compact share this second pass. The stair is the local origin.
// Frame 5 in the Fang gallery shows the same rail studs, split glazing,
// stepped balcony edges and condensers beside the stair at several levels.
function details(W,{walkup:e,lo,p,qingyi,top},bi,court,compact=false){
  const {buf,box,fits,mats,night}=W,pair=wingStart(p,qingyi)!==undefined;
  const wide=atTwelve(p,qingyi)||pair&&(e.edge===0||e.edge===15);
  const {x,z,dx,dz,nx,nz,width:w}=e,angle=Math.atan2(-dz,dx);
  const n=[nx,0,nz],P=(u,y,d)=>[x+dx*u+nx*d,y,z+dz*u+nz*d];
  const plate=buf('metal',x,z),Q=buf('plain',x,z);
  const dark=[.04,.047,.048],accent=[.92,.61,.22],trim=[.91,.88,.82];
  const strip=(l,r,y,Y,d,col)=>plate.quad(P(l,y,d),P(r,y,d),P(r,Y,d),P(l,Y,d),n,uv,col);
  const diamond=(l,y,d,w,h,slope=0,N=n)=>plate.quad(P(l-w,y,d-w*slope),P(l,y-h,d),P(l+w,y,d+w*slope),P(l,y+h,d),N,uv,accent);
  // Canopy moulding, stepped lantern crowns and brass pull surrounds.
  box('plain',...P(0,e.y+2.87,.72),3.18,.072,1.61,'#f5f3ec',angle);
  const iron=buf('walkupIron',x,z);
  // The compact lobby uses plain glass. Keep the small lamp panes on
  // their own night circuit so the door itself stays dark.
  if(!mats.qingyiLantern){
    mats.qingyiLantern=new MeshStandardMaterial({vertexColors:true,roughness:.43,side:DoubleSide,
      emissive:0xffc680,emissiveIntensity:0});
    night.push([mats.qingyiLantern,.94]);
  }
  const lamp=buf('qingyiLantern',x,z);
  const light=[.84,.72,.49];
  box('metal',...P(0,e.y+2.53,.93),.225,.045,.225,'#565448',angle);
  lamp.quad(P(-.087,e.y+2.525,.84),P(.087,e.y+2.525,.84),
    P(.087,e.y+2.525,1.02),P(-.087,e.y+2.525,1.02),[0,-1,0],uv,light);
  for(const sign of [-1,1]){
    const u=sign*1.165;
    box('metal',...P(u,e.y+2.26,1.45),.15,.046,.148,'#292821',angle);
    box('metal',...P(u,e.y+2.306,1.45),.055,.08,.055,'#393931',angle);
    for(const side of [-1,1]){
      const a=u+side*.034;
      lamp.quad(P(a-.025,e.y+1.97,1.551),P(a+.025,e.y+1.97,1.551),
        P(a+.025,e.y+2.19,1.551),P(a-.025,e.y+2.19,1.551),n,uv,light);
    }
    strip(u-.012,u+.012,e.y+1.97,e.y+2.19,1.56,dark);
    for(const h of [.91,1.4])diamond(sign*.12,e.y+h,.299,.04,.043);
    const mid=sign*.535;
    iron.quad(P(mid-.344,e.y+.26,.202),P(mid+.344,e.y+.26,.202),
      P(mid+.344,e.y+1.94,.202),P(mid-.344,e.y+1.94,.202),n,uv,[.125,.14,.135]);
    for(const h of [.23,1.94])strip(mid-.362,mid+.362,e.y+h,e.y+h+.032,.212,dark);
    for(const u of [mid-.172,mid+.172])diamond(u,e.y+1.11,.212,.042,.059);
  }
  if(wide||pair)twelvePorch(W,{P,n,e,lo,angle,bi,short:!wide});
  if(pair&&!wide){
    // On the south row the two shoulders stand on the garden elevation,
    // opposite the entrance. A new datum avoids mirroring the door itself.
    const [[x,z],[X,Z]]=p,L=Math.hypot(X-x,Z-z),dx=(X-x)/L,dz=(Z-z)/L;
    const B=(u,y,d)=>[(x+X)/2+dx*u-dz*d,y,(z+Z)/2+dz*u+dx*d];
    twelvePorch(W,{P:B,n:[-dz,0,dx],e:{x,z,dx,dz},lo,angle:Math.atan2(-dz,dx),bi,back:true});
  }
  const start=lo+3.18,height=(lo+15.5-.34-start)/4;
  for(let f=0;f<4;f++){
    const y=start+height*f;
    for(const q of [.25,.75])strip(-.53,.53,y+q*height,y+q*height+.038,.146,dark);
    // One projected upper hopper vent per landing.
    const a=y+height*.75,b=y+height-.05;
    const lip=wide?.55:.21;
    const sash=wide?buf('white',x,z):plate;
    sash.quad(P(-.51,a,lip),P(.51,a,lip),P(.51,b,.145),P(-.51,b,.145),
      wide?[nx*.865,.502,nz*.865]:[nx,.09,nz],uv,wide?[.042,.07,.069]:[.095,.149,.155]);
    strip(-.53,.53,a-.021,a+.046,lip+.004,dark);
    for(const sign of [-1,1]){
      if(wide){
        fits.push([3,...P(sign*5.775,lo+3.1*(f+1)+2.07,.556),angle-sign*Math.PI/2,1,1,[.865,.859,.81]]);
        const v=sign*.504;
        plate.quad(P(v-.018,a,lip+.003),P(v+.018,a,lip+.003),P(v+.018,b,.149),
          P(v-.018,b,.149),[nx*.865,.502,nz*.865],uv,dark);
        continue;
      }
      // The rear bracket lands on the rendered wall beside the narrow stair
      // glass. The unit stays inside the gap between it and the balcony.
      const u=sign*(w*.5-.43),h=lo+3.1*(f+1)+2.15;
      fits.push([3,...P(u,h,.017),angle,1,1,[.865,.859,.81]]);
      strip(u-.4,u+.4,h-.355,h-.315,.377,[.43,.45,.42]);
    }
  }
  // These entrances keep their bowed rails, gold handles and lit jambs.
  // Omit the separate per-picket finials and balcony underside beads.
  if(court){
    // Full roofs sit 95 cm below the parapet. Compact lids are flush.
    courtFinish(W,Q,bi,p,qingyi,top+(compact?.027:-.923));
    if(qingyi.shape==='long')longHood({Q,box,P,n,e,angle,lo,diamond});
    return;
  }
  for(const sign of [-1,1]){
    // Match the five chords used by qingluTrim, including its 15 cm
    // side inset, to avoid straight fascia pieces clipping the curve.
    const outside=1.5*w-.15,span=wide?outside-galleryInset:w-.3;
    const u=k=>sign*(wide?(outside+galleryInset)/2:w)+span*(k/5-.5);
    const depth=k=>1.26-.49*(2*k/5-1)**2;
    for(let k=0;k<5;k++){
      const a=u(k),b=u(k+1),d=depth(k),D=depth(k+1);
      const l=Math.hypot(b-a,D-d),s=(d-D)/l,t=(b-a)/l;
      const N=[dx*s+nx*t,0,dz*s+nz*t];
      for(let f=1;f<=(wide?4:5);f++){
        const y=lo+f*3.1;
        Q.quad(P(a,y-.21,d+.052),P(b,y-.21,D+.052),P(b,y-.122,D+.052),P(a,y-.122,d+.052),N,uv,trim);
        Q.quad(P(a,y-.21,d-.025),P(b,y-.21,D-.025),P(b,y-.21,D+.052),P(a,y-.21,d+.052),
          [0,-1,0],uv,[.55,.51,.46]);
        if(f===5)continue;
        // The iron texture repeats three times. Register the ornaments
        // with the 24 uprights and six flower centres across those repeats.
        for(let j=1;j<12;j++){
          const t=j*5/12-k;
          if(t<0||t>=1)continue;
          const m=a+(b-a)*t,h=d+(D-d)*t-.019,slope=(D-d)/(b-a);
          diamond(m,y+.883,h,.027,.027,slope,N);
          if(j%2===0)continue;
          diamond(m,y+.55,h,.031,.042,slope,N);
          for(const v of [-1,1]){
            diamond(m+.058*v,y+.55,h+.058*v*slope,.027,.017,slope,N);
            diamond(m,y+.55+.072*v,h,.018,.032,slope,N);
          }
        }
      }
    }
  }
}
