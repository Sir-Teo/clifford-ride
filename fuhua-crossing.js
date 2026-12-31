// Concrete and paint around the two signal posts and the entrances to
// the service lanes. All dimensions are in metres, +Z points south.
import {wings,junctionLevel,approaches,officeAxis} from './fuhua-junction.js';

// January 2021 Baidu 09004800122101261342316465A, tiles 4_4–4_11.
// The cars nose towards the palms. The stripe angle and the width of
// the aisle behind them are fitted to the compressed junction.
const bayX=607.58,yaw=-1.2,bays=[-957.96,-952.43,-946.99];
const up=[0,1,0],uv=[[0,0],[0,1],[1,1],[1,0]];
export function crossingPaving(W){
  // The isolated building viewer omits the road paint atlas.
  const road=W.buf('lane',600,-903),paint=W.buf(W.mats?.flatpaint?'flatpaint':'paint',600,-903);
  const r=W.rng(122809),surface=(x,z,o=0)=>[x,W.ground(x,z)+junctionLevel(z)+o,z];
  // Grid cells follow the road grade over both rows of existing asphalt.
  for(const [a,b,l,h,L,H] of wings){
    const n=Math.ceil(Math.max(h-l,H-L)/1.25),m=Math.ceil((b-a)/1.25);
    const point=(i,j)=>{
      const s=i/n,t=j/m;
      return surface((l+(h-l)*s)*(1-t)+(L+(H-L)*s)*t,a+(b-a)*t);
    };
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const q=[point(i,j),point(i,j+1),point(i+1,j+1),point(i+1,j)];
      const tone=.638+.018*r();
      road.quad(...q,up,q.map(([x,,z])=>[x*.22,z*.22]),[tone,tone,tone*.955]);
    }
  }
  // Join both road ribbons with concrete at pavement grade. The width
  // decreases with the mapped separation, so the two crosswalks still
  // align with the original paint at the lane edges.
  for(let i=0;i<83;i++){
    const a=628.5+i,b=Math.min(710,a+1);
    const point=(x,side)=>surface(x,officeAxis(x)+side*(1.321-.00522*(x-628.5)),-.039);
    const q=[point(a,-1),point(a,1),point(b,1),point(b,-1)];
    road.quad(...q,up,q.map(([x,,z])=>[x*.22,z*.22]),[.692,.692,.652]);
    if(b===710)break;
  }
  const stripe=(x,z,X,Z,wide,tint=[1,1,1],level)=>{
    const length=Math.hypot(X-x,Z-z),n=Math.ceil(length/.88);
    const u=(Z-z)*wide/(2*length),v=(x-X)*wide/(2*length);
    const height=x>=628.5&&X>=628.5?-.027:.012;
    const p=(s,d)=>{
      const a=x+(X-x)*s/n+d*u,b=z+(Z-z)*s/n+d*v;
      return level==null?surface(a,b,height):[a,W.ground(a,b)+level,b];
    };
    const row=Math.floor(r()*8),f=.68+r()*.23;
    for(let j=0;j<n;j++){
      const t=(row+.026)/8,T=(row+.974)/8;
      paint.quad(p(j,-1),p(j+1,-1),p(j+1,1),p(j,1),up,
        [[j/n,t],[(j+1)/n,t],[(j+1)/n,T],[j/n,T]],tint.map(k=>k*f));
    }
  };
  // Paired inspection covers, shallow saw cuts and a row of rectangular
  // service panels visible between the pedestrian crossings.
  const iron=W.buf('iron',600,-903);
  const slab=(sheet,x,z,w,d,h,color)=>{
    const q=[[-1,-1],[-1,1],[1,1],[1,-1]].map(([i,j])=>surface(x+i*w/2,z+j*d/2,h));
    sheet.quad(...q,up,sheet===iron?uv:q.map(([X,,Z])=>[X*.22,Z*.22]),color);
  };
  for(let i=0;i<7;i++){
    const x=586.12+5.41*i;
    for(let j=0;j<7;j++)slab(road,x,-910.985+j*2.46,.025,2.46,.005,[.24,.236,.223]);
  }
  for(let i=0;i<17;i++)slab(road,586.32+2.32*i,-903.41,2.32,.029,.006,[.246,.232,.215]);
  for(const [x,z,d] of [[609.64,-950.03,.76],[611.14,-949.55,.79],
    [588.8,-906.7,.83],[591.21,-906.68,.77],[605.06,-909.72,.87],
    [607.69,-909.72,.74],[603.02,-898.81,.9],[610.11,-898.51,.77],[620.22,-901.03,.91]]){
    slab(iron,x,z,d,d,.012,[.87,.86,.83]);
  }
  for(const x of [594.13,595.49,613.1,614.46]){
    const z=x<600?-911.24:-900.36;
    slab(road,x,z,1.347,.899,.007,[.19,.18,.158]);
    for(let i=-1;i<=1;i++)slab(road,x+.438*i,z,.408,.833,.012,[.4,.404,.411]);
  }
  // Keep the joints edge to edge. Thin dark lines break into dashes
  // at phone resolution, so use a wider, softer bevel.
  const rim=[.221,.211,.209];
  for(const x of [610.605,612.875])slab(road,x,-946.42,.05,2.916,.012,rim);
  for(let i=0;i<=8;i++){
    const z=-947.836+i*.354,t=.359+.013*(i%3);
    slab(road,611.74,z,2.22,.084,.012,[.267,.258,.252]);
    if(i<8)slab(road,611.74,z+.177,2.22,.27,.012,[t,t,t*1.025]);
  }
  const [e,w,n,s]=approaches;
  const side=(x,dir)=>{
    for(let i=-9;i<=9;i++){
      const z=-903.6+i*.953;
      stripe(x-1.62,z,x+1.62,z,.48);
    }
    const bar=dir>0?e.line:w.line;
    stripe(bar,-903.6-.25*dir,bar,-903.6-8.91*dir,.32);
  };
  // Westbound vehicles arrive on the north half.
  side(e.cross,1);
  side(w.cross,-1);
  for(const a of [n,s]){
    const z=a.cross;
    for(let i=-7;i<=10;i++)if(i!==0){
      const x=596.43+.937*i;
      stripe(x,z-1.54,x,z+1.52,.475);
    }
  }
  stripe(589.76,n.line,595.98,n.line,.302);
  // The main south bar is painted with the approach in fuhuaPaving.
  stripe(618.76,s.line,621.16,s.line,.306,undefined,W.roadY(7)+.013);
  // The club lane also has a short crossing. The east edge of the white
  // stop bar returns to the small island opposite the fountain.
  for(let i=0;i<6;i++){
    const x=616.41+i*.89;
    stripe(x,-893.28,x,-891.12,.45);
  }
  const yellow=[1,.64,.13];
  for(const x of [596.27,596.57])stripe(x,-937.65,x,-919.84,.113,yellow);
  for(const [a,b] of [[628.75,654.73],[658.89,709.79]])stripe(a,officeAxis(a),b,officeAxis(b),.131,yellow);
  // One more stripe spans the gap between the two sets of zebra paint.
  stripe(655.25,officeAxis(655.25),658.45,officeAxis(658.45),.49);
  for(let i=0;i<6;i++){
    const x=611.43+i*1.025;
    stripe(x,-963.36,x,-960.48,.487);
  }
  for(const z of bays)for(const offset of [-1.37,1.37]){
    const line=x=>z+offset+(x-bayX)/Math.tan(yaw);
    const x=z===bays[2]&&offset>0?605.43:604.89;
    stripe(x,line(x),610.09,line(610.09),.105);
  }
  for(const x of [592.91,599.55,602.59])stripe(x,-930.2,x,-920,.11);
  for(const x of [591.3,594.56,598.1,601.14,604.11]){
    const dir=x<596?1:-1,z=dir>0?-926:-922;
    stripe(x,z,x,z+3.51*dir,.199);
    for(const sign of [-1,1])stripe(x+sign*.45,z+2.31*dir,x,z+3.51*dir,.16);
  }
  for(const x of [e.cross,w.cross])for(const v of [-1,1])
    stripe(x+v*1.7,-903.49,x+v*1.7,-902.81,.1);
}

// A continuous skin with one top face. The office sleeves have
// diagonal bands around square corners. The crossing posts are round.
function marker(W,x,y,z,square){
  const b=W.buf('metal',x,z),n=square?4:W.compact?6:8;
  const dark=[.019,.018,.021],white=[.83,.836,.78];
  const body=square?[.009,.095,.072]:[.49,.064,.032];
  const levels=square?[0,.097,.19,.251,.346,.407,.5,.577]:
    [0,.294,.36,.428,.494,.562,.628,.691];
  const ring=j=>Array.from({length:n},(_,k)=>{
    const a=(k+.5)*2*Math.PI/n;
    const h=levels[j]+(square&&j>1&&j<6?(k%2?.038:-.038):0);
    const r=square?.161-.193*h:.041;
    return [x+r*Math.cos(a),y+h,z+r*Math.sin(a)];
  });
  let lo=ring(0);
  for(let j=1;j<levels.length;j++){
    const hi=ring(j);
    const color=square?(j===1||j===7?dark:j%2?white:body):j%2?body:white;
    for(let k=0;k<n;k++){
      const m=(k+1)%n,a=m*2*Math.PI/n;
      b.quad(lo[k],hi[k],hi[m],lo[m],[Math.cos(a)*(square?.991:1),square?.135:0,Math.sin(a)*(square?.991:1)],uv,color);
    }
    lo=hi;
  }
  for(let i=1;i<n-1;i+=2)b.quad(lo[0],lo[i+2],lo[i+1],lo[i],up,uv,square?dark:body);
}

function refuge(W,x,z){
  // Black and yellow modular refuge with two flexible reflector posts.
  const b=W.buf('metal',x,z),dark=W.lin('#26252a'),yellow=W.lin('#ebc749');
  // Share the elevation at each seam. Only the outer modules have
  // diagonal yellow marks on the kerb faces beside the reflectors.
  const p=(s,t,h=.11)=>{
    const X=x+s*.263,Z=z+t*.486;
    return [X,W.ground(X,Z)+junctionLevel(Z)+h,Z];
  };
  for(let i=-4;i<=4;i++){
    const a=i-.5,c=i+.5,tone=i%2?yellow:dark;
    b.quad(p(-1,a),p(-1,c),p(1,c),p(1,a),up,uv,tone);
    for(const s of [-1,1]){
      const n=Math.abs(i)===4?7:1;
      const edge=(j,h)=>p(s,i+s*(j/n-.5)+(j&&j<n?h*.6*Math.sign(i):0),h);
      for(let j=0;j<n;j++)b.quad(edge(j,-.043),edge(j,.11),edge(j+1,.11),edge(j+1,-.043),
        [s,0,0],uv,j%2?yellow:tone);
    }
  }
  for(const s of [-1,1]){
    const t=s*4.5;
    b.quad(p(-s,t,-.043),p(s,t,-.043),p(s,t),p(-s,t),[0,0,s],uv,dark);
  }
  for(const s of [-1,1]){
    const a=z+s*1.85,y=W.ground(x,a)+junctionLevel(a)+.104;
    W.cyl('metal',x,y,a,.121,.071,'#292527',9);
    marker(W,x,y+.071,a,false);
  }
  W.solid(x,z,.526,4.37);
}

export function junctionEdges(W){
  const plants=[];
  refuge(W,596.42,-916.5);
  refuge(W,596.42,-891.88);
  const stone=W.buf('kerb',610,-913),walk=W.buf('pave',608,-913);
  const p=(x,z,h)=>[x,W.ground(x,z)+h,z];
  const plant=(x,z,k,s,lift,c)=>plants.push({x,z,k,s,lift,c});
  function island(rows,turf){
    // Entries at both ends taper to a small end face. Cover each span
    // independently so an island never bridges the slope.
    const ring=rows.map(([z,l])=>[l,z]).concat(rows.map(([z,,h])=>[h,z]).reverse());
    for(let i=0;i<ring.length;i++){
      const [x,z]=ring[i],[X,Z]=ring[(i+1)%ring.length],L=Math.hypot(X-x,Z-z);
      W.walls.push([x,z,X,Z]);
      const normal=[(z-Z)/L,0,(X-x)/L];
      const n=Math.ceil(L/.59);
      for(let j=0;j<n;j++){
        const edge=(u,y)=>p(x+(X-x)*u/n,z+(Z-z)*u/n,y);
        stone.quad(edge(j,.058),edge(j+1,.058),edge(j+1,.347),edge(j,.347),normal,uv,[.52,.49,.417]);
      }
    }
    for(let i=1;i<rows.length;i++){
      const [a,l,r]=rows[i-1],[b,L,R]=rows[i];
      const count=Math.ceil((b-a)/1.4),cols=Math.ceil(Math.max(r-l,R-L)/1.4);
      for(let j=0;j<count;j++)for(let k=0;k<cols;k++){
        const q=(i,f)=>{
          const t=i/count,s=f/cols;
          return p((1-t)*(l+(r-l)*s)+t*(L+(R-L)*s),a+(b-a)*t,.347);
        };
        const ps=[q(j,k),q(j+1,k),q(j+1,k+1),q(j,k+1)];
        walk.quad(...ps,up,ps.map(([x,,z])=>[x*.48,z*.48]),turf?[.64,.36,.25]:[1,.95,.87]);
      }
    }
  }
  island([[-960.83,603.58,604.44],[-960.26,603.35,604.74],[-944.74,603.52,604.82],
    [-943,605.07,610.85],[-936,606.36,611.4],[-919,606.38,611.36],
    [-916.6,607.9,611],[-915.37,609.22,610.71],[-915.03,609.7,610.31]],true);
  island([[-893.15,610.31,612.6],[-892.73,609.95,613.21],[-890,607.22,615.03],
    [-886,607.31,615.03],[-881,607.7,614.4],[-879.9,608,614.26]],true);
  for(let i=0;i<9;i++){
    const z=-959.13+i*4.66;
    plant(i<4?604.04+.03*i:608.23,z,1,.77+.034*(i%3),.34);
  }
  for(let i=-17;i<22;i++)for(const side of [-1,1]){
    const x=i< -2?604.14+.007*i+side*.35:i===-2?606.04+side*.49:608.3+side*.67;
    plant(x,-941.69+1.01*i,2,.67,.32,i%5?[.92,1.11,.74]:[2.9,.6,1.1]);
  }
  for(const z of [-887.9,-882.4]){
    plant(609.01,z,1,.71,.34);
    for(let j=0;j<5;j++)plant(608.6,z+j*.68-1.62,2,.67,.35);
  }
  parkingFence(W);
  for(const z of bays)plants.push({x:bayX,z,s:yaw,k:4});
  for(const x of [641.9,647.05,652.2,662,667.2,672.37,677.58,682.71,687.86,693.04,698.22,703.42]){
    const z=officeAxis(x),y=W.ground(x,z)+.151;
    W.box('metal',x,y-.02,z,.303,.056,.303,'#252628');
    marker(W,x,y+.036,z,true);
  }
  return plants;
}

// The reverse views at the palm bays show white loops on a single low
// rail. Repeat one open arch per tile, with a shaded edge on the tube.
function parkingFence({mats,cv,tx,buf,ground,box,solid}){
  if(mats.rail&&!mats.fuhuaLoops){
    const [c,g]=cv(64,128);
    g.beginPath();g.moveTo(9,128);g.arc(32,29,23,Math.PI,2*Math.PI);g.lineTo(55,128);
    g.lineWidth=9;g.strokeStyle='#a1a7a6';g.stroke();
    g.lineWidth=6;g.strokeStyle='#ffffff';g.stroke();
    const rail=mats.fuhuaLoops=mats.rail.clone();
    rail.map=tx(c);
    rail.map.wrapS=mats.rail.map.wrapS;
  }
  const hoops=buf('fuhuaLoops',613,-949),marks=buf('metal',613,-949);
  const fence=[[613.31,-959.38,0],[613.31,-945.48,7],[611.56,-939.66,3],[611.75,-926.08,7]];
  for(let j=1;j<fence.length;j++){
    const [a,b]=fence[j-1],[A,B,n]=fence[j];
    const dx=(A-a)/n,dz=(B-b)/n,L=Math.hypot(dx,dz),h=Math.atan2(dx,dz);
    solid((a+A)/2,(b+B)/2,.148,L*n,h);
    for(let i=0;i<=n;i++){
      const x=a+i*dx,z=b+i*dz,y=ground(x,z)+junctionLevel(z);
      if(i<n||j===fence.length-1){
        box('metal',x,y-.034,z,.319,.114,.27,'#444948',h);
        box('metal',x,y+.06,z,.078,.615,.075,'#eeeeeb',h);
        // Low amber tabs face the lanes. The north end carries a
        // diagonal yellow stripe facing back towards the parked row.
        for(const s of [-1,1]){
          const nx=s*dz/L,nz=-s*dx/L;
          const tab=(u,v)=>[x+.041*nx-u*nz,y+v,z+.041*nz+u*nx];
          marks.quad(tab(-.031,.21),tab(-.031,.29),tab(.031,.29),tab(.031,.21),
            [nx,0,nz],uv,[1,.324,.042]);
        }
        if(j===1&&!i){
          const plate=(v,V,tilt,d,c)=>{
            const corner=(u,t)=>[x+u,y+t+u*tilt,z+d];
            marks.quad(corner(-.034,v),corner(.034,v),corner(.034,V),corner(-.034,V),[0,0,1],uv,c);
          };
          plate(.327,.592,0,.04,[.035,.035,.029]);
          plate(.416,.514,1,.043,[1,.815,.04]);
        }
      }
      if(i===n)break;
      const Y=ground(x+dx,z+dz)+junctionLevel(z+dz),slope=Y-y;
      box('metal',x+dx/2,(y+Y)/2+.127,z+dz/2,.058,.066,Math.hypot(L,slope),
        '#e5e8e6',h,-Math.atan2(slope,L));
      const point=(t,v)=>[x+dx*t,y+slope*t+v,z+dz*t];
      hoops.quad(point(0,.18),point(0,.64),point(1,.64),point(1,.18),
        [dz/L,0,-dx/L],[[0,0],[0,1],[9,1],[9,0]],[1,1,1]);
    }
  }
}
