// 福临路 runs between A and B. On the northern end the B garden walls
// continue around the corner while the A houses have low balustrades.
import {MeshStandardMaterial,RepeatWrapping,DoubleSide} from './lib/three.module.min.js';
import {bicycle} from './cuiyi-south-details.js';
import {at} from './road-surface.js';

const stone='#dbd9cd',cream='#f2f0e9';
function railTexture({mats,cv,tx}){
  const [c,g]=cv(128,96);
  for(let i=0;i<4;i++){
    const x=i*32+16;
    for(let j=0;j<96;j++){
      const w=j<12||j>84?12:j<20?8:Math.max(4,4+6*Math.sin((j-32)*.061));
      g.fillStyle='#898475';g.fillRect(x-w,j,w*2,1);
      g.fillStyle='#dcd7c6';g.fillRect(x-w+1,j,w*1.5,1);
      g.fillStyle='#fff8e9';g.fillRect(x-w*.61,j,w*.45,1);
    }
  }
  const map=tx(c);map.wrapS=RepeatWrapping;
  mats.fulinRail=new MeshStandardMaterial({map,side:DoubleSide,roughness:.89,alphaTest:.41});
}

// The three tall conifers overlap in the Seventh Street view. Each level
// carries a broken fringe slightly wider than its attachment to the trunk.
function conifer({buf,cyl,ground,compact,walls},x,z,h){
  const b=buf('hedge',x,z),y=ground(x,z),n=compact?9:13;
  cyl('plain',x,y-.16,z,.17,h*.82,'#655345',9,.076);
  walls.push([x-.15,z,x+.15,z]);
  for(let i=0;i<17;i++){
    const k=i/17,t=y+(1.86+k*(h-2.35)),r=(1.62-1.38*k**3)*h/12.5;
    const axis=i*2.36;
    function point(j,high){
      const a=axis+(j%n)*Math.PI*2/n;
      const d=high?r*(i===16?.02:.65):r*(1+.17*Math.cos(a*5));
      return [x+d*Math.cos(a),t+(high?1.14:.24*Math.sin(a*7)),z+d*Math.sin(a)];
    }
    for(let j=0;j<n;j++){
      const a=axis+(j+.5)*Math.PI*2/n,k=.72+.165*Math.sin(j*3+i)+i*.01;
      b.quad(point(j,false),point(j,true),point(j+1,true),point(j+1,false),
        [.6*Math.cos(a),.8,.6*Math.sin(a)],[[0,0],[.19,.43],[.3,.43],[.52,0]],
        [.4*k,.6*k,k],undefined,[.61,1,.87,.76]);
      const ray=(d,lift,w)=>[x+r*d*Math.cos(a)-w*Math.sin(a),t+lift,
        z+r*d*Math.sin(a)+w*Math.cos(a)];
      const H=.35+.18*Math.cos(j*7+i*11);
      b.quad(ray(.54,.21,0),ray(.99,H-.28,-.17),ray(1.29,H,.02),ray(1.07,H+.036,.22),
        [.8*Math.cos(a),.6,.8*Math.sin(a)],[[0,0],[0,.16],[.39,.18],[.43,.09]],
        [.42*k,.59*k,.87*k]);
    }
  }
}

function bend(W,plants){
  const {roads,ground,box,walls,buf,lin}=W,r=roads[698];
  for(const [x,z,h] of [[820.1,-360.85,10.7],[823.2,-358.68,12.48],[826.47,-356.28,11.9]])
    conifer(W,x,z,h);
  // Low flowers along the curve and a pale stone bench on each side.
  for(const [d,side] of [[r.L[17]+1.2,-1],[r.L[16]+.4,1]]){
    const [x,z,u,v]=at(r,d),ry=Math.atan2(-v,u);
    const point=(p,o)=>[x+u*p-v*side*o,z+v*p+u*side*o];
    const [a,b]=point(0,5.74),y=ground(a,b)+.26;
    box('plain',a,y+.38,b,1.91,.105,.49,'#d4cfc3',ry);
    const [l,m]=point(-.92,5.74),[L,M]=point(.92,5.74);
    walls.push([l,m,L,M]);
    for(const k of [-.6,.6]){
      const [X,Z]=point(k,5.74);
      box('plain',X,y-.24,Z,.22,.63,.37,'#827867',ry);
    }
    // The red step-through faces south beside the east slab.
    // Follow the grade along the wheels, keeping the footway clear.
    if(side===1){
      const [X,Z]=point(-1.99,5.89);
      const floor=t=>ground(X-u*(t-X),Z-v*(t-X))+.26;
      bicycle({...W,ground:floor,solid:(x,z,w)=>walls.push(
        [x-u*w/2,z-v*w/2,x+u*w/2,z+v*w/2])},X,Z,ry+Math.PI,false,lin('#ad1e31'));
    }
    for(let i=-9;i<=9;i++){
      const [x,z,u,v]=at(r,d+i*.72),off=side*(7.26+.13*Math.sin(i*3));
      plants.push({x:x-v*off,z:z+u*off,k:2,s:1.08+.09*Math.cos(i),
        c:i%7===0?[1.94,.18,1.2]:[.72,.91,.54],stretch:1,azimuth:i});
    }
  }
  for(let j=0;j<19;j++){
    const x=821+j*.65,z=-363.47+j*.525;
    plants.push({x,z,k:2,s:1.14,stretch:1.2,azimuth:j,c:j%6<4?[1.84,.13,1.04]:[.97,1.05,.65]});
  }
  // Fold the courtyard around the triangular end of Seventh Street.
  // The corner gate is a separate carriage entry. The house's open
  // pedestrian door and its stair are farther west at x=808.38.
  const route=[[817.61,-365.94],[819.73,-364.02],[825.25,-354.14],[829.24,-351.31],[829.24,-349.86]];
  for(let i=1;i<route.length;i++){
    const [a,b]=route[i-1],[A,B]=route[i],x=(a+A)/2,z=(b+B)/2;
    const l=Math.hypot(A-a,B-b),ry=Math.atan2(b-B,A-a),y=ground(x,z);
    const [dx,dz]=[(A-a)/l,(B-b)/l],p=(s,h,d)=>[a+dx*s+dz*d,h,b+dz*s-dx*d];
    walls.push([a,b,A,B]);
    if(i===1){
      for(const s of [0,l]){
        box('plain',...p(s,y-.38,0),.31,2.94,.32,stone,ry);
        box('plain',...p(s,y+2.56,0),.38,.1,.38,cream,ry);
      }
      // The double gate rises to the centre above a diamond-tiled apron.
      // Keep the step shallow over the grass and reuse the neighbouring iron.
      const plain=buf('plain',x,z),iron=buf('bquIron',x,z),mid=l/2;
      const uv=[[0,0],[1,0],[1,1],[0,1]],front=[dz,0,-dx];
      const arch=t=>y+2.54-.31*((t-mid)/1.3)**2;
      for(let j=0;j<4;j++){
        const u=mid+(j-2)*.65,v=u+.65,f=(j%2)*.5;
        const panel=(d,h)=>[p(u,y+.17,d),p(v,y+.17,d),p(v,arch(v)-h,d),p(u,arch(u)-h,d)];
        plain.quad(...panel(.055,.31),front,uv,lin('#52362a'));
        iron.quad(...panel(.07,0),front,[[f,0],[f+.5,0],[f+.5,1],[f,1]],lin('#c6a267'));
      }
      box('metal',x,y+.08,z,.056,2.42,.16,'#805b35',ry);
      box('plain',...p(l,y+1.43,.21),.27,.39,.14,'#493b33',ry);
      box('metal',...p(l,y+1.72,.29),.21,.031,.03,'#b19159',ry);
      box('plain',...p(mid,y-.1,.76),2.74,.208,1.52,'#dbc9a5',ry);
      box('plain',...p(mid,y+.108,.19),2.64,.083,.38,'#695a49',ry);
      const dark=lin('#4d4846');
      for(let row=0;row<4;row++)for(let col=-4;col<=4;col++){
        const s=mid+col*.286,d=.52+row*.28;
        const tile=(a,b)=>p(s+a,y+.114,d+b);
        plain.quad(tile(-.143,0),tile(0,-.14),tile(.143,0),tile(0,.14),[0,1,0],uv,dark);
      }
    }else{
      box('plain',x,y-.43,z,l+.08,2.74,.21,cream,ry);
      box('plain',x,y+2.31,z,l+.12,.092,.26,stone,ry);
    }
  }
  // The bicycle and pole stand between the Seventh Street kerb and
  // the glass-block wall. Leave the carriage gate clear.
  bicycle({...W,solid:(x,z,w)=>walls.push([x-w/2,z,x+w/2,z])},814.55,-367.08);
  box('metal',815.63,ground(815.63,-367.08)-.04,-367.08,.066,2.58,.066,'#226956');
  walls.push([815.59,-367.08,815.67,-367.08]);
  box('hedge',814.54,ground(814.54,-366.43)-.11,-366.43,3.49,.86,.51,[.68,.82,.64]);
  // One continuous bed below the three trunks.
  box('hedge',825.1,ground(825.1,-359.74)-.16,-359.74,12.9,.8,1.18,
    [.63,.78,.72],-.67);
}

export function fulinRoad(W){
  const {roads,ground,mats,box,lin,buf,walls}=W,r=roads[698],plants=[];
  if(r?.n!=='福临路'||r.w!==8.5||r.p[13]?.[1]!==-330.6)return plants;
  railTexture(W);
  // The first slabs tuck into the higher diagonal walk.
  for(let i=0;i<6;i++){
    const x=778.25+i*.7,z=-415.955;
    box('pave',x,ground(x,z)-.02,z,.7,.21,1.03,'#c6c1af');
  }
  const tile=mats.bquTile?'bquTile':'plain';
  // Travel south from Eighth Street to Nineteenth Street. Use the
  // intersections as the limits, leaving the full area at each corner.
  for(const i of [13,11,10,9,8,7,6,5,4,3]){
    const j=i===13?11:i-1;
    const [x,z]=r.p[i],[X,Z]=r.p[j],slope=(X-x)/(Z-z),axis=t=>x+(t-z)*slope;
    const a=z+6.5,b=Z-(i===3?11.6:6.6),n=6,span=(b-a)/n;
    for(const side of [-1,1]){
      const rail=side===1&&i>=9;
      const offset=side*(side===1?7.72:7.93);
      const column=t=>axis(t)+offset;
      const base=t=>ground(column(t),t),ry=Math.atan(slope);
      const normal=[-side,0,0];
      const h=rail?1.44:(i===7||i===6?2.91:2.57);
      const cap=(k,t)=>base(t)+h-(rail?0:k===0||k===n-1?.36:0);
      const bush=side*6.83;
      for(let k=0;k<n;k++){
        const p=a+k*span,q=p+span,t=(p+q)/2;
        const y=Math.min(base(p),base(q))-.36,H=cap(k,t);
        const wallY=rail?H-.67:H;
        box(tile,column(t),y,t,.208,wallY-y,span+.006,cream,ry);
        box('plain',column(t),H,t,.29,.073,span+.008,stone,ry);
        const beam=(s,Y)=>[column(s),Y,s];
        if(rail){
          const N=Math.round(span/.96);
          buf('fulinRail',column(t),t).quad(beam(p,wallY),beam(q,wallY),beam(q,H),beam(p,H),
            normal,[[0,0],[N,0],[N,1],[0,1]],[1,1,1]);
          box('plain',column(t),wallY-.06,t,.24,.1,span+.012,stone,ry);
        }
        if(rail||k===0||k===n-1){
          const pos=k===n-1?q-.118:p+.118;
          box('plain',column(pos),y,pos,.29,H-y+.124,.24,stone,ry);
          box('plain',column(pos),H+.124,pos,.33,.065,.29,cream,ry);
        }
        // Sloping runs of tightly clipped privet behind the kerb.
        const edge=axis(t)+bush,lo=ground(edge,t);
        box('hedge',edge,lo-.18,t,.85,.83,span+.024,[.82,1.08,.75],ry);
        plants.push({x:edge,z:t,k:2,s:.63+.04*Math.cos(t),stretch:1.1,azimuth:t,
          c:[.77,.94,.67],y:lo+.26});
      }
      walls.push([column(a),a,column(b),b]);
      // A short return closes the strip between the gable and outer
      // boundary, without crossing a corner doorway or its front stair.
      for(const [k,t] of [[0,a+.106],[n-1,b-.106]]){
        const outer=column(t),len=side===1?.61:1.94,inner=outer+side*len;
        const y=base(t),top=cap(k,t)+.034;
        box(tile,(outer+inner)/2,y-.39,t,len,top-y+.39,.2,cream);
        box('plain',(outer+inner)/2,top,t,len,.072,.25,stone);
        if(side<0){
          const lo=y+.92,dir=k===0?-1:1,mid=t+dir*.108;
          const l=outer-1.71,r=outer-.25;
          buf('bquGlass',outer,t).quad([l,lo,mid],[r,lo,mid],[r,lo+.73,mid],[l,lo+.73,mid],
            [0,0,dir],[[0,0],[2,0],[2,1],[0,1]],[.88,.9,.85]);
          box('plain',(l+r)/2,lo-.044,mid,r-l+.05,.052,.085,stone);
        }
        walls.push([outer,t,inner,t]);
      }
      // Existing A trees already shade the first four blocks.
      if(side<0||i<9)for(let k=0;k<4;k++){
        const t=a+(k+.41)*span*1.5+.46*Math.sin(k*7+i*3+side);
        // Existing gaps between side street entries retain several
        // individual trees even where the original avenue breaks up.
        if(side===1&&(i===5&&k===2||i===4&&k<3||i===3&&k===3))continue;
        const v=Math.sin(i*83+k*3.68+side);
        plants.push({x:axis(t)+side*6.38,z:t,k:0,s:1.01+.126*v,
          crown:k%3===1?1:0,azimuth:i+4.1*k,c:[.81,.97,.75],stretch:.97+.06*v});
      }
    }
  }
  bend(W,plants);
  return plants;
}
