// 福荫路. The C区 terraces end in pairs on the east side of the road.
// Opposite 二十三街 the path behind the bus stop belongs to 翠湖居.
// See docs/fuyin-road.md for the street views and fitting assumptions.
import {cuiyiHydrant} from './cuiyi-east.js';
import {equGate} from './equ-twenty-two.js';
import {stopX,stopZ,pitch,boardX,boardZ} from './fuyin-stop.js';
import {clippedHedge} from './street-hedge.js';

const stone='#d0cbc0',ivory='#efede6',iron='#35413d';
const hedge=[.71,1.02,.71];

function tree(items,x,z,s,tall,crown){
  items.push({x,z,k:0,crown,s,stretch:tall/s,azimuth:z*.67,
    c:[.83,.97,.76],lift:.10});
}

// The trough below each pair of gables follows the foot of the walls.
// Short segments keep the top above grade on the climb to 十三街.
function bed(W,x,a,b,w,h){
  clippedHedge(W,()=>x,a,b,w,h,hedge);
}

function endWalls(W,items){
  const {box,fits,ground}=W;
  for(const s of W.D.cqu.sites){
    if(!s.first||s.group!==0)continue;
    const [x,z]=s.p[0],d=s.side;
    // A separate branch pipe turns in towards the casement. The
    // existing end window occupies v=3.17..4.29 in both renderers.
    const Z=z+d*3.73,pipe=Z+d*.84,y=ground(x,pipe);
    const occupied=(s.n*7+(d>0?2:0))%5;
    box('metal',x-.091,y,pipe,.056,s.base+3.12*s.floors-y,.055,'#bbb7a9');
    for(let i=0;i<s.floors;i++){
      const sill=s.base+2.565+3.12*i;
      box('metal',x-.061,sill-.09,pipe,.139,.054,.086,'#908d83');
      box('plain',x-.22,sill,Z,.48,.086,1.23,stone);
      if(i)box('plain',x-.01,s.base+3.12*i,z+d*5.42,.032,.024,10.84,'#afa999');
      if(i===s.floors-1||!((occupied+i*2)%4))continue;
      fits.push([3,x-.009,sill+.441,Z,-Math.PI/2,1,1,
        occupied===1?[.65,.65,.61]:[.82,.82,.78]]);
      box('metal',x-.091,sill+.18,Z+d*.61,.058,.05,.49,'#aaa698');
    }
    if(d>0)continue;
    const mid=z+1.6;
    bed(W,x-.74,mid-12.56,mid+12.56,1.38,.60);
    W.walls.push([x-1.16,mid-12.54,x-1.16,mid+12.54]);
    for(const k of [-1,0,1]){
      const t=mid+k*8.32+.43*Math.sin(s.n*7.3+k);
      // Two pre-existing trees stand beside the first and second rows.
      if(Math.abs(t+548.9)<3||Math.abs(t+507.1)<3)continue;
      tree(items,x-1.29,t,.56+.064*Math.sin(t),.99+.124*Math.sin(t*.89),1);
    }
  }
}

// Painted corners, narrow raised lips and a square seat around each
// support. The roof cheeks reuse the clay texture of the nearby houses.
function canopy({box,buf,lin,solid,ground},x,z,y){
  const a=pitch/2,rise=.68,h=y+2.73,roof=buf('tile',x,z);
  const foot=ground(x,z)+.27;
  // Straight columns meet the shaded underside of the tiled fascia.
  // Close only the four visible sides between each slab and its support.
  const wall=buf('plain',x,z);
  const sides=(r,b,t,col,lo,hi)=>{
    const u=2*r/3,v=(t-b)/3;
    for(const [c,s] of [[1,0],[0,1],[-1,0],[0,-1]]){
      const p=(d,Y)=>[x+r*c-s*d,Y,z+r*s+c*d];
      wall.quad(p(-r,b),p(-r,t),p(r,t),p(r,b),[c,0,s],
        [[0,0],[0,v],[u,v],[u,0]],lin(col),undefined,[lo,hi,hi,lo]);
    }
  };
  sides(.56,foot-.56,foot+.35,stone,.85,.57);
  box('plain',x,foot+.35,z,1.31,.11,1.31,ivory);
  sides(.205,foot+.46,y+2.35,ivory,.96,.52);
  solid(x,z,1.31,1.31);
  const v=(i,b,p)=>{
    const angle=i*Math.PI/2,c=Math.cos(angle),s=Math.sin(angle);
    return [x+c*b-s*p,h+rise*(1-b/a),z+s*b+c*p];
  };
  // Split each tile face at the hip strips. All five triangles share
  // the same slope and texture scale, with no raised ends at the eaves.
  const length=Math.hypot(a,rise),tile=lin('#c69d92'),trim=lin('#9a624e');
  for(let i=0;i<4;i++){
    const t=i*Math.PI/2,n=[Math.cos(t)*rise/length,a/length,Math.sin(t)*rise/length];
    const point=(b,p,c)=>roof.v(...v(i,b,p),...n,.885*(1-p/a),.99*(1-b/a),...c);
    const w=.042;
    roof.tri(point(a,a-w,tile),point(a,w-a,tile),point(w,0,tile));
    const tip=point(0,0,trim),inner=point(w,0,trim);
    const l=point(a,a,trim),u=point(a,a-w,trim),r=point(a,-a,trim),m=point(a,w-a,trim);
    roof.tri(tip,l,u,tip,u,inner,tip,inner,m,tip,m,r);
  }
}

function notices({ground,box,solid,buf,lin},x,z,i){
  const y=ground(x,z),w=1.56;
  for(const dz of [-.717,.717])box('metal',x,y-.13,z+dz,.044,1.97,.045,'#94938b');
  box('metal',x,y+.74,z,.069,1.11,w,'#bbb9ac');
  box('plain',x+.044,y+.794,z,.031,1.014,w-.1,'#777e79');
  solid(x,z,.12,w);
  // Facing west, north is on the right. The middle case has overlapping
  // purple and green posters. Only part of the south case clears the bus.
  const face=buf('white',x,z),uv=[[0,0],[1,0],[1,1],[0,1]];
  const sheet=(u,v,d,h,tint,layer=0)=>{
    const point=(a,b)=>[x+.063+layer*.004,y+.83+b,z+.70-a];
    face.quad(point(u,v),point(u+d,v),point(u+d,v+h),point(u,v+h),
      [1,0,0],uv,lin(tint));
  };
  const pale='#dce2e6',green='#a9c7a1';
  if(i===1){
    sheet(0,.27,.62,.67,'#794873');
    sheet(.56,.38,.61,.56,green,1);
    sheet(.31,.34,.36,.51,'#c3d6a5',2);
    for(let k=0;k<4;k++)sheet(.36,.46+k*.086,.25-.02*k,.03,'#65866b',3);
  }else if(!i)sheet(0,0,1.4,.23,'#8db792');
  for(let j=0;j<4;j++){
    if(i===1&&j<2)continue;
    const u=.01+j*.35,h=i===1?.34:.86-j%2*.12,v=i===1?.01:.93-h;
    sheet(u,v,.332,h,j%2?pale:'#cbd7e2',3);
    sheet(u+.036,v+h-.08,.245,.026,'#87969c',4);
    for(let k=0;k<(i===1?3:7);k++)
      sheet(u+.023,v+h-.14-k*.063,.279-.022*(k%3),.012,'#a3b0ba',4);
  }
}

function curbside(W,items){
  const {ground,buf,box,lin,solid,walls}=W;
  // The old west tree row is removed by the E district model. Keep the
  // two access gaps and both existing paths behind the new line clear.
  for(const z of [102,109,116,124,132,140,146,154,162,171,182,190,198,207,215,
    229,234,245,252.7,264.1,271.4,278.5,286.1]){
    const x=z>228&&z<253?405.85:z>260?409.66:409.46+.18*Math.cos(z);
    tree(items,x,z,.87+.098*Math.cos(z),1.12+.108*Math.sin(z),z>260?1:0);
  }
  for(const [a,b] of [[131,173.4],[179,218.4],[227,256.5]]){
    const n=Math.ceil((b-a)/3.5),x=407.53;
    for(let i=0;i<n;i++){
      const p=a+(b-a)*i/n,q=a+(b-a)*(i+1)/n;
      const point=(z,h)=>[x,ground(x,z)+h,z];
      buf('rail',x,p).quad(point(q,.06),point(p,.06),point(p,1.68),point(q,1.68),
        [1,0,0],[[0,0],[2,0],[2,1],[0,1]],lin(iron));
      box('metal',x,ground(x,p)-.09,p,.086,1.85,.088,iron);
      if(i===n-1)box('metal',x,ground(x,q)-.09,q,.086,1.85,.088,iron);
      if(i%3===1)box('hedge',x+.42,ground(x,p)+.34,p,.76,1.38,2.17,hedge);
    }
    bed(W,x+.47,a,b,1.06,.63);
    walls.push([x,a,x,b]);
  }
  bed(W,409.84,227,235.46,1.46,.61);
  bed(W,409.84,252.38,255.94,1.46,.63);
  for(let i=0;i<3;i++)notices(W,boardX,boardZ(i),i);

  // Facing the approach from the terminal. The hydrant is set
  // behind the south post on the planted side of the turn.
  const X=409.36,Z=261.62,H=ground(X,Z),angle=2.17;
  const dx=Math.cos(angle),dz=-Math.sin(angle);
  for(const d of [-.568,.568])
    box('metal',X+d*dx,H-.12,Z+d*dz,.046,1.62,.046,ivory,angle);
  box('metal',X,H+.69,Z,1.15,.81,.056,ivory,angle);
  W.sign(['巴士总站','禁止停车'],X-.034*dz,H+1.095,Z+.034*dx,angle,1.115,.78,
    {streetPlate:true,bg:'#174780',fg:'#fffdf6',fill:.86,glow:.04});
  solid(X,Z,.75,1.01);
  cuiyiHydrant(W,408.99,262.54);

  // Extend the pavement back to the hedge, following the crossfall.
  const strip=buf('pave',409,242);
  const point=(x,z)=>[x,ground(x,z)+.27,z];
  for(let i=0;i<20;i++){
    const a=235.46+i*.846,b=a+.846;
    const p=[point(408.53,a),point(408.53,b),point(410.22,b),point(410.22,a)];
    strip.quad(...p,[0,1,0],p.map(([x,,z])=>[x*.76,z*.76]),[.83,.81,.78]);
  }
  const x=stopX,z=stopZ,y=ground(x,z)+.273;
  box('plain',x,y+2.35,z,pitch,.38,5*pitch,'#dddcd6');
  const joint=buf('plain',x,z);
  for(const k of [-1.5,-.5,.5,1.5]){
    const p=(h,d)=>[x+pitch/2+.004,y+h,z+pitch*k+d];
    joint.quad(p(2.35,-.01),p(2.73,-.01),p(2.73,.01),p(2.35,.01),
      [1,0,0],[[0,0],[0,1],[1,1],[1,0]],lin('#948e83'));
  }
  for(let k=-2;k<=2;k++)canopy(W,x,z+pitch*k,y);
  // Red at the railings, charcoal and blue out in front of the planting.
  bed(W,409.34,251.01,252.36,1.04,.63);
  for(const [X,Z,c] of [[409.24,250.56,'#962e36'],[410.25,251.37,'#34383d'],[410.25,251.98,'#1a4e91']]){
    const Y=ground(X,Z)+.27;
    box('metal',X,Y,Z,.413,.061,.412,'#353837');
    box('plain',X,Y+.06,Z,.48,.794,.47,c);
    box('plain',X,Y+.854,Z,.542,.053,.527,c);
    box('plain',X,Y+.907,Z,.482,.037,.412,c);
    const face=buf('plain',X,Z),p=(u,v)=>[X+.243,Y+v,Z-u];
    const mark=(y,r,h,tint)=>face.quad(p(-r,y),p(r,y),p(r,y+h),p(-r,y+h),
      [1,0,0],[[0,0],[1,0],[1,1],[0,1]],lin(tint));
    mark(.721,.144,.085,'#24292b');
    mark(.497,.062,.139,'#d5d1b8');
    for(const k of [-1,1])mark(.426+k*.023,.089,.013,ivory);
    solid(X,Z,.48,.47);
  }
}

export function fuyinRoad(W){
  const r=W.roads[9],items=[];
  if(r?.n!=='福荫路'||r.w!==8.5||r.p[3]?.[1]!==256.3||
     r.p[22]?.[0]!==413.7||!W.D?.cqu)return items;
  endWalls(W,items);
  if(W.D.equ){curbside(W,items);equGate(W)}
  return items;
}
