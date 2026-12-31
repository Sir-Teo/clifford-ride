// Two open grass stalls below the rear porch of section 41. Keep the
// navigation line and its full clearance through to the winding path.
import {frondBed} from './haiqing-fronds.js';

const entry=-786.107,lip=-780.288,edge=-780.137,north=274.19,south=280.046;
const jointX=-778+3.2/Math.hypot(1,.15),jointZ=277-(jointX+778)*.15;
const seam=z=>jointX+(z-jointZ)*.15;
const easing=x=>Math.max(0,Math.min(1,(x-edge)/.523));
const blend=(x,z)=>Math.max(0,Math.min(1,(seam(z)-x)/.614));
const grass=(x,z)=>.113-.089*easing(x)+.066*(1-blend(x,z));
const top=(x,z)=>grass(x,z)+.049*easing(x)*blend(x,z);
const tones=['#a49985','#abaa91','#949487','#b5ae96'];
const up=[0,1,0];

function slab(i){
  const x=edge+.289+i*.53,z=276.196+Math.sin(i*.263)*.466;
  return [x,z,.197+.015*Math.sin(i*4),.398+.052*Math.cos(i*5)];
}
export function gardenLift(x,z){
  if(x<entry||z<north||z>south||x>seam(z))return 0;
  if(x<lip){
    if(x>=-784.425&&x<=-783.14&&z>=278.373&&z<=279.119)return .137;
    if(Math.hypot(x+781.106,z-277.484)<.412)return .134;
    return .115;
  }
  if(x<edge)return .133;
  if(Math.abs(z-276.761)>1.594)return 0;
  if(Math.hypot(x+779.139,z-277.75)<.406)return .046;
  const j=Math.round((x-edge-.289)/.53);
  if(j>=0&&j<10){
    const [a,b,w,d]=slab(j);
    if(Math.abs(x-a)<=w&&Math.abs(z-b)<=d)return top(x,z);
  }
  return grass(x,z);
}

// Use the same grass-block texture as the occupied spaces.
// Sample the slope at each course instead of bridging the crossfall
// with the plane used under parked wheels.
export function gardenOpening({ground,buf,mats,lin},r){
  const stone=buf('pave',-784,277),grid=mats.haiqingLawn&&buf('haiqingLawn',-784,277);
  const p=(x,z,h)=>[x,ground(x,z)+h,z];
  const quad=(q,c,m=stone)=>m.quad(...q,up,q.map(([x,,z])=>[x*.64,z*.64]),lin(c));
  const patch=(x,X,z,Z,H,c)=>{
    const at=(a,b)=>p(a,b,H(a,b));
    const q=[at(x,z),at(x,Z),at(X,Z),at(X,z)];
    quad(q,c);
    return q;
  };
  // The top runs counterclockwise. Reverse its edge for the outside face.
  function side(a,b,y,v,c){
    stone.quad(b,a,p(a[0],a[2],y),p(b[0],b[2],y),
      [Math.sign(a[2]-b[2]),0,Math.sign(b[0]-a[0])],
      [[0,0],[1,0],[1,v],[0,v]],lin(c));
  }
  const half=(south-north)/2;
  for(let bay=0;bay<2;bay++){
    const point=(i,j)=>{
      const t=i/6,u=j/3;
      return p(entry+(lip-entry)*t,north+half*(u+bay),.115);
    };
    for(let i=0;i<6;i++)for(let j=0;j<3;j++){
      const q=[point(i,j),point(i,j+1),point(i+1,j+1),point(i+1,j)];
      quad(q,'#857e70');
      if(grid)grid.quad(...q,up,q.map(([x,,z])=>[((z-north)/half-bay-j/3)+.1875,(x-entry)/(lip-entry)]),[.82,.91,.72]);
    }
  }
  // Only one faded divider between the empty spaces.
  for(let i=0;i<19;i++){
    const x=entry+.129+i*.296;
    patch(x,x+.237,277.061,277.157,()=>.132,i%4?'#bfb4a2':'#a79883');
  }
  // The edging is level with the stones at the pedestrian opening.
  for(let j=0;j<8;j++){
    const z=north+j*half/4,Z=z+half/4;
    const q=patch(lip,edge,z,Z,()=>.133,j%2?'#a29c8b':'#989487');
    side(q[2],q[3],-.056,.24,'#766e59');
  }
  // A short turf bed meets the flush nose of the paved path. The full
  // 2.4 m walking width also remains available either side of the slabs.
  const turf=mats.hedge?buf('hedge',-778,277):stone;
  const turfFace=q=>turf.quad(...q,up,q.map(([x,,z])=>[x*1.307,z*1.307]),[.281,.314,.19]);
  function at(t,z,h){
    const x=edge+(seam(z)-edge)*t;
    return p(x,z,h??grass(x,z));
  }
  for(let j=0;j<3;j++)for(let i=0;i<9;i++){
    const z=275.167+j*1.062,Z=z+1.062;
    const q=[at(i/9,z),at(i/9,Z),at((i+1)/9,Z),at((i+1)/9,z)];
    turfFace(q);
    if(j!==1){
      const outer=i=>at(i/9,(j?Z:z)+(j?1:-1)*(1.16+.39*Math.sin(i*1.718+j)),-.02);
      turfFace(j?[q[1],outer(i),outer(i+1),q[2]]:[outer(i),q[0],q[3],outer(i+1)]);
    }
  }
  for(let i=0;i<10;i++){
    const [x,z,w,d]=slab(i);
    const q=patch(x-w,x+w,z-d,z+d,top,tones[i%4]);
    for(let j=0;j<4;j++)side(q[j],q[(j+1)%4],-.024,.12,'#807865');
  }

  // Two circular covers, one in each surface. A rectangular inspection
  // plate and a pair of narrow drain grilles sit nearer the road.
  const metal=mats.metal?buf('metal',-783,278):stone;
  function cover(x,z,r,y){
    const at=(i,d,H)=>p(x+d*Math.cos(i*Math.PI/10),z+d*Math.sin(i*Math.PI/10),y+H);
    for(let j=0;j<20;j++){
      quad([at(j,r-.046,0),at(j+1,r-.046,0),at(j+1,r,0),at(j,r,0)],'#817862',metal);
      if(j%2===0)quad([p(x,z,y+.002),at(j+2,r-.046,.002),at(j+1,r-.046,.002),at(j,r-.046,.002)],
        j<10?'#514f46':'#565449',metal);
    }
    for(let j=-3;j<=3;j++){
      const u=j*r*.196,d=Math.sqrt((r-.084)**2-u*u);
      patch(x-d,x+d,z+u-.011,z+u+.011,()=>y+.008,'#716a5c');
    }
  }
  cover(-781.106,277.484,.412,.131);
  cover(-779.139,277.75,.406,.042);
  patch(-784.425,-783.14,278.373,279.119,()=>.134,'#85745c');
  patch(-784.386,-783.181,278.417,279.073,()=>.14,'#655944');
  for(const z of [278.001,278.606]){
    patch(-786.531,-786.142,z-.288,z+.288,()=>.158,'#625e53');
    for(let j=-3;j<=3;j++)
      patch(-786.488,-786.18,z+.072*j-.023,z+.072*j+.023,()=>.165,'#353637');
  }
  // The old west end is drawn above. Return the rest of the centreline
  // from the 15 m station, keeping the original three-metre sampling.
  return {...r,p:[[jointX,jointZ],...r.p.slice(2)],L:[0,...r.L.slice(2).map(x=>x-15)],len:r.len-15};
}

export function gardenLamps({box,cyl,walls,ground,buf,rng}){
  for(const [x,z] of [[-776.119,279.891],[-768.74,277.907]]){
    const y=ground(x,z);
    cyl('metal',x,y-.079,z,.084,.705,'#353a32',9);
    cyl('white',x,y+.626,z,.072,.129,'#d1c6a2',9);
    for(const h of [.639,.675,.711,.747])cyl('metal',x,y+h,z,.081,.017,'#40443f',9);
    cyl('metal',x,y+.764,z,.096,.047,'#2f352e',9);
    walls.push([x,z-.084,x,z+.084]);
  }
  const plant=frondBed(buf('dquFoliage',-779,274),ground,rng(467013));
  for(const [x,z] of [[-779.18,273.29],[-778.73,273.57],[-777.44,273.26],[-778.435,280.334],[-775.6,280.76]]){
    const y=ground(x,z);
    box('hedge',x,y-.091,z,.931,.524,.91,[.43,.71,.38],Math.sin(x)*.29);
    plant(x,z,.971,.649);
  }
}
