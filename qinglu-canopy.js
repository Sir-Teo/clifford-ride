// Tree-lined east-west lanes between the roof pairs in 翠怡居 and 绿怡居.
// Overheads establish the bands of shade. Individual trunks are inferred.

export function clearance(p,x,z){
  let best=20,inside=false;
  for(let i=0;i<p.length;i++){
    const [u,v]=p[i],[a,b]=p[(i+1)%p.length],dx=a-u,dz=b-v;
    if((v>z)!==(b>z)&&x<u+dx*(z-v)/dz)inside=!inside;
    const t=Math.max(0,Math.min(1,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz||1)));
    best=Math.min(best,Math.hypot(x-u-dx*t,z-v-dz*t));
  }
  return inside?0:best;
}

export function qingluCanopy({D,tops,roads,roadGap,rng},items){
  const blocks=[];
  for(const t of tops){
    if(!t.luyi&&!t.cuiyi)continue;
    const xs=t.p.map(v=>v[0]),zs=t.p.map(v=>v[1]);
    blocks.push({p:t.p,entry:t.luyi?.door??t.walkup,l:Math.min(...xs),r:Math.max(...xs),
      a:Math.min(...zs),b:Math.max(...zs)});
  }
  // Compact grounds may have released their temporary walkup records.
  if(!blocks.length)return D?.sixteen&&D.cuiyiWalk?steppingTrees(roads,[]):[];
  const local=items.filter(t=>t.x>=-130&&t.x<=105&&t.z>=-579&&t.z<74);
  // The mapped crowns on the older lanes reach the second and third
  // storeys. Keep small trees in the tight rear courts. At frontages
  // with more room grow the existing upright trees above their neighbours.
  for(const t of local){
    if(t.k!==0||t.x< -111||t.x>93||t.z>61||t.z< -569||t.crown!==undefined)continue;
    let gap=20;
    for(const {p,l,r,a,b} of blocks){
      if(t.x<l-9||t.x>r+9||t.z<a-10||t.z>b+10)continue;
      gap=Math.min(gap,clearance(p,t.x,t.z));
    }
    // The narrow verges from Fifth to Eleventh are tightly planted. Give
    // these trunks a taller crown without broadening it against the homes.
    // South of 八街 the parked row leaves a narrow gap at the screen.
    // Keep its crowns slender and grow them upwards like the row opposite.
    const behindBays=t.x<85&&t.z<=-143.7&&t.z>=-144.6;
    const slim=behindBays||t.x<85&&(t.z< -219&&t.z> -221||t.z< -185&&t.z> -188||t.z< -252&&t.z> -254||
      t.z< -152&&t.z> -154||t.z< -119&&t.z> -122||t.z< -87&&t.z> -89||t.z< -45&&t.z> -47||
      t.z< -21.6&&t.z> -22.6||t.z>10.8&&t.z<11.9);
    if(gap<(behindBays?1.85:slim?2.7:3.85)||gap>8.6||roadGap(t.x,t.z)<(slim?.51:.68))continue;
    const age=.5+.5*Math.sin(t.x*3.787+t.z*6.169);
    const broad=!slim&&gap>5.8&&age>.42;
    t.crown=broad?0:1;
    if(!slim)t.s=Math.max(t.s,Math.min(gap/(broad?4.84:4.04),1.04+.38*age));
    t.growth=1.095+.13*age;
  }
  const added=[];
  for(const road of roads){
    if(!/^绿怡.+街$/.test(road.n)||road.c!==7||road.p[0][0]>=100)continue;
    const random=rng(1731+Math.round(road.p[0][1]*10));
    for(let i=1;i<road.p.length;i++){
      const [x0,z0]=road.p[i-1],[x1,z1]=road.p[i];
      const len=Math.hypot(x1-x0,z1-z0),u=(x1-x0)/len,v=(z1-z0)/len;
      if(Math.abs(u)<.94)continue;
      const row=blocks.filter(t=>t.b>z0-22&&t.a<z0+22);
      if(!row.length)continue;
      const near=local.filter(t=>Math.abs(t.z-z0)<18);
      for(let s=4+random()*4;s<len-3;s+=4+random()*2){
        const first=random()>.5?1:-1;
        for(const side of [first,-first]){
          if(road.p.length>2&&(side<0?road.n==='绿怡五街':/^绿怡([二三六七八九]|十|十一)街$/.test(road.n)))continue;
          const d=side*(road.w/2+.92+random()*.59);
          const x=x0+u*s-v*d,z=z0+v*s+u*d;
          if(x< -111||x>93||roadGap(x,z)<.9)continue;
          // Leave existing roadside trees, gate lights and hedges intact.
          // A single trunk at most per station, on whichever side has room.
          if(near.some(t=>Math.hypot(t.x-x,t.z-z)<
            (t.k<2?6.25:t.k===2?.56:t.k===4?3.15:1.85)))continue;
          let gap=20;
          for(const {p,entry:e,l,r,a,b} of row){
            if(x<l-10||x>r+10||z<a-12||z>b+12)continue;
            if(e){
              const dx=x-e.x,dz=z-e.z,run=dx*e.nx+dz*e.nz;
              if(run>0&&run<13&&Math.abs(dx*e.dx+dz*e.dz)<1.84+Math.abs(e.walk?.at(-1)?.[0]??0)){gap=0;break}
            }
            gap=Math.min(gap,clearance(p,x,z));
          }
          if(gap<4.1||gap>9)continue;
          const wide=gap>5.5&&random()<.66;
          const scale=Math.min(gap/(wide?4.8:4.03),1.07+.33*random());
          const green=.68+.19*random();
          // Own every source of variation, preserving the random stream
          // used to orient the other trees and colour vehicles in app.js.
          const t={x,z,k:0,crown:wide?0:1,s:scale,azimuth:random()*2*Math.PI,
            stretch:1.03+.22*random(),c:[green*.9,green,green*.87]};
          near.push(t);local.push(t);added.push(t);
          break;
        }
      }
    }
  }
  // The aerial shows a second line of mature crowns in the large
  // setback south of the west end of Second, behind the parked row.
  if(roads[588]?.n==='绿怡二街'&&roads[588].p.length>2){
    for(const x of [-93.8,-84.5,-75.4,-66.8]){
      const z=22.39;
      if(roadGap(x,z)<2||local.some(t=>t.k<2&&Math.hypot(t.x-x,t.z-z)<6.25))continue;
      const tree={x,z,k:0,s:1.163,crown:0,azimuth:x*.31,stretch:1.172,c:[.627,.762,.531]};
      local.push(tree);added.push(tree);
    }
  }
  return steppingTrees(roads,added);
}

function steppingTrees(roads,added){
  // The Sixteenth Street photograph shows a trunk in the side garden.
  // Keep the infill random sequence intact, then move its guess off
  // the parking slab. Slim crowns fit the recesses between end wings.
  if(roads[598]?.n==='绿怡十六街'&&roads[598].p?.[10]?.join()==='78.4,-497.4'){
    const tree=added.find(t=>t.x>60&&t.x<63&&t.z> -496&&t.z< -492);
    for(const [x,z,s,stretch] of [[60.28,-481.13,.432,1.72],[63.68,-510.83,.503,1.81],[64.93,-467.4,.9,1.225]]){
      const t={x,z,k:0,s,stretch,crown:1,azimuth:x*.47,c:[.83,.94,.712]};
      if(tree&&x<61)Object.assign(tree,t);
      else added.push(t);
    }
  }
  return added;
}
