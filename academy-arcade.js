// Lower Elementary, looking north in the supplied first photograph.
// The roof follows the 74 m strip on the western aerial. The basketball
// equipment is kept just outside the later pair of small pitch markings.
import {lowerWestY as y} from './academy-site.js';
import {vergeSprays,vergeFan,crown,leafy} from './xueyuan-planting.js';

import {walkX,firstBay,bays,pitch} from './academy-west-plan.js';
export {walkX,firstBay,bays,pitch};
const beamY=y+3.984;
export const lampY=beamY-.083;
const x=walkX,side=1.56,cream='#eee5d7',up=[0,1,0],uv=[[0,0],[1,0],[1,1],[0,1]];
const bottom=beamY+.358,top=bottom+.238;
// A warm bounce from the terracotta paving reaches the white ceiling
// under the slab. Only downward faces pick up this tint.
const bounce=[1.67,1.06,1.02],beamFace='#d9ae92';
function soffit(W,X,Y,Z,w,d){
  const p=(u,v)=>[X+w*u/2,Y-.006,Z+d*v/2];
  W.buf('white',X,Z).quad(p(-1,-1),p(1,-1),p(1,1),p(-1,1),[0,-1,0],uv,bounce);
}
function slab(W,X,Z,w,d){
  // Adjacent panels meet at the bays and the two end caps close the
  // run. Only the roof and warm underside are exposed between beams.
  const p=(u,v)=>[X+w*u/2,top,Z+d*v/2];
  W.buf('white',X,Z).quad(p(-1,-1),p(-1,1),p(1,1),p(1,-1),up,uv,W.lin(cream));
  soffit(W,X,bottom,Z,w,d);
}

// A material wraps exactly once around each column. The paving repeats
// between structural bays, with a pair of rose courses crossing the floor.
function finishes(W){
  if(!W.cv||!W.mats?.white||W.mats.walkTiles)return;
  const r=W.rng(76807);
  for(const shaft of [true,false]){
    const w=shaft?288:704,h=shaft?608:656;
    const [c,g]=W.cv(w,h);
    g.fillStyle=shaft?'#f5e7cf':'#211c1b';g.fillRect(0,0,w,h);
    const rows=shaft?19:41,cols=shaft?24:44;
    const a=w/cols,b=h/rows,gap=shaft?.85:1.62;
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
      const rose=j===4||j===rows-5;
      const l=Math.round((shaft?14:23)*r());
      g.fillStyle=shaft?'rgb('+(217+l)+','+(175+l)+','+(143+l)+')':
        rose?'rgb('+(195+l)+','+(135+l)+','+(113+l)+')':
          'rgb('+(212+l)+','+(173+l)+','+(139+l)+')';
      g.fillRect(i*a+gap/2,j*b+gap/2,a-gap,b-gap);
      g.fillStyle='rgba(255,255,255,.3)';g.fillRect(i*a+gap/2,j*b+gap/2,a-gap,1.1);
    }
    W.speck(g,w,h,shaft?19000:36000,.19);
    if(!shaft){
      // The sharp edge of the roof shadow crosses just east of the
      // centre. Carry the slant of the shafts through the UV seam.
      const edge=g.createLinearGradient(0,0,w,0);
      edge.addColorStop(0,'#43241539');edge.addColorStop(.14,'#522c1600');
      edge.addColorStop(.566,'#522c1600');edge.addColorStop(.574,'#231d326b');
      edge.addColorStop(.87,'#31252f68');edge.addColorStop(1,'#191121a4');
      g.fillStyle=edge;g.fillRect(0,0,w,h);
      const u=w*(.5-side/3.9);
      for(const t of [0,h])for(const d of [43,46,49]){
        g.beginPath();
        g.moveTo(u,t-d);g.lineTo(.57*w,t-d+.63*h);
        g.lineTo(.57*w,t+d+.63*h);g.lineTo(u,t+d);
        g.closePath();g.fillStyle='rgba(38,29,38,.21)';g.fill();
      }
      for(const s of [-1,1])for(const z of [0,h]){
        const u=w*(.5+s*side/3.9),a=g.createRadialGradient(u,z,30,u,z,143);
        a.addColorStop(0,'#402715a1');a.addColorStop(.24,'#40271559');a.addColorStop(1,'#40271500');
        g.fillStyle=a;g.fillRect(0,0,w,h);
      }
    }else{
      const a=g.createLinearGradient(0,0,0,h);
      a.addColorStop(0,'#36260f77');a.addColorStop(.092,'#36260f00');
      a.addColorStop(.927,'#33230d00');a.addColorStop(1,'#33230d6b');
      g.fillStyle=a;g.fillRect(0,0,w,h);
    }
    const m=W.mats[shaft?'pierTiles':'walkTiles']=W.mats.white.clone();
    m.map=W.tx(c);m.roughness=.91;
  }
}

// A real open ring, including the reveal and the little projecting rim.
// Stretch the outer loop to the corners of a square. There is no slab
// across the opening, including in the compact renderer.
function skylight(W,z){
  const B=W.buf('white',x,z),n=W.compact?24:32;
  const tint=W.lin('#dec3ab'),rim=[1.29,1,.81],roof=W.lin('#b8b4a8');
  const lip=bottom-.103,hole=.445;
  const point=(i,y,r)=>{
    const a=i*2*Math.PI/n,c=Math.cos(a),s=Math.sin(a);
    const d=r??.72/Math.max(Math.abs(c),Math.abs(s));
    return [x+c*d,y,z+s*d];
  };
  for(let i=0;i<n;i++){
    const a=(i+.5)*2*Math.PI/n,c=Math.cos(a),s=Math.sin(a);
    const ring=(h,k,r,R,normal,col,reverse=false,shade)=>{
      const p=point(i,h,r),q=point(i+1,h,r),u=point(i+1,k,R),v=point(i,k,R);
      if(reverse)B.quad(q,p,v,u,normal,uv,col,undefined,shade);
      else B.quad(p,q,u,v,normal,uv,col,undefined,shade);
    };
    ring(top,top,hole,null,up,roof);
    // 03:28.90–03:29.48 shows daylight fading down the inner wall.
    // Keep the light on the round lip, clear of the square panel seams.
    ring(bottom-.006,bottom-.006,.557,null,[0,-1,0],bounce,true);
    ring(lip,lip,hole,.557,[0,-1,0],bounce,true,[1,1,.78,.78]);
    ring(lip,top,hole,hole,[-c,0,-s],rim,false,[.8,.8,1.46,1.46]);
    ring(lip,bottom,.557,.557,[c,0,s],tint,true,[1,1,.66,.66]);
  }
  for(const s of [-1,1]){
    slab(W,x+s*1.29,z,1.14,1.44);
    slab(W,x,z+s*(pitch+1.44)/4,3.72,(pitch-1.44)/2);
  }
}

function border(W,s,a,b){
  const X=x+s*2.49,w=.96,z=(a+b)/2,h=s<0?.91:.86;
  W.box('plain',X,y,z,w+.09,.097,b-a,'#827666');
  W.solid(X,z,w,b-a);
  const site={...W,ground:()=>y};
  // Clipped box with small leaves, rounded at the shoulders and ends.
  if(leafy(W))crown(site,X,a+.025,b-.025,h+.01,w,s<0?[.205,.36,.07]:[.1,.215,.052]);
  else W.box('hedge',X,y+.052,z,w,h-.062,b-a-.05,s<0?[.265,.395,.073]:[.111,.224,.056]);
  vergeSprays(site,X,a,b,w,h,-s,s<0?[.294,.433,.091]:[.105,.216,.049]);
  if(s>0){
    // A continuous bank of spreading palms. Keep the stems rooted
    // behind the hedge and the overhanging tips out of the aisle.
    // Their lower leaves close the gap down to the soil.
    if(leafy(W))crown(site,277.42,a+.06,b-.06,1.12,.66,[.045,.1,.032]);
    vergeSprays(site,277.42,a,b,.72,1.36,-1,[.06,.135,.043]);
    for(let v=a+1.3;v<b-1.25;v+=1.69)vergeFan(site,277.27+.1*Math.cos(v),v,true);
  }
}

// The crossbeams darken where they meet the side beams. The film at
// 03:29.22 and 03:29.75 shows the dome against the lighter middle.
// Only the two vertical faces and the underside are exposed.
function crossbeam(W,z){
  const b=W.buf('white',x,z),paint=W.lin(beamFace);
  const half=1.696-.478/2,low=beamY+.003;
  const point=(u,s,h=low)=>[x+u,h,z+s*.2675];
  for(const s of [-1,1]){
    const a=-s*half,d=s*half;
    b.quad(point(a,s),point(d,s),point(d,s,bottom-.006),point(a,s,bottom-.006),
      [0,0,s],uv,paint,undefined,[1,1,.72,.72]);
    const l=Math.min(0,d),r=Math.max(0,d);
    b.quad(point(l,-1),point(r,-1),point(r,1),point(l,1),[0,-1,0],uv,bounce,
      undefined,s<0?[.72,1,1,.72]:[1,.72,.72,1]);
  }
}

function dome(W,z){
  // The near edge of the crossbeam carries the fitting, just clear
  // of the next skylight when looking along the ceiling in Photo 1.
  const {cyl}=W;
  cyl('plain',x,lampY+.015,z,.113,.079,'#efdbbf',9,.079);
  cyl('metal',x,lampY+.002,z,.106,.014,'#564739',8);
  cyl('white',x,lampY-.041,z,.084,.043,'#c4a586',8,.099);
  cyl('white',x,lampY-.074,z,.031,.033,'#b9997f',7,.084);
}

// The court-side fascia in Photo 1 has a thin loose end, then a twisted
// drop behind it. Two crossing strips keep the lead visible from the side.
function drops(W){
  const X=x-1.919;
  for(const [bay,d,h] of [[17,-.21,2.17],[16,.21,.84],[15,.45,2.22]]){
    const z=firstBay+pitch*bay+d,b=W.buf('white',X,z);
    const paired=bay===16,n=paired?18:1;
    const width=paired?.009:.005;
    for(const s of paired?[-1,1]:[1]){
      const c=W.lin(s<0?'#796452':'#413635');
      const p=(j,e,f)=>{
        const t=j/n,a=j*1.86,r=paired&&j?.017*s:0;
        return [X+e*width+r*Math.cos(a),beamY+.038+(y+h-beamY-.038)*t,
          z+f*width+r*Math.sin(a)+.043*t];
      };
      for(let i=0;i<n;i++){
        b.quad(p(i,-1,0),p(i+1,-1,0),p(i+1,1,0),p(i,1,0),[0,0,1],uv,c);
        b.quad(p(i,0,1),p(i+1,0,1),p(i+1,0,-1),p(i,0,-1),[1,0,0],uv,c);
      }
    }
  }
}

function goal(W,z){
  // Photo 1 looks across the low rim, past the two stays on the back
  // of the fan-shaped board. Keep its entire footprint off the pitch.
  const blue='#418ad0',red='#d85839',ink=W.lin('#e4e1d7'),edge=W.lin('#9e9f98');
  const plate=W.buf('plain',270.73,z),p=(s,d,h)=>[270.73+.018*s,y+h,z+d];
  const arch=d=>2.117-.195*(d/.6)**2,base=d=>1.204+Math.max(0,Math.abs(d)-.45);
  for(let i=-4;i<4;i++){
    const a=i*.15,b=a+.15;
    for(const s of [-1,1]){
      const [l,r]=s<0?[a,b]:[b,a];
      plate.quad(p(s,l,base(l)),p(s,r,base(r)),p(s,r,arch(r)),p(s,l,arch(l)),[s,0,0],uv,ink);
    }
    plate.quad(p(-1,a,arch(a)),p(-1,b,arch(b)),p(1,b,arch(b)),p(1,a,arch(a)),up,uv,edge);
    plate.quad(p(1,a,base(a)),p(1,b,base(b)),p(-1,b,base(b)),p(-1,a,base(a)),[0,-1,0],uv,edge);
  }
  W.cyl('metal',271.92,y,z,.073,1.066,blue,8);
  W.box('metal',271.618,y+.839,z,.129,.814,.132,blue,0,0,.862);
  W.box('metal',271.032,y+1.437,z,.608,.127,.14,blue);
  for(const s of [-1,1]){
    plate.quad(p(-s,s*.6,base(.6)),p(s,s*.6,base(.6)),p(s,s*.6,arch(.6)),p(-s,s*.6,arch(.6)),[0,0,s],uv,edge);
    W.box('metal',270.765,y+1.723,z+s*.34,.041,.235,.038,'#263747');
    W.box('metal',270.85,y+1.405,z+s*.17,.034,.527,.034,blue,Math.atan2(-.17,.34*s),.81);
    W.box('white',270.705,y+1.391,z+s*.24,.018,.362,.029,red);
  }
  for(const h of [1.391,1.724])W.box('white',270.705,y+h,z,.018,.029,.451,red);
  W.box('metal',270.655,y+1.365,z,.129,.041,.12,red);
  W.box('metal',270.66,y+1.321,z,.166,.019,.027,red,0,0,-.78);
  for(let i=0;i<14;i++){
    const a=i*Math.PI/7;
    W.box('metal',270.415+.195*Math.cos(a),y+1.378,z+.195*Math.sin(a),.021,.023,.092,red,-a);
  }
  W.solid(271.101,z,1.788,1.2);
}

// Graduation film, 03:28.90 and 03:29.68. Two red slatted bodies remain
// visible together. Place each just beyond a court-side shaft in the
// direction of the dorms. The two particular bays are estimates.
function arcadeBins(W){
  const X=x-side-.046,iron='#323633';
  for(const bay of [9,15]){
    const Z=firstBay+pitch*bay+.59;
    const box=(dx,h,dz,w,H,d,c)=>W.box('metal',X+dx,y+h,Z+dz,w,H,d,c);
    box(0,.013,0,.44,.085,.46,iron);
    box(0,.089,0,.407,.601,.415,'#542d24');
    for(const s of [-1,1])box(s*.225,.043,0,.037,.947,.062,iron);
    box(0,.688,0,.448,.052,.458,iron);
    // Inset dark liner behind the thin return on the lip.
    box(0,.74,0,.37,.004,.379,'#0e1110');
    for(const s of [-1,1]){
      box(s*.191,.74,0,.018,.034,.409,iron);
      box(0,.74,s*.197,.371,.034,.015,iron);
    }
    box(0,.943,0,.53,.064,.516,iron);
    box(0,1.007,0,.421,.018,.38,'#545950');
    const Q=W.buf('metal',X,Z);
    for(const [u,v] of [[1,0],[0,1],[0,-1]]){
      const P=(w,h,d)=>[X+d*u+w*v,y+h,Z+d*v-w*u];
      const strip=(a,b,c,e,d,col)=>Q.quad(P(a,b,d),P(c,b,d),P(c,e,d),P(a,e,d),
        [u,0,v],uv,W.lin(col));
      for(let i=-3;i<=3;i++)strip(i*.057-.024,.105,i*.057+.024,.682,.211,
        i%2?'#a04932':'#8e3629');
      // A pale plate with a small dark basket, legible from either end.
      if(v){
        strip(-.081,.332,.081,.511,.215,'#e0dcc6');
        strip(-.033,.358,.037,.432,.219,iron);
        strip(-.043,.44,.047,.454,.219,iron);
      }
    }
    W.solid(X,Z,.53,.516);
  }
}

export function westArcade(W){
  finishes(W);
  const {box,cyl,solid,ground}=W;
  drops(W);
  arcadeBins(W);
  for(const s of [-1,1]){
    // One continuous edge closes the slab above each side beam.
    const p=(i,h)=>[x+s*1.86,h,firstBay+i*bays*pitch];
    const a=s<0?0:1,b=1-a;
    W.buf('white',x,-87.205).quad(p(a,bottom),p(b,bottom),p(b,top),p(a,top),[s,0,0],uv,W.lin(cream));
    box('white',x+s*1.696,beamY,-87.205,.478,.564,74.79,beamFace);
    soffit(W,x+s*1.696,beamY,-87.205,.478,74.79);
    box('white',x+s*1.926,top-.116,-87.205,.135,.214,74.86,'#faf4ea');
    box('plain',x+s*1.922,top-.178,-87.205,.081,.062,74.8,'#88867a');
  }
  // Short return to the entrance portico.
  box('white',277.74,beamY+.183,-122.854,3.28,.422,3.49,cream);
  for(const d of [firstBay-.1925,firstBay+bays*pitch+.1925])
    box('white',x,bottom,d,3.72,top-bottom,.385,cream);
  for(let i=0;i<=bays;i++){
    const z=firstBay+pitch*i;
    for(const s of [-1,1]){
      const X=x+side*s,g=ground(X,z);
      if(g<y-.02)cyl('plain',X,g-.08,z,.216,y-g+.076,'#b4a99c',12);
      cyl('pierTiles',X,y-.004,z,.218,beamY-y+.04,s<0?'#fffbef':'#c4c0bf',W.compact?16:20);
      solid(X,z,.436,.436);
    }
    crossbeam(W,z);
    dome(W,z+.145);
    if(i===bays)continue;
    const centre=z+pitch/2;
    // Two lamps separate successive openings in Photo 1 and at
    // 03:28.9 in the graduation film. Continue the rhythm to both ends.
    if(i%2===0)skylight(W,centre);
    else slab(W,x,centre,3.72,pitch);
    const lo=Math.max(-120,z),hi=Math.min(-53,z+pitch);
    if(hi>lo){
      const a=(lo-z)/pitch,b=(hi-z)/pitch;
      const p=(s,v)=>[x+s*1.95,y+.013,v];
      W.buf('walkTiles',x,centre).quad(p(-1,lo),p(-1,hi),p(1,hi),p(1,lo),up,
        [[0,a],[0,b],[1,b],[1,a]],[1,1,1]);
    }
  }
  // Leave breaks for both playing fields and the three classroom doors.
  for(const [a,b] of [[-118.7,-90.1],[-85.2,-55.3]])border(W,-1,a,b);
  for(const [a,b] of [[-118.7,-84.6],[-79.6,-53.3]])border(W,1,a,b);
  for(const z of [-110.2,-96.7,-71.27,-65.26])goal(W,z);
}
