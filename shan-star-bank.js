// The triangular buff area on the far side of the chain. Its outline
// follows the two aerials. The three stone risers are a visual estimate.
// No through connection is visible past the short landing.
import {LatheGeometry,Vector2,IcosahedronGeometry} from './lib/three.module.min.js';
import {circle,outer,starLevel} from './shan-star-plan.js';
import {links} from './shan-chain.js';

const [cx,cz]=circle,north=119.25,south=129.55;
const inner=z=>Math.max(-1305.88,cx+Math.sqrt((outer-.006)**2-(z-cz)**2));
const far=z=>-1301.65+(z-north)*.411;
const left=-1305.61,right=-1302.83,tread=.48,rise=.129,last=south+2.26;
const bed=(x,z)=>starLevel(x-cx,z-cz)+.149-.038*(Math.hypot(x-cx,z-cz)-outer);
export const chainPosts=Array.from({length:6},(_,i)=>{
  const a=-.063+i*.174;
  return [cx+11.018*Math.cos(a),cz+11.018*Math.sin(a)];
});

export function starBankLift(x,z,ground){
  if(!ground||x< -1306||x> -1297||z<north||z>last)return 0;
  if(z<=south){
    if(x<inner(z)||x>far(z))return 0;
    return bed(x,z)-ground(x,z);
  }
  if(x<left||x>right)return 0;
  return bed(x,south)+rise*Math.min(3,(z-south)/tread)-ground(x,z);
}

function coping({quad,walls,mesh}){
  const profile=[[.14,-.15],[.14,.381],[.123,.393],[.147,.418],
    [.147,.462],[.126,.49],[.12,.507],[.067,.546],[0,.55]];
  const post=new LatheGeometry(profile.map(p=>new Vector2(...p)),12);
  for(const [i,[x,z]] of chainPosts.entries()){
    const y=bed(x,z);
    mesh(post,x,y,z,'#b7b1a6');
    if(!i)continue;
    const [a,b]=chainPosts[i-1],base=bed(a,b);
    walls.push([a,b,x,z]);
    links(quad,[a,b],[x,z],t=>base+t*(y-base)+.412-.83*t*(1-t),15);
  }
  post.dispose();
}

function landing({quad,bar,walls}){
  const low=(x,i)=>[x,bed(x,south)+rise*i,south+tread*i];
  for(let j=0;j<3;j++){
    const edge=(x,i)=>[x,bed(x,south)+rise*(j+1),i===3?last:south+tread*i];
    const a=edge(left,j),b=edge(right,j),c=edge(left,j+1),d=edge(right,j+1);
    quad('pave',[a,c,d,b],j===2?'#cdb392':'#aaa08d');
    quad('plain',[low(left,j),a,b,low(right,j)],'#756857',[0,0,-1]);
    bar(a,b,.067,.033,'#897a68');
    const drop=([x,y,z])=>[x,y-.93,z];
    for(const [u,v,sign] of [[a,c,-1],[b,d,1]])
      quad('plain',[u,drop(u),drop(v),v],'#86796b',[sign,0,0]);
    if(j===2)quad('plain',[c,drop(c),drop(d),d],'#8c7d6c',[0,0,1]);
  }
  walls.push([left,south,left,last],[right,south,right,last],[left,last,right,last]);
}

// The hedge and rocks close off the far edge behind the short
// flight of steps and the exposed eastern point.
export function bankPlants(){
  const plants=[];
  function shrub(x,z,s,i){
    plants.push({x,z,s,k:2,c:[.87+.13*Math.cos(i),1.27,.73],stretch:1.06,azimuth:i*2.8});
  }
  for(let i=0;i<7;i++)shrub(left+.95+.349*i,last+.88+.17*Math.sin(i),1.12,i);
  for(let i=0;i<5;i++)shrub(right+.75+.58*i,south+.84+.21*Math.cos(i),.84,i);
  for(let i=0;i<9;i++){
    const z=north+.66+i*1.04;
    shrub(far(z)+.69,z,.79+.06*Math.sin(i),i);
  }
  return plants;
}

function stoneEdge({mesh,bar}){
  // Return the low rubble wall at the exposed point of the wedge.
  const stone=(x,z,y,r,i)=>{
    const g=new IcosahedronGeometry(r,0).rotateZ(i*2.31).rotateY(i*1.65).scale(1.12,1.41,.93);
    mesh(g,x,y-r*.75,z,['#a48c74','#8e7d6c','#736655','#95836f'][i%4]);
    g.dispose();
  };
  for(let i=0;i<19;i++){
    const z=north+.33+i*.523,x=far(z);
    stone(x,z,bed(x,z),.289+.05*Math.cos(i),i);
  }
  for(let i=0;i<10;i++){
    const x=right+.32+i*.498;
    stone(x,south+.038,bed(x,south),.36+.064*Math.sin(i),i);
  }
  for(let i=0;i<6;i++){
    const x=left+.22+i*.46;
    stone(x,last+.023,bed(x,south)+rise*3,.314+.028*Math.cos(i),i);
  }
  // Thin seams and a warmer cap on the upper landing.
  for(let i=0;i<3;i++){
    const z=south+1.48+i*.363;
    const at=x=>[x,bed(x,south)+rise*3+.003,z];
    bar(at(left),at(right),.019,.026,'#806955');
  }
}

export function starBank(env){
  const {quad,walls,mesh}=env;
  const point=(i,j)=>{
    const z=north+(south-north)*i/28,x=inner(z)+(far(z)-inner(z))*j/12;
    return [x,bed(x,z),z];
  };
  const edge=(a,b,n)=>{
    const bottom=([x,y,z])=>[x,y-1,z];
    quad('plain',[a,b,bottom(b),bottom(a)],'#927f66',n);
  };
  for(let i=0;i<28;i++){
    for(let j=0;j<12;j++)
      quad('pave',[point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1)],
        (i*113+j*13)%7?'#f6d5ac':'#edcba2');
    edge(point(i,12),point(i+1,12),[.925,0,-.38]);
    edge(point(i,0),point(i+1,0),[-1,0,0]);
  }
  edge(point(0,0),point(0,12),[0,0,-1]);
  edge(point(28,0),point(28,12),[0,0,1]);
  walls.push([far(north),north,far(south),south],[right,south,far(south),south]);
  landing(env);
  coping(env);
  stoneEdge(env);
  // Rough edging stones finish the two sides of the stair.
  for(const side of [-1,1])for(let j=0;j<5;j++){
    const x=(side<0?left:right)+side*(.196+.04*Math.cos(j*4)),z=south+.18+.435*j;
    const y=bed(x,south)+Math.min(3,(z-south)/tread)*rise;
    const g=new IcosahedronGeometry(.313,0).rotateY(side*j*2.74).scale(.83,1.45,1.23);
    mesh(g,x,y-.176,z,j%2?'#756e5d':'#938675');
    g.dispose();
  }
}
