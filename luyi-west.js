// West ends seen from 祈福大道. The windows face the avenue and sit
// towards the street corner, with a broad wall at the back of each home.
// See docs/luyi-west.md for the individual panels and scope of the fit.
import {wallSeed} from './architecture.js';
import {apartmentGlass} from './kangyi-walk.js';

const uv=[[0,0],[1,0],[1,1],[0,1]],tile=[.811,.823,.805],ink=[.034,.038,.032];
const glassUV=[[.002,.002],[.248,.002],[.248,.248],[.002,.248]];
const coping='#cdc5b5',white='#e7e6dd';
const curtains=[[.105,.166,.148],[.073,.12,.101],[.122,.174,.16],[.076,.111,.109]];
const seats=new Map([
  [785,[-112.18,-237.5]],[788,[-112.16,-225.87]],
  [739,[-111.97,-191.9]],[720,[-112.31,-172.42]],
  [582,[-105.65,-72.66]],[590,[-105.24,-60.74]]
]);

function endFace(W,{base,westEnd:e,edges}){
  const {id,x,z,i,sign,step}=e,{length:L,dx,dz}=edges[i];
  const {box,buf}=W,metal=buf('metal',x,z),wall=buf('plain',x,z);
  const point=(u,h,d)=>[x+u*dx-d*dz,base+h,z+u*dz+d*dx];
  const n=[-dz,0,dx],yaw=Math.atan2(-dz,dx);
  function strip(a,b,y,Y,d,col,B=metal,seed){
    B.quad(point(a,y,d),point(b,y,d),point(b,Y,d),point(a,Y,d),
      n,seed===undefined?uv:glassUV,col,seed,seed===undefined?undefined:[.74,.81,1,.93]);
  }
  // A horizontal ledge casts a thin shadow at each sill. Extend the
  // lower tile over the plinth as the ground falls towards the benches.
  strip(.003,L-.003,-.34,12.917,.032,tile,wall);
  strip(.003,L-.003,-.932,-.147,.044,[.576,.546,.451],wall);
  strip(.003,L-.003,-.147,-.064,.044,[.694,.665,.59],wall);
  const course=(y,h,d,c)=>{
    box('plain',...point(L/2,y,d/2),L+.019,h,d,c,yaw);
    strip(.011,L-.011,y-.034,y,.048,[.415,.403,.356]);
  };
  const wide=id===788||id===739||id===582||id===590;
  const half=wide?.729:.574,inset=step>=0?1.218:1.512;
  const mid=sign>0?L-inset:inset,a=mid-half,b=mid+half;
  for(let f=0;f<4;f++){
    const h=f*3.1,y=h+.759,Y=h+2.64,H=Y-.534;
    course(h+2.763,.114,.163,'#dad8cc');
    if(f)course(h+.471,.073,.127,coping);
    box('plain',...point(mid,y-.113,.103),2*half+.144,.085,.224,'#c6bdb0',yaw);
    const seed=wallSeed(id,8,f),B=buf(apartmentGlass(W,seed),x,z);
    strip(a-.049,b+.049,y-.043,Y+.047,.051,ink);
    strip(a,b,y,Y,.078,curtains[seed%4],B,seed);
    strip(a,b,H,H+.041,.109,ink);
    strip(mid-.026,mid+.026,y,H,.112,ink);
    if(!f&&(id===699||id===720||id===739||id===663||id===671)){
      for(let j=1;j<8;j++){
        const u=a+j*(b-a)/8;
        strip(u-.013,u+.013,y,Y,.136,ink);
      }
      for(const v of [y+.231,y+.915,H+.186])strip(a,b,v,v+.023,.139,ink);
    }
  }
  course(12.874,.126,.229,'#dedbcf');
  course(13.071,.107,.292,'#d3cebe');
  // At the step between Seventh and Eighth a short return sits behind
  // the outer corner. Keep the condenser brackets on that setback.
  if(step>=0){
    const length=edges[step].length;
    const Z=sign>0?e.Z+length/2:e.z-length/2;
    for(let f=0;f<4;f++){
      const h=base+f*3.1;
      box('plain',-109.268,h+2.76,Z,.152,.108,length,white);
      box('plain',-109.391,h+1.916,Z,.423,.087,.996,coping);
      // The feet sit on the sill and the vertical tracks touch the wall.
      W.fits.push([3,-109.207,h+2.315,Z,-Math.PI/2,.91,.91,[.799,.795,.758]]);
    }
  }
}

function partition(W,north,south){
  const {box,ground,solid}=W;
  const {X,Z}=north.westEnd,{x,z}=south.westEnd;
  const u=(X+x)/2+.034,v=(Z+z)/2,d=z-Z;
  const top=(north.base+south.base)/2+2.791,lo=Math.min(ground(u,Z),ground(u,z),ground(u,v))-.294;
  box('plain',u,lo,v,.328,top-lo,d+.054,white);
  box('plain',u,top-.041,v,.38,.064,d+.083,'#9b9383');
  box('plain',u,top+.023,v,.451,.116,d+.124,coping);
  solid(u,v,.328,d);
  // Low ground cover follows the changing grade below the wall.
  for(let i=-2;i<=2;i++){
    const a=v+i*d/5;
    box('hedge',u-.392,ground(u-.392,a)-.083,a,.421,.346+.038*(i*i%3),d/5+.027,[.381,.543,.221]);
  }
}

function garden({box,ground,solid,buf},e,c){
  const {id,sign}=e;
  const x=c.left+.08,z=sign>0?e.Z:e.z,d=Math.abs(z-c.z);
  const mid=(c.z+z)/2,h=ground(x,c.z);
  box('plain',x,h-.291,mid,.176,.931,d+.008,white);
  box('plain',x,h+.64,mid,.247,.081,d+.036,coping);
  solid(x,mid,.176,d);
  // At 582 the entrance is just over 1.8 m from the outer corner.
  // Keep the post on the garden side of that gate and its path.
  box('plain',x,h+.047,z+sign*.147,.311,1.563,.3,white);
  box('plain',x,h+1.61,z+sign*.147,.382,.1,.363,coping);
  const pane=buf('courtScreen',x,mid);
  pane.quad([x,h+.72,mid-d/2],[x,h+.72,mid+d/2],[x,h+1.49,mid+d/2],[x,h+1.49,mid-d/2],
    [-1,0,0],uv,id===663?[.017,.274,.206]:[.105,.159,.146]);
  box('metal',x,h+1.481,mid,.044,.03,d,'#474339');
  if(id===663)box('plain',x+.03,h+.72,mid,.021,.768,d,'#206451');
  // The open canopy at Ninth has a pale frame and narrow ribs.
  if(id===739||id===720){
    const B=buf('courtScreen',x,mid);
    const p=(u,l)=>[x+u,h+2.722-.089*l,z+sign*l];
    const y=h+2.722-.089*d;
    const q=[p(0,0),p(0,d),p(3.822,d),p(3.822,0)];
    B.quad(...(sign>0?q:q.reverse()),[0,.996,sign*.089],uv,[.671,.689,.666]);
    for(let j=0;j<7;j++)
      box('metal',x+j*.637,h+2.647-.089*d/2,mid,.05,.071,d*1.004,white,0,sign*.089);
    box('plain',x+1.911,y-.131,c.z,3.918,.137,.106,white);
    for(const u of [.101,3.729])box('metal',x+u,h+.631,c.z,.073,y-h-.688,.073,white);
  }
}

function bench({ground,box,solid},x,z){
  const y=ground(x,z);
  for(const d of [-.642,.642]){
    const lo=ground(x,z+d)-.094;
    box('plain',x,lo,z+d,.388,y+.346-lo,.205,'#aaa28e');
  }
  box('plain',x,y+.327,z,.448,.071,1.885,'#998975');
  box('plain',x,y+.398,z,.492,.089,1.929,'#c1ad92');
  solid(x,z,.49,1.925);
}

// The slim crowns sit in the planting strip behind the existing trees
// of the avenue. These points keep the inner garden gates and seats clear.
const palms=[
  [785,-112.264,-234.73],[788,-112.342,-230.191],[788,-112.384,-223.47],
  [760,-112.168,-202.38],[739,-112.223,-197.58],
  [720,-112.478,-168.9],[699,-112.342,-161.482],[671,-112.086,-137.51],
  [663,-112.08,-127.49],[590,-103.592,-61.182],[582,-103.754,-74.428]
];

export function westEnds(W,rows,court){
  const plants=[],homes=new Map();
  for(const t of rows)if(t?.westEnd)homes.set(t.westEnd.id,t);
  for(const t of homes.values()){
    const e=t.westEnd;
    endFace(W,t);
    garden(W,e,court(t));
    if(seats.has(e.id)){
      const [x,z]=seats.get(e.id);
      bench(W,x,z);
      for(const d of [-1,1])for(let j=0;j<3;j++){
        plants.push({x:x-.41+.392*j,z:z+d*(1.407+.262*(j%2)),k:2,s:.513+.068*j,
          azimuth:z+d*j,stretch:1.034,c:[.364,.611,.292]});
      }
    }
    if(e.sign<0&&homes.has(e.other))partition(W,t,homes.get(e.other));
    const len=Math.hypot(e.X-e.x,e.Z-e.z),n=Math.ceil(len/.747);
    for(let i=0;i<n;i++){
      const z=e.z+(e.Z-e.z)*(i+.5)/n;
      plants.push({x:e.x-.443,z,k:2,s:.537+.067*(i%3),azimuth:z,stretch:1.081+.193*Math.sin(z),c:[.412,.611,.291]});
    }
  }
  for(const [id,x,z] of palms)if(homes.has(id)){
    const s=id===582||id===590?.553:id===699||id===720?.304:.414;
    const height=.935+.168*Math.cos(2.37*z);
    plants.push({x,z,k:1,s,azimuth:z,stretch:height/s,c:[.599,.772,.522]});
  }
  return plants;
}
