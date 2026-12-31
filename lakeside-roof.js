// March 2025 sports day shows three storeys facing the lanes.
// The north side and truss dimensions are a fit to the parcel.
import {ShapeUtils,Vector2} from './lib/three.module.min.js';
import {campusFloor,teachingWing as plan} from './lakeside-site.js';
const roof=campusFloor+3*3.68,white='#eef2ed',grey='#96a2a4';
const lanes=5,pitch=1.14,edge=672.63,mid=edge+pitch*lanes/2;
const track=campusFloor-.16;
function sprint(W){
  const turf=W.buf('plain',720,675),paint=W.buf('white',720,675);
  // Keep all the small painted strokes in the same batch as the motif.
  function face(points,h,col){
    const base=paint.nv,rgb=W.lin(col);
    for(const [x,z] of points)paint.v(x,track+h,z,0,1,0,x*.86,z*.86,...rgb);
    for(let j=2;j<points.length;j++)paint.tri(base+j-1,base,base+j);
  }
  function rect(x,z,w,d,h,c=white){
    face([[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]],h,c);
  }
  // Keep the tuft shading continuous across the lanes. The slab ends
  // below the grass so it cannot flicker through at grazing angles.
  W.box('plain',720,track+.005,675.45,46,.048,8.31,'#345d35');
  const rgb=W.lin('#467e47');
  for(let i=0;i<=23;i++)for(let j=0;j<=8;j++){
    const x=697+2*i,z=671.295+j*8.31/8;
    const k=(.95+.044*Math.sin(i*2.52+j*2.1))*(j===0||j===8?.83:1);
    const a=turf.v(x,track+.064,z,0,1,0,x*.86,z*.86,rgb[0]*k,rgb[1]*k,rgb[2]*k);
    if(i&&j)turf.tri(a-10,a-9,a,a-10,a,a-1);
  }
  for(let i=0;i<=lanes;i++)rect(720,edge+i*pitch,43,.052,.075);
  for(const x of [701.12,732.33,733.58,736.7,738.11])rect(x,mid,.054,5.7,.076);
  // Lane numbers are printed on the turf, facing the start.
  for(let i=0;i<lanes;i++){
    const z=edge+pitch*(i+.5),mask=[6,91,79,102,109][i];
    for(const x of [702,733,737.38]){
      for(const [bit,u,v] of [[1,1,0],[2,.5,1],[4,-.5,1],[8,-1,0],
        [16,-.5,-1],[32,.5,-1],[64,0,0]]){
        if(mask&bit)rect(x+.331*u,z+.201*v,v?.347:.077,v?.073:.459,.079);
      }
    }
    for(let j=0;j<8;j++)rect(705+j*3.25,z-.51,.052,.117,.077);
  }
  // A rainbow wheel over the lines near mid-course, with a narrow hem.
  const seq=['#cf183f','#edb824','#1fa261','#1256be'];
  const p=(k,r)=>[717.63+r*Math.cos(k*Math.PI/10),mid+r*Math.sin(k*Math.PI/10)];
  for(let i=0;i<20;i++){
    face([p(i,0),p(i,2.68),p(i+1,2.68)],.085,seq[i%4]);
    face([p(i,2.68),p(i,2.72),p(i+1,2.72),p(i+1,2.68)],.084,'#3c6645');
  }
  // Wall-side exercise pad and cones at the outer edge of the track.
  W.box('plain',715,track+.065,672.11,4.81,.16,.86,'#339048');
  for(let j=0;j<6;j++)W.box('plain',713+j*.8,track+.22,672.11,.79,.048,.862,'#57bb49');
  for(const [x,z] of [[703,672.25],[709,678.82],[714,678.82],[725,672.21],[729,678.82],[741,672.18]]){
    W.box('metal',x,track+.063,z,.279,.036,.279,'#313234');
    W.cyl('white',x,track+.099,z,.104,.34,'#e06b39',8,.032);
    W.cyl('white',x,track+.26,z,.073,.063,white,8,.062);
  }
}

function canopy(W){
  const rise=roof-track-3.68;
  const steel=(x,h,z,w,H,d,rx=0,rz=0)=>W.box('metal',x,track+rise+h,z,w,H,d,white,0,rx,rz);
  for(let i=0;i<9;i++){
    const x=697.36+i*5.66;
    for(const z of [671.6,679.35]){
      // The market view resolves round posts on square green plinths.
      W.cyl('metal',x,track+.244,z,.113,3.402+rise,white,8);
      W.solid(x,z,.36,.36);
      W.box('plain',x,track+.064,z,.48,.184,.48,'#3b713d');
      steel(x,3.06,z,.236,.26,.236);
      if(!i)continue;
      for(let j=0;j<8;j++)steel(x-5.66+(j+.5)*5.66/8,3.406,z,
        .825,.039,.045,0,(j%2?1:-1)*.536);
    }
    for(const h of [3.17,3.61])steel(x,h,675.5,.094,.075,8.31);
    for(let j=0;j<10;j++)steel(x,3.397,671.625+(j+.5)*.775,.046,.055,.892,(j%2?1:-1)*.517);
    if(i===1||i===2)for(let j=0;j<7;j++){
      W.box('plain',x+(j+.5)*.805,track+.26,671.6,.022,2.911+rise,.022,'#a18c66');
    }
  }
  // Both longitudinal chords meet the webs in the plane of the posts.
  // The eleven intermediate purlins still rest on the transverse trusses.
  for(const z of [671.6,679.35]){
    steel(720,3.17,z,46,.088,.1);
    steel(720,3.61,z,46,.075,.1);
  }
  for(let i=1;i<12;i++)steel(720,3.68,671.6+i*7.75/12,46,.071,.073);
}

function deck(W){
  const sheet=W.buf('plain',728,714),start=sheet.nv;
  for(const [x,z] of plan)sheet.v(x,roof,z,0,1,0,x/4,z/4,...W.lin('#374e70'));
  for(const tri of ShapeUtils.triangulateShape(plan.map(p=>new Vector2(...p)),[]))sheet.tri(start+tri[0],start+tri[2],start+tri[1]);
  // Blue interlocking tiles and a thin white line along the open edge.
  // Group the seams with the slab so they persist on the distant roof.
  const mark=(x,z,w,d,c,h=.007)=>{
    const i=sheet.nv;
    for(const [u,v] of [[0,0],[w,0],[w,d],[0,d]])
      sheet.v(x+u,roof+h,z+v,0,1,0,u,v,...W.lin(c));
    sheet.tri(i,i+2,i+1,i,i+3,i+2);
  };
  for(let x=729;x<753;x++)mark(x,680,.012,62.7,'#2d405e');
  for(let z=681;z<743;z++)mark(728,z,24.76,.012,'#2d405e');
  mark(728.04,687,.049,53,'#c4ced2',.013);
  mark(751.11,700.51,.053,40.3,'#c4ced2',.013);
  // A low chain-link screen protects the blue play strip at the perimeter.
  const guard=W.buf('rail',752,715);
  for(const [x,z,X,Z,h] of [[752.85,700,752.85,742.85,.48],[752.85,742.85,728.25,742.85,.48],
    [749.68,686.92,749.68,700.06,1.56]]){
    const reps=Math.hypot(x-X,z-Z)/2.4*3.4;
    guard.quad([x,roof+h,z],[X,roof+h,Z],[X,roof+h+1.6,Z],[x,roof+h+1.6,z],
      [z===Z?0:-1,0,x===X?0:-1],[[0,0],[reps,0],[reps,1],[0,1]],W.lin('#b4c0c6'));
  }
  // Round fan grilles behind the vertical bars, beneath a raised mesh
  // screen. The facilities photo resolves the faces but not the backs.
  const bar=W.lin(grey);
  W.box('plain',750.91,roof,693.49,2.57,.24,13.14,'#9a9b99');
  W.box('plain',750.91,roof+1.42,693.49,2.57,.14,13.14,white);
  for(let i=0;i<6;i++){
    const z=688+i*2.19;
    W.box('metal',751.11,roof+.24,z,1.37,1.18,1.91,'#c5c9c8');
    const k=sheet.nv;
    for(let j=0;j<16;j++){
      const a=j*Math.PI/8;
      sheet.v(750.414,roof+.83+.447*Math.sin(a),z+.447*Math.cos(a),-1,0,0,0,0,.077,.088,.092);
      if(j>1)sheet.tri(k,k+j-1,k+j);
    }
    for(let j=-7;j<=7;j++){
      const l=sheet.nv;
      for(const t of [-.014,.014])for(const h of [.24,1.42])
        sheet.v(749.68,roof+h,z+j*.146+t,-1,0,0,0,0,...bar);
      sheet.tri(l,l+2,l+3,l,l+3,l+1);
    }
  }
  for(let i=0;i<=6;i++)W.box('metal',749.68,roof+1.56,686.92+i*2.19,.074,1.6,.074,white);
  for(const h of [1.56,3.11])W.box('metal',749.68,roof+h,693.49,.052,.052,13.18,white);
  W.box('plain',726.82,roof-.18,717,2.38,.25,14,white);
  for(const z of [710.6,723.4])W.box('plain',728,roof+.02,z,3.7,1.25,1.12,grey);
}
export function playground(W){
  deck(W);sprint(W);canopy(W);
}
