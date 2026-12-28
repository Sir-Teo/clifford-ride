// North entrances on the rear bend of road 13. See docs/shan-north-doors.md.
import {northRuns} from './shan-north.js';
import {fitYue,yueApproach,yuePoint} from './yue-site.js';
import {porch} from './yue.js';
import {utility,shade} from './shan-east-bays.js';
import {casement} from './shan-casements.js';

// Five points across the walk. The west link meets four existing
// chords of the bend. The east link lands on the straight section.
export function northDoorWalk(s,ground){
  const {y0}=yueApproach({...s,entry:-1},ground);
  const west=s.index===2;
  const ends=northRuns[1].edge;
  const curves=[-1.37,-.99,0,.99,1.37].map((u,i)=>{
    const [x,z]=yuePoint(s,u,-s.sill);
    const [X,Z]=west?ends[8+i].offset[3]:[x,ends[32].offset[3][1]];
    const a=s.base+y0,b=ground(X,Z)+.16;
    return t=>{
      const m=1-t;
      // Leave the sill perpendicular to the entrance. The far tangent
      // bends east to meet the walkway almost at a right angle.
      const U=west?x+t*t*((X-x)*(1+2*m)-6.09*m):x;
      const V=west?z+t*t*(Z-z)*(1+2*m)+t*m*(6.09*t-11.1*m):z+t*(Z-z);
      return [U,a+(b-a)*t,V];
    };
  });
  return Array.from({length:13},(_,i)=>curves.map(fn=>fn(i/12)));
}

const cache=new WeakMap();
export function northDoorLift(x,z,sites,ground){
  if(z< -29||z> -17.7||x< -1242||x> -1212||(x> -1233&&x< -1215)||!sites?.length)return 0;
  let state=cache.get(sites);
  if(state?.ground!==ground){
    const triangles=[];
    for(const site of sites){
      if(!site.northDoor)continue;
      const rows=northDoorWalk(fitYue(site,ground),ground);
      for(let i=1;i<rows.length;i++)for(let j=1;j<5;j++){
        const a=rows[i-1][j-1],b=rows[i-1][j],c=rows[i][j],d=rows[i][j-1];
        triangles.push([a,b,c],[a,c,d]);
      }
    }
    cache.set(sites,state={ground,triangles});
  }
  // Interpolate the same diagonal as the paving, including the two
  // wide triangles where the walk turns into the rear bend.
  for(const [a,b,c] of state.triangles){
    const u=b[0]-a[0],v=b[2]-a[2],U=c[0]-a[0],V=c[2]-a[2];
    const dx=x-a[0],dz=z-a[2],det=u*V-v*U;
    const r=(dx*V-dz*U)/det,t=(u*dz-v*dx)/det;
    if(r>=-1e-7&&t>=-1e-7&&r+t<=1+1e-7)
      return a[1]+r*(b[1]-a[1])+t*(c[1]-a[1])-ground(x,z);
  }
  return 0;
}

function entrance(local,s,compact){
  const {ground,block,quad}=local;
  const rows=northDoorWalk(s,ground);
  const h=rows[0][2][1]-s.base;
  // The full stair recedes to the main wall. In compact the common
  // glazed entrance sits just beyond the continuous facade chords.
  const depth=compact?2*(s.sill-.061):s.depth,sill=s.sill+(compact?.47:0);
  porch(local,{...s,entry:-1,depth,sill},h);
  if(!compact){
    const length=s.sill-depth/2;
    block(0,s.foundation,-s.sill+length/2,2.947,h-s.foundation,length,'#c3b7a5','pave');
  }
  if(s.source===5430){
    block(2.58,h+1.53,-s.sill+.241,.511,.382,.314,'#638157','metal');
    block(2.58,h+1.663,-s.sill+.08,.237,.085,.016,'#dbdccc');
  }
  const pos=([x,y,z])=>[(x-s.x)*s.fz-(z-s.z)*s.fx,y-s.base,(x-s.x)*s.fx+(z-s.z)*s.fz];
  const foot=([x,y,z])=>[x,Math.min(y,ground(...yuePoint(s,x,z))-s.base)-.22,z];
  const face=(a,b)=>quad('plain',[a,b,foot(b),foot(a)],'#938d80');
  for(let i=1;i<rows.length;i++){
    const a=rows[i-1].map(pos),b=rows[i].map(pos);
    for(let j=1;j<5;j++)
      quad('plain',[a[j-1],a[j],b[j],b[j-1]],j===1||j===4?'#adaeab':'#c0b9a9');
    face(a[0],b[0]);
    face(b[4],a[4]);
  }
}

// Glass cover on the 二街 end garden. The freestanding shade behind
// belongs to the walled patio. Leave the stair and public path clear.
function cover({block,quad},s){
  const r=s.width/2-.23,l=r-3.28,b=-s.depth/2,f=b-1.96,y=2.61;
  const steel='#979d99';
  const p=(x,z)=>[x,y+(z-f)*.068,z];
  for(const z of [b,f])block((l+r)/2,p(l,z)[1]-.075,z,r-l+.06,.087,.062,steel,'metal');
  for(let i=0;i<=4;i++){
    const x=l+(r-l)*i*.25;
    if(i<4){
      const X=x+(r-l)*.25;
      quad('yueGuard',[p(x,b),p(X,b),p(X,f),p(x,f)],'#899996');
    }
    const [u,h,v]=p(x,b);
    quad('metal',[[x,y,f],[u,h,v],[u,h-.079,v],[x,y-.079,f]],steel);
    if(i===0||i===4)block(x,-1.16,f,.06,y+1.16,.062,steel,'metal');
  }
}

export function northHome(local,s,compact){
  if(s.northDoor)entrance(local,s,compact);
  if(s.source===5430||s.source===5436)utility(local,s);
  if(s.source===5436){
    casement(local,s,compact,1,1);
    cover(local,s);
    shade(local,s,1,-.439);
  }
}
