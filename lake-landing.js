// The aerial shows a square aligned with the jetty. Photo 1 resolves
// the taller middle opening, cream bases and lantern above the tiled hip.
import {lin} from './mesh-buffer.js';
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
  const trim=buf(mats.lakeIvory?'lakeIvory':'white',x,z),paint=lin(ivory);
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
  // The oblique road view separates two hanging shades along the aisle.
  const glass=mats.lakeDownlight?'lakeDownlight':'white';
  for(const v of [-2.7,2.7]){
    const [a,b]=point(0,0,v);
    cyl('metal',a,y+4.08,b,.022,.97,'#493127',5);
    cyl('metal',a,y+3.97,b,.236,.19,'#5a3926',10,.072);
    cyl(glass,a,y+3.81,b,.117,.16,'#ffdda3',10,.179);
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
      // Flat jambs and stepped capitals, as seen across the basin.
      block(u,rim,.71,.66,.14,.66,ivory);
      block(u,rim,.85,.55,2.32,.55,'#ead6a9');
      block(u,rim,3.17,.68,.136,.68,sand);
      block(u,rim,3.306,.77,.14,.77,ivory);
      block(u,rim,3.446,.49,1.614,.49,sand,'plain');
    }
    // Only the side facing the plaza has a close photographic reference.
    if(side===2){
      for(const u of [-1.96,1.96]){
        block(u,rim+.296,2.43,.147,.41,.06,'#513a2b','metal');
        block(u,rim+.401,2.55,.167,.233,.16,'#ffdfa6',glass);
        block(u,rim+.401,2.783,.227,.064,.22,'#412f26','metal');
        block(u,rim+.401,2.502,.202,.048,.2,'#604231','metal');
      }
      // Narrow cream reveals across the two spring lines.
      for(const u of posts)block(u,rim+.257,3.44,.16,1.61,.046,ivory);
      // A pale circular panel separates the upper and lower roofs.
      block(0,1.93,7.46,3.8,.85,.135,'#977a60','plain');
      const disc=t=>P(.46*Math.cos(t),2.011,7.89+.43*Math.sin(t));
      const mid=P(0,2.011,7.89);
      for(let i=0;i<20;i+=2){
        const a=i*Math.PI/10,b=(i+1)*Math.PI/10,c=(i+2)*Math.PI/10;
        stone.quad(mid,disc(a),disc(b),disc(c),[nx,0,nz],uv,[.82,.71,.52]);
      }
    }
    for(const {u,r} of bays){
      const rise=u===0?1.42:.98;
      // An unbroken cream band from capital to capital. Share each
      // curve sample but keep the square arrises sharp across the depth.
      const arc=k=>{
        const t=k*Math.PI/16,c=-Math.cos(t),s=Math.sin(t),w=r-.16;
        const l=u+w*c,h=3.43+rise*s;
        const n=Math.hypot(c*rise,s*w),a=c*rise/n,b=s*w/n;
        const normal=[-nz*a,b,nx*a],front=[nx,0,nz];
        const corners=[[-1,1],[1,1],[1,-1],[-1,-1]].map(([d,v])=>
          P(l+d*.135*c,rim+v*.293,h+d*.135*s));
        const start=trim.nv;
        for(let j=0;j<4;j++){
          const dir=j<2?1:-1,m=j%2?normal:front;
          for(const i of [j,(j+1)%4])
            trim.v(...corners[i],dir*m[0],dir*m[1],dir*m[2],0,0,...paint);
          if(k){
            const q=start+j*2;
            trim.tri(q-8,q-7,q+1,q-8,q+1,q);
          }
        }
        return [l,h];
      };
      let [l,h]=arc(0);
      for(let k=1;k<=16;k++){
        const [R,H]=arc(k);
        // Two stone spandrels behind the projecting archivolt.
        for(const direction of [-1,1]){
          const v=rim+direction*.219;
          stone.quad(P(l,v,h),P(R,v,H),P(R,v,5.06),P(l,v,5.06),
            [direction*nx,0,direction*nz],uv,side===2&&direction>0?[.35,.24,.175]:[.78,.665,.489],
            undefined,[.94,.94,.8,.8]);
        }
        l=R;h=H;
      }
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
