// The three short lengths where the sign photographs show a low
// boundary instead of the standard glass-block panels. Coordinates use
// the ends of the garden walls and the fixed pavement on each street.
import {DoubleSide,MeshStandardMaterial} from './lib/three.module.min.js';

const walls=[
  [865.54,868.50,-324.57,.91], // 399
  [1109.94,1113.04,-255.97,.96], // 585
  [1117.02,1120.12,-255.99,.96] // 586
];
const crocks=[
  [1110.46,.27,'#727862'],[1111.31,.22,'#65584a'],[1112.46,.34,'#864735'],
  [1117.55,.23,'#89563c'],[1118.24,.30,'#6e3931']
];
const rim=(ground,[a,b,z,h])=>Math.max(ground(a,z),ground(b,z))+h;
const wallAt=x=>x<1115?walls[1]:walls[2];
const potHeight=r=>1.18*r;
export const palmX=1119.59;
export function palmSeat(ground){
  const w=walls[2];
  return [palmX,rim(ground,w),w[2]];
}

// Use the game's instanced plants in both render modes. Caps and pots
// are horizontal even on 10th Street's climbing approach. Fixed rotations
// and tints keep the foliage and parked-car colour streams independent.
export function vergePlants(ground){
  const plants=[];
  const shrub=(x,y,z,s,azimuth,c,stretch=1)=>plants.push({
    x,y,z,k:2,s,azimuth,c,stretch,fuxiang:true
  });
  for(const [x,z,s,crown,azimuth] of [[867.66,-326.03,.86,0,1.5],
    [1111.46,-253.96,.96,1,2.1],[1106.57,-254.15,.83,0,.85]]){
    plants.push({x,z,k:0,s,azimuth,lift:.08,crown,stretch:1.08,c:[.91,.96,.77],fuxiang:true});
  }
  for(let j=0;j<16;j++){
    const x=865.04+j*.224,z=-326.22+.043*Math.sin(j*4);
    shrub(x,ground(x,z)+.13,z,.639+.026*Math.sin(j),j*2.4,[.76,.91,.71],1.09);
  }
  for(const w of walls.slice(1)){
    const [a,b,z]=w;
    for(let j=0;j<10;j++){
      const x=a+.21+j*(b-a-.42)/9;
      shrub(x,ground(x,z+.49)+.065,z+.49,.56+.053*Math.cos(7*j),.51*j,[.94,1.04,.67]);
    }
  }
  for(const [x,r] of crocks){
    const wall=wallAt(x),y=rim(ground,wall)+potHeight(r)-.028,z=wall[2];
    shrub(x,y,z,r*1.71,x,[1.14,1.23,.79],1.24);
    if(r>.26)shrub(x-.114,y+.11,z-.082,r*1.41,x*2,[.87,1.17,.81],1.47);
  }
  return plants;
}

function gardenWall({ground,box,walls:edges},w){
  const [a,b,z]=w,x=(a+b)/2,y=rim(ground,w),d=b-a;
  const eighth=x<1000,sign=eighth?-1:1,depth=eighth?.31:.56;
  // Behind the sign the cap carries a row of large pots. The dark lower
  // course and two projecting lips leave a thin continuous shadow.
  box('kerb',x,y-1.23,z,d,1.13,depth,'#d6d1c2');
  box('kerb',x,y-.155,z,d,.062,depth+.04,'#8d8878');
  box('kerb',x,y-.095,z,d,.095,depth+.08,'#e1ded1');
  for(const side of [-1,1]){
    const u=x+side*(d/2-.135);
    box('kerb',u,y-1.13,z,.272,1.18,depth+.087,'#dad4c4');
    box('kerb',u,y+.05,z,.312,.054,depth+.12,'#b3ae9f');
    box('kerb',u,y+.104,z,.343,.07,depth+.151,'#eee7d9');
  }
  const u=w===walls[2]?b-.116:a+.116;
  // Low return where the exposed end of the wall meets the side of
  // the villa. The barrier segments leave the paired doorways clear.
  const back=z-sign*1.55;
  box('kerb',u,y-1.23,z-sign*.77,.193,1.08,1.56,'#d6d1c2');
  box('kerb',u,y-.15,z-sign*.77,.242,.122,1.56,'#d7d5c5');
  edges.push([u,z,u,back],[a,z+sign*depth/2,b,z+sign*depth/2]);
  for(let j=0;j<16;j++){
    const u=a+.23+j*(d-.46)/16,h=.032+.24*(.5+.5*Math.sin(u*7))**5;
    box('plain',u,y-.155-h,z+sign*(depth/2+.002),.013+.03*Math.sin(j*13)**2,h,.006,'#b6af9c');
  }
}

// Continue the short rain shield on house 585 to the coping, with
// one section for each of the wall brackets, visible from underneath.
function rainShield({ground,mats,buf,lin,box,D}){
  // In compact mode there is no original rain shield at the window.
  const x=1111.59,front=-255.44,rear=D?-257.38:-256.975;
  const w=3.12,z=(front+rear)/2,depth=front-rear;
  const y=ground(1113,-255.96)+2.811;
  mats.aquCanopy??=new MeshStandardMaterial({vertexColors:true,metalness:.17,
    roughness:.22,side:DoubleSide,transparent:true,opacity:.56,depthWrite:false});
  const rise=.118,t=Math.atan2(rise,depth),b=buf('aquCanopy',x,z);
  const at=(u,v)=>[x+u,y-v*rise/depth,z+v];
  b.quad(at(-w/2,-depth/2),at(-w/2,depth/2),at(w/2,depth/2),at(w/2,-depth/2),
    [0,Math.cos(t),Math.sin(t)],[[0,0],[0,1],[1,1],[1,0]],lin('#b6c9c1'));
  for(let i=0;i<=5;i++)box('metal',x+w*(i/5-.5),y-.065,z,.046,.071,Math.hypot(depth,rise),'#93a19b',0,t);
  for(const u of [-.5,.5])box('metal',x,y-.083-u*rise,z+depth*u,w+.062,.087,.053,'#99a7a2');
  const reach=front-.36+257.4;
  for(const u of [-1,1])box('metal',x+u*1.55,y-.425,-257.4+reach/2,.042,.052,
    Math.hypot(reach,.65),'#71756e',0,-Math.atan2(.65,reach));
}

export function aquVerge(env,n){
  const {ground,box,cyl,walls:edges}=env;
  if(n===8){
    gardenWall(env,walls[0]);
    // Short planted island behind the two generations of street names.
    // The end of the hedge stops before the first two pedestrian gates.
    const x=866.72,z=-326.18,y=ground(x,z);
    box('kerb',x,y-.04,z,3.93,.244,.766,'#898372');
    box('plain',x,y+.199,z,3.74,.014,.602,'#493b29');
    for(let i=0;i<6;i++)box('kerb',x+(i-2.5)*.655,y+.11,z-.367,.648,.121,.104,i%2?'#bcb7a8':'#aaa395');
    edges.push([x-1.965,z-.375,x+1.965,z-.375],[x-1.965,z+.375,x+1.965,z+.375]);
    for(const a of [-1,1])edges.push([x+a*1.965,z-.375,x+a*1.965,z+.375]);
    return;
  }
  for(const wall of walls.slice(1))gardenWall(env,wall);
  for(const [x,r,c] of crocks){
    const wall=wallAt(x),z=wall[2],y=rim(ground,wall),h=potHeight(r);
    cyl('plain',x,y,z,r*.66,h-.023,c,16,r*.94);
    cyl('kerb',x,y+h-.048,z,r,.048,c,16);
    cyl('plain',x,y+h,z,r*.86,.007,'#3f3527',14);
  }
  rainShield(env);
}
