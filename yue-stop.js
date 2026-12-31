import {innerApron,innerParked,innerPaving} from './yue-inner-parking.js';
import {boardingGarden,boardingFence} from './yue-boarding.js';
import {streetCastings,inspectionHatch} from './street-castings.js';
import {roadBrush} from './road-brush.js';
// 月明轩 shuttle stop on the estate loop. Distances run northwest from
// the centre of the split drive. See docs/yue-stop.md for registration.
import {at} from './road-surface.js';

export const yueLoop=r=>r?.i===20&&r.c===5&&r.w===7.6&&r.s&&
  r.p[13]?.join()==='-963.8,724.1'&&r.p[15]?.join()==='-996.1,692'&&
  r.p[16]?.join()==='-1009.6,673.6';
export const yueCrossing=503.7;

// Straight runs are kept separate at the bends. Positive lateral
// offsets face the apartment gate, negative ones the grassy bank.
function frame(r,d){
  const [x,z,u,v]=at(r,r.L[15]+d);
  return {x,z,u,v,d,angle:Math.atan2(-v,u),
    point:(s,t)=>[x+u*(s-d)-v*t,z+v*(s-d)+u*t]};
}
const stalls=[
  // first centre, side, colours in road order
  [-44.66,1,[1,4,0]],
  [-20.49,-1,[0,3]],
  [-7.35,-1,[1,2,3]],
  [3.45,-1,[6,0,1,2,4,0]],
  [27.8,-1,[0,7,1,1,2,3]]
];
const colours=[[.81,.815,.79],[.36,.38,.39],[.016,.022,.03],[.04,.049,.062],
  [.43,.023,.024],[.21,.16,.15],[.024,.082,.34],[.55,.529,.493]];
const half=1.43;
const rows=stalls.map(([s,side,paint])=>({...frameFor(s),s,side,paint,
  a:s-half,b:s+half*(2*paint.length-1)}));
function frameFor(s){
  const [x,z,X,Z,d]=s< -22.8?[-980.7,708.8,-963.8,724.1,-Math.hypot(15.4,16.8)]:
    s<0?[-996.1,692,-980.7,708.8,0]:
    s<22.8?[-996.1,692,-1009.6,673.6,0]:[-1009.6,673.6,-1058.9,594.3,Math.hypot(13.5,18.4)];
  const L=Math.hypot(X-x,Z-z)*(s<0?-1:1),u=(X-x)/L,v=(Z-z)/L;
  return {x,z,u,v,d,point:(a,b)=>[x+u*(a-d)-v*b,z+v*(a-d)+u*b]};
}
const local=(f,x,z)=>[(x-f.x)*f.u+(z-f.z)*f.v+f.d,(z-f.z)*f.u-(x-f.x)*f.v];
const near=(x,z)=>x> -1037&&x< -950&&z>642&&z<736;
export function yueParking(x,z,pad=0){
  if(!near(x,z))return innerApron(x,z,pad);
  for(const f of rows){
    const [s,t]=local(f,x,z);
    if(s>=f.a-pad&&s<=f.b+pad&&t*f.side>=3.62-pad&&t*f.side<=9.06+pad)return true;
  }
  return false;
}
export function yueStopClear({x,z,k}){
  if(!near(x,z))return k<=3&&innerApron(x,z,k===2?.85:.62);
  // Keep the split drive and the shuttle box clear of through-lane cars.
  if(k===4)return [[-975.6,709.7],[-979.9,705.6],[-971,713.8],[-966.4,717.9],
    [-999.8,682.2],[-1003.5,677.2]].some(([a,b])=>x===a&&z===b);
  if(k>3)return false;
  if(yueParking(x,z,k===2?.85:.48))return true;
  const [s,t]=local(frameFor(-12),x,z);
  if(s> -32&&s< -11.1&&t>3.4&&t<9.49||s> -28&&s< -8&&t>3.4&&t<7.64)return true;
  const [q,b]=local(frameFor(-35),x,z);
  return Math.abs(q+34.927)<2.85&&Math.abs(b)<7.84;
}

export function yueStopCars(){
  const cars=[];
  for(const f of rows)for(const [j,k] of f.paint.entries()){
    const [x,z]=f.point(f.s+j*2*half,6.39*f.side);
    cars.push({x,z,k:4,s:Math.atan2(f.v*f.side,-f.u*f.side),
      parkModel:k===6?1:k===0&&f.side===1?4:[0,2,1,4][j%4],c:colours[k]});
  }
  return cars.concat(innerParked());
}
export function yueAprons({ground,buf,lin}){
  for(const f of rows){
    const pos=(s,t,H)=>{
      const [x,z]=f.point(s,t*f.side);
      return [x,ground(x,z)+H,z];
    };
    const pave=(a,b,l,r,h,c,m)=>{
      const p=[pos(a,l,h),pos(a,r,h),pos(b,r,h),pos(b,l,h)];
      if(f.side<0)p.reverse();
      buf(m,f.x,f.z).quad(...p,[0,1,0],p.map(([x,,z])=>[x*.21,z*.21]),lin(c));
    };
    for(let i=0;i<f.paint.length;i++){
      const a=f.a+i*half*2;
      for(let j=0;j<2;j++)for(let t=3.62;t<9;t+=1.36)
        pave(a+j*half,a+(j+1)*half,t,t+1.36,.126,'#d3cfc7','lane');
    }
    for(let i=0;i<=f.paint.length;i++){
      const a=f.a+i*half*2;
      for(let t=3.94;t<8.7;t+=1.2)
        pave(a-.045,a+.045,t,t+1.2,.143,'#e0dccd','plain');
    }
  }
}

export function yueHatch({buf,lin,mats},r,surface){
  // Two round covers flank the teeth. The square access hatch is
  // one lane closer to the centre line, opposite the front of the bay.
  const trim=buf('plain',-982,704);
  if(mats?.laneIron)streetCastings(r,surface,buf,[],[[507.26,1.57],[514.39,-2.37]]);
  inspectionHatch(trim,surface,lin,516.06,-.99);
  const line=roadBrush(surface,trim,lin('#e9af32'),r.L[15]);
  const s=-25.11,l=1.57,h=3.64;
  for(const v of [l,h])line(s,v,s+14,v);
  for(let j=0;j<6;j++){
    const d=s+j*14/6;
    line(d,l,d+14/6,h);line(d,h,d+14/6,l);
  }
  for(const d of [s,s+14])line(d,l,d,h);
}

// Shared white frame with a shallow arched green canopy and two
// poster cases. The path continues through the open rear.
function shelter({roads,ground,box,solid,cyl,sign,buf,lin}){
  const r=roads[20],centre=-20.65,F=frame(r,centre),white='#dfdfd8';
  const point=(s,t)=>F.point(s+centre,t+5.43);
  const pos=(s,t)=>ground(...point(s,t));
  const top=pos(0,0)+2.81;
  // Flat ink shares a batch with the paving trim.
  const ink=buf('plain',F.x,F.z),uv=[[0,0],[0,1],[1,1],[1,0]];
  function P(s,t,y){
    const [x,z]=point(s,t);
    return [x,y,z];
  }
  function block(s,t,y,w,h,d,c){
    const [x,z]=point(s,t);
    box('metal',x,y,z,w,h,d,c,F.angle);
  }
  for(const side of [-1,1]){
    const s=side*1.58;
    for(const v of [-.42,.42]){
      const y=pos(s,v);
      // Carry each upright into the curved sheet at its own inset.
      const crown=top+.29*Math.cos(v*Math.PI/2.14);
      block(s,v,y-.05,.067,crown-y,.079,white);
      block(s,v,y+.195,.124,.108,.135,'#8a928d');
    }
    const [x,z]=point(s,0);
    solid(x,z,.09,.923,F.angle);
    for(const y of [top-1.83,top-.64])block(s,0,y,.066,.063,.91,white);
    block(s,0,top-1.77,.048,1.13,.793,'#34423f');
    for(const front of [-1,1]){
      const u=s+front*.027;
      const print=front<0?(side>0?'#36736d':'#89aa77'):'#994436';
      block(u,0,top-1.57,.01,.746,.574,print);
      block(u,0,top-1.074,.014,.185,.57,'#e0d9bc');
      for(let i=0;i<5;i++){
        const h=top-1.42+i*.066,a=(.2-.032*(i%3))*front,k=u+front*.009;
        ink.quad(P(k,-a,h),P(k,-a,h+.019),P(k,a,h+.019),P(k,a,h),
          [front*F.u,0,front*F.v],uv,lin('#e5d9ad'));
      }
    }
  }
  function curve(j){return [1.07*(j/6-1),top+.29*Math.sin(j*Math.PI/12)]}
  // One continuous green sheet. The white hoops and eave bars close
  // all four edges. Share the slope across the twelve former joints.
  const frameInk=buf('metal',F.x,F.z),green=lin('#357673');
  for(const side of [1,-1])for(let j=0;j<=12;j++){
    const [t,y]=curve(j),dy=.29*Math.PI/2.14*Math.cos(j*Math.PI/12);
    const scale=side/Math.hypot(1,dy),k=frameInk.nv;
    for(const s of [-1.74,1.74])
      frameInk.v(...P(s*side,t,y-.027+side*.031),F.v*dy*scale,scale,-F.u*dy*scale,0,0,...green);
    if(j)frameInk.tri(k-2,k,k-1,k-1,k,k+1);
  }
  // Two white end hoops and two narrower seams. Join the facets on
  // each section of the arch instead of capping every short piece.
  const paint=lin(white),axis=[F.u,0,F.v];
  for(const s of [-1.74,-.58,.58,1.74]){
    const w=Math.abs(s)>1?.04:.023;
    const ring=j=>{
      const [t,y]=curve(j);
      return [P(s-w,t,y+.021),P(s+w,t,y+.021),P(s+w,t,y-.079),P(s-w,t,y-.079)];
    };
    let a=ring(0);
    frameInk.quad(...a,[F.v,0,-F.u],uv,paint);
    for(let j=1;j<=12;j++){
      const b=ring(j),dy=b[0][1]-a[0][1],len=Math.hypot(1.07/6,dy);
      const normal=[F.v*dy/len,1.07/6/len,-F.u*dy/len];
      for(const [i,n] of [normal,axis,normal.map(v=>-v),axis.map(v=>-v)].entries()){
        const k=(i+1)%4;
        frameInk.quad(a[i],b[i],b[k],a[k],n,uv,paint);
      }
      a=b;
    }
    frameInk.quad(...a.reverse(),[-F.v,0,F.u],uv,paint);
  }
  for(const t of [-1.06,1.06])block(0,t,top-.097,3.54,.11,.057,white);

  // Two wheeled blue bins by the approach end.
  for(const s of [2.31,2.93]){
    const t=-.83,[x,z]=point(s,t),y=pos(s,t)+.284;
    block(s,t,y+.075,.51,.79,.555,'#235489');
    block(s,t,y+.86,.575,.061,.64,'#2168a2');
    block(s,t-.29,y+.832,.44,.025,.106,'#1b4165');
    for(const u of [-.2,.2])block(s+u,t+.183,y,.084,.153,.155,'#2a3030');
    block(s,t-.296,y+.774,.489,.046,.052,'#1694b2');
    // White circular stamp and recessed dark pedal below the bin.
    const face=(a,b)=>P(s+a,t-.281,y+b),N=[F.v,0,-F.u],whiteInk=lin('#c4d4d5');
    const arc=(i,r)=>face(Math.cos(i*Math.PI/6)*r,.556+Math.sin(i*Math.PI/6)*r);
    for(let i=0;i<12;i++)
      ink.quad(arc(i,.082),arc(i,.069),arc(i+1,.069),arc(i+1,.082),N,uv,whiteInk);
    ink.quad(face(-.035,.525),face(-.026,.584),face(.026,.584),face(.035,.525),N,uv,whiteInk);
    ink.quad(face(-.091,.075),face(-.078,.174),face(.078,.174),face(.091,.075),N,uv,lin('#112844'));
    for(const e of [-1,1]){
      block(s+e*.247,t-.293,y+.136,.021,.596,.053,'#1b4273');
      block(s+e*.224,t+.31,y+.903,.046,.064,.065,'#164168');
    }
    solid(x,z,.51,.56,F.angle);
  }
  // Paint and bumpers share the bus-side edge of the speed table.
  const f=frame(r,-25);
  for(const v of [3.04,3.63]){
    const [x,z]=f.point(-25.08,v),y=ground(x,z)+.147;
    for(let i=0;i<4;i++)box('plain',x,y+i*.1,z,.243,.1,.251,i%2?'#e6a822':'#2e2d2b',f.angle);
    solid(x,z,.22,.228,f.angle);
  }
  const [x,z]=f.point(-24.99,3.34),y=ground(x,z)+.16;
  cyl('metal',x,y,z,.255,.044,white,16);
  cyl('metal',x,y+.044,z,.142,.038,white,16);
  cyl('metal',x,y,z,.025,.82,white,8);
  box('metal',x,y+.458,z,.037,.392,.51,white,f.angle);
  sign(['邨巴通道','请勿泊车'],x+.021*f.u,y+.654,z+.021*f.v,f.angle+Math.PI/2,.502,.384,
    {streetPlate:true,bg:'#25548f',fg:'#f0f0e6',fill:.876,glow:.024});
}

// The round 20 and inverted 让 share a single stem on the planted nose.
function priority({ground,cyl,sign,solid}){
  const angle=2.324,x=-987.35-3.09*Math.sin(angle),z=682.85-3.09*Math.cos(angle);
  const y=ground(x,z),yaw=angle-Math.PI;
  cyl('metal',x,y,z,.037,2.64,'#434b47',9);
  solid(x,z,.09,.09);
  const backing='#727d79';
  for(const back of [false,true]){
    const a=back?angle:yaw,u=x+(back?.022:.072)*Math.sin(yaw),v=z+(back?.022:.072)*Math.cos(yaw);
    sign('',u,y+1.983,v,a,.86,1.55,{glow:.017,draw(g,w,h){
      g.scale(w/86,h/155);
      for(const [d,c] of [[0,'#ae3026'],[6,'#f3eee1']]){
        g.fillStyle=back?backing:c;
        g.beginPath();g.arc(43,37,36-d,0,2*Math.PI);g.fill();
        g.beginPath();g.moveTo(2+d*1.7,79+d);g.lineTo(84-d*1.7,79+d);
        g.lineTo(43,151-2*d);g.closePath();g.fill();
      }
      if(!back){
        g.fillStyle='#272628';g.font='bold 39px sans-serif';g.fillText('20',43,38);
        g.font='bold 27px sans-serif';g.fillText('让',43,104);
      }else for(const j of [25,50,91,113]){
        g.fillStyle='#909792';g.fillRect(24,j,38,3);
      }
    }});
  }
}

// Fill the remaining tapered strip between the divided road ribbons.
// End the concrete under the rounded nose of the splitter.
const turn=2.324,C=Math.cos(turn),S=Math.sin(turn);
export function yueThroat(x,z){
  if(x< -1006||x> -980||z<675||z>700)return false;
  const dx=x+987.35,dz=z-682.85,u=dx*C-dz*S,v=dx*S+dz*C;
  return Math.abs(u)<3.65&&v> -9.3&&v< -4.34;
}
function approach({ground,buf,lin,solid}){
  const point=(u,v)=>[-987.35+C*u+S*v,682.85-S*u+C*v];
  const road=buf('lane',-994,689);
  const p=(u,v)=>{
    const [x,z]=point(u,v);
    return [x,ground(x,z)+.126,z];
  };
  for(let i=0;i<5;i++)for(let j=0;j<4;j++){
    const u=1.825*(j-2),v=-9.3+.992*i;
    const q=[p(u,v),p(u,v+.992),p(u+1.825,v+.992),p(u+1.825,v)];
    road.quad(...q,[0,1,0],q.map(([x,,z])=>[x*.21,z*.21]),lin('#d4d1c9'));
  }
  // A round iron lid sits just off the centre of the planted nose.
  const lid=buf('laneIron',-992,687);
  const corner=(i,j)=>{
    const [x,y,z]=p(.125+i*.39,-6.43+j*.39);
    return [x,y+.012,z];
  };
  lid.quad(corner(-1,-1),corner(-1,1),corner(1,1),corner(1,-1),[0,1,0],
    [[0,0],[0,1],[1,1],[1,0]],lin('#e1e2df'));

  // Follow the slope with a continuous coping and two clipped hedges.
  // Only the outer faces, bevels and crowns are exposed.
  const profile=[[1.204,-.08],[1.204,.245],[1.08,.245],[1.08,.399],
    [1.014,.464],[.719,.464],[.719,.51],[.656,.57],[.251,.57],[.251,.14]];
  const strip=(a)=>profile.map(([r,h])=>{
    const [x,z]=point(r*Math.cos(a),-4.55-r*Math.sin(a));
    return [x,ground(x,z)+h,z];
  });
  const stone=buf('plain',-991,686),leaves=buf('hedge',-991,686);
  let prev=strip(0);
  for(let j=1;j<=16;j++){
    const next=strip(j*Math.PI/16),a=turn+(j-.5)*Math.PI/16;
    for(let i=0;i<profile.length-1;i++){
      const [r,h]=profile[i],[R,H]=profile[i+1],l=Math.hypot(r-R,h-H);
      const n=[Math.cos(a)*(H-h)/l,(r-R)/l,-Math.sin(a)*(H-h)/l];
      const col=i<2?'#c1b5a0':i<5?'#d6ec69':'#9f4b48';
      (i<2?stone:leaves).quad(prev[i],next[i],next[i+1],prev[i+1],n,
        [[0,0],[r*.44,0],[R*.44,l*2],[0,l*2]],lin(col));
    }
    prev=next;
  }
  const [x,z]=point(0,-4.99);
  solid(x,z,1.73,.9,turn);
}

export function yueStop(env){
  approach(env);
  vergeChain(env);
  boardingGarden(env);
  boardingFence(env);
  yueAprons(env);
  innerPaving(env);
  shelter(env);
  priority(env);
}

// Black and yellow movable posts at the uphill end of the drive.
// Their chain hangs clear of the existing continuous pavement.
function vergeChain({roads,ground,box,solid}){
  const s=9.58,t=6.34,f=frame(roads[20],s);
  const foot=(u,v)=>ground(...f.point(s+u,t+v));
  const dark='#302e29',amber='#eab72e';
  for(const v of [-.91,.91]){
    const [x,z]=f.point(s,t+v),y=foot(0,v);
    // Roadside foot sits on the paving. Its partner is on the bank.
    const h=y+(v<0?.39:.22);
    box('plain',x,y-.04,z,.334,h-y+.04,.334,dark,f.angle);
    box('metal',x,h-.168,z,.349,.166,.115,amber,f.angle);
    for(let j=0;j<5;j++)
      box('metal',x,h+j*.157,z,.086,.157,.086,j%2?dark:amber,f.angle);
  }
  const [x,z]=f.point(s,t);
  solid(x,z,.335,2.154,f.angle);
  const sag=v=>foot(0,v)+.76-.085*v+.262*v*v;
  for(let j=0;j<8;j++){
    const a=.2275*(j-4),b=a+.2275,dy=sag(b)-sag(a);
    const [X,Z]=f.point(s,t+(a+b)/2);
    box('metal',X,(sag(a)+sag(b))*.5-.017,Z,.033,.034,Math.hypot(.2275,dy)+.006,
      j%2?'#e1d9b0':'#998963',f.angle,-Math.atan2(dy,.2275));
  }
}
