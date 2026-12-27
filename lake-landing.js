// The aerial shows a square aligned with the jetty. Photo 1 resolves
// the taller middle opening, cream bases and lantern above the tiled hip.
import {pierPoint,pierTop} from './lake-pier.js';

const yaw=Math.PI/4,posts=[-4.93,-1.96,1.96,4.93],rim=posts[3];
const ivory='#efe4ce',sand='#decaab',uv=[[0,0],[1,0],[1,1],[0,1]];
// u runs along the face, v towards the outside. Side 0 faces the jetty.
function point(side,u,v){
  if(side&1)[u,v]=[v,-u];
  if(side&2){u=-u;v=-v}
  return pierPoint(-7.825+v,-.80+u);
}
const centre=point(0,0,0);
const bays=posts.slice(1).map((b,i)=>({u:(posts[i]+b)/2,r:(b-posts[i])/2}));
export function landingLights(level){
  const lights=[];
  for(let side=0;side<4;side++)for(const {u} of bays){
    const [x,z]=point(side,u,rim-.78);
    lights.push([x,level+pierTop+5.04,z]);
  }
  return lights;
}

export function landing({box,cyl,solid,beam,V,buf,mats},level){
  const y=level+pierTop,[x,z]=centre;
  const slab=(h,r,H,c,m='plain')=>box(m,x,y+h,z,2*r,H,2*r,c,yaw);
  const tiles=buf('tile',x,z),stone=buf(mats.lakeStone?'lakeStone':'plain',x,z);
  // The full length of the aisle meets the jetty at s=-1.65 and
  // plaza at s=-14. Only the side edges step down to the water.
  box('plain',x,level-2,z,12.35,2.37,12.35,'#807867',yaw);
  // Level returns at the plaza end meet the paving on both flanks.
  const [backX,backZ]=point(0,0,-4.45),[stepX,stepZ]=point(0,0,1.725);
  box('plain',backX,y-.42,backZ,12.35,.42,3.45,'#b6a589',yaw);
  for(let i=0;i<3;i++){
    const h=-.42+i*.14,w=12.35-i*.58;
    box('plain',stepX,y+h,stepZ,w,.14,8.90,i===2?'#b6a589':sand,yaw);
  }
  // Split the paving for the night bake. Subtle warm flagstone joints
  // continue out to the two thresholds, including under the columns.
  const floor=(u,v)=>{const [a,b]=point(0,u,v);return [a,y+.003,b]};
  for(let i=0;i<10;i++)for(let j=0;j<11;j++){
    const u=(i-5)*1.119+.008,v=(j-5.5)*12.35/11+.008,U=u+1.103,B=v+12.35/11-.016;
    const tone=.68+((i*7+j*5)%11)*.006;
    stone.quad(floor(u,v),floor(U,v),floor(U,B),floor(u,B),[0,1,0],uv,[tone,tone*.87,tone*.7]);
  }

  // The ceiling is split under each bay to receive the downlights.
  slab(5.058,5.28,.232,'#eee2c7');
  const soffit=(u,v)=>{const [a,b]=point(0,u,v);return [a,y+5.04,b]};
  const grid=[-4.93,-4.2,-3.45,-1.96,0,1.96,3.45,4.2,4.93];
  for(let i=1;i<grid.length;i++)for(let j=1;j<grid.length;j++){
    const u=grid[i-1],U=grid[i],v=grid[j-1],B=grid[j];
    stone.quad(soffit(u,v),soffit(u,B),soffit(U,B),soffit(U,v),[0,-1,0],uv,[.85,.75,.603]);
  }
  slab(5.29,5.47,.095,ivory,'white');
  slab(5.385,5.52,.12,'#c4a781');
  slab(5.505,5.74,.103,'#f8e4be','white');
  slab(7.20,2.16,.16,ivory,'white');
  slab(7.36,1.99,.1,sand);
  slab(8.31,2.16,.12,ivory,'white');
  for(const [h,r] of [[5.608,6.02],[8.43,2.53]])slab(h,r,.137,'#9f4d35');
  slab(9.59,.245,.115,'#cb7c53');
  cyl('metal',x,y+9.705,z,.1,.38,'#9a7042',8,.025);

  for(let side=0;side<4;side++){
    const P=(u,v,h)=>{const [a,b]=point(side,u,v);return [a,y+h,b]};
    const block=(u,v,h,w,H,d,c,m='white')=>box(m,...P(u,v,h),w,H,d,c,yaw+side*Math.PI/2);
    const [a,b]=point(side,0,1),nx=a-x,nz=b-z;
    // Each face owns its left corner and two inner piers.
    for(const u of posts.slice(0,3)){
      const [X,Z]=point(side,u,rim);
      solid(X,Z,.84,.84,yaw);
      block(u,rim,0,.84,.14,.84,'#b89f81','plain');
      block(u,rim,.14,.72,.47,.72,ivory,'plain');
      block(u,rim,.61,.79,.102,.79,sand);
      cyl('white',X,y+.71,Z,.36,.14,ivory,12,.28);
      cyl('white',X,y+.85,Z,.286,2.32,ivory,12,.244);
      cyl('white',X,y+3.17,Z,.27,.136,sand,12,.35);
      block(u,rim,3.306,.77,.14,.77,ivory);
      block(u,rim,3.446,.49,1.614,.49,sand,'plain');
    }
    for(const {u,r} of bays){
      const rise=u===0?1.42:.98;
      const arch=k=>{
        const t=k*Math.PI/16;
        return [u-r*Math.cos(t),3.43+rise*Math.sin(t)];
      };
      for(let k=0;k<16;k++){
        const [l,h]=arch(k),[R,H]=arch(k+1);
        const A=V(...P(l,rim,h)),B=V(...P(R,rim,H)),overlap=B.clone().sub(A).setLength(.032);
        beam('white',A.sub(overlap),B.add(overlap),.586,.325,ivory);
        // Two stone spandrels behind the projecting archivolt.
        for(const direction of [-1,1]){
          const v=rim+direction*.219;
          stone.quad(P(l,v,h),P(R,v,H),P(R,v,5.06),P(l,v,5.06),
            [direction*nx,0,direction*nz],uv,[.78,.665,.489],undefined,[.94,.94,.8,.8]);
        }
      }
      block(u,rim,3.43+rise-.184,.28,.41,.656,'#f7ebd2');
    }

    // Four openings per face in the square lantern.
    for(let k=-2;k<2;k++)block(.935*k,1.87,7.46,.235,.85,.235,ivory);
    for(const [h,r,R,H] of [[5.745,6.02,2.06,7.20],[8.567,2.53,.16,9.59]]){
      const rise=H-h,run=r-R,length=Math.hypot(rise,run);
      const normal=[nx*rise/length,run/length,nz*rise/length];
      const tex=[[r,0],[-r,0],[-R,length],[R,length]].map(([u,v])=>[u/2.35,v/2.35]);
      tiles.quad(P(-r,r,h),P(r,r,h),P(R,R,H),P(-R,R,H),normal,tex,[.94,.66,.70]);
      beam('plain',V(...P(-r,r,h)),V(...P(-R,R,H)),.184,.111,'#bd654d');
    }
  }
}
