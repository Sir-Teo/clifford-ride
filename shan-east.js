// Garden approaches opposite the western walks. See docs/shan-east.md.
import {MeshStandardMaterial,RepeatWrapping} from './lib/three.module.min.js';
import {shanWalks} from './shan-site.js';
import {eastWalks,eastWidth} from './shan-east-plan.js';
import {endHome} from './shan-west-homes.js';
import {lantern,mouth,ovals,paving} from './shan-walk-kit.js';

function squares({cv,tx,mats}){
  if(!cv||!tx||mats.shanSquares)return;
  const [canvas,g]=cv(128,128);
  g.fillStyle='#8e897f';g.fillRect(0,0,128,128);
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    g.fillStyle=['#d0cebd','#b8b2a5','#bab6ab','#aaa79c'][i%2+2*(j%2)];
    g.fillRect(i*32+1,j*32+1,31,31);
  }
  const map=tx(canvas);
  map.wrapS=map.wrapT=RepeatWrapping;
  mats.shanSquares=new MeshStandardMaterial({map,vertexColors:true,roughness:.89});
}

function avenue(){
  const trees=[[-1179,-15.9],[-1178,-8.9],[-1171,-16],[-1158,-9.1],[-1149,-15.6],
    [-1179,29.96],[-1179.35,36.39],[-1172,36.68],[-1163,30],[-1155,36.47],[-1148,29.99],
    [-1176.5,79.28],[-1163,72.78],[-1157,79.9],[-1148,72.78],
    [-1179.7,242.06],[-1179,248.34],[-1170.84,242.04],[-1162,248.22],[-1153,242.18],
    [-1180.7,326.04],[-1173,326.25],[-1161,332.72],[-1153,326.24]];
  const plants=trees.map(([x,z],i)=>({x,z,k:0,s:.88+.043*(i%4),
    stretch:1.21+.05*(i%3),azimuth:i*2.48,c:[.89+.04*(i%3),1.08,.86]}));
  const red=[2.26,.54,.92],green=[.96,1.23,.67];
  function bed(x,z,n,dz,c){
    for(let i=0;i<n;i++){
      const X=x+i*.78,Z=z+i*dz+.06*Math.sin(i*2.1);
      if(trees.some(([a,b])=>Math.hypot(a-X,b-Z)<.62))continue;
      plants.push({x:X,z:Z,k:2,s:.72+.045*(i%3),azimuth:i*2.56,c});
    }
  }
  bed(-1182.4,-16.83,10,.113,green);
  bed(-1182,-7.76,6,-.18,green);
  bed(-1182.87,28.89,11,.12,red);
  bed(-1182.63,37.87,8,-.115,green);
  bed(-1182.69,71.55,6,.12,green);
  bed(-1181.95,80.45,7,-.156,red);
  bed(-1183.15,249.63,11,-.068,red);
  bed(-1183,250.82,7,.16,red);
  bed(-1186.46,325.92,10,.063,[.58,.91,.57]);
  bed(-1183,334.1,14,-.08,red);
  bed(-1183.21,333.25,9,-.108,green);
  return plants;
}

export function makeShanEast(env,sites,compact=false){
  if(!sites?.length)return [];
  squares(env);
  ovals(env,eastWalks,'shanEast');
  for(const w of shanWalks){
    const section=eastWalks[w.up];
    if(!section)continue;
    paving(env,w,eastWidth,section);
    for(const i of section.walls)endHome(env,sites[i],compact,true);
    mouth(env,w,eastWalks,'shanEast');
  }
  for(const [x,z] of [[-1180.3,-18.8],[-1180.87,-4.3],[-1181.52,11.39],
    [-1178.1,26.26],[-1177.7,81.11],[-1177.34,239.63],[-1180.46,336.06]])
    lantern(env,x,z);
  return avenue();
}
