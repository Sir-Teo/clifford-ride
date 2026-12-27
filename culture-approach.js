// South edge of the Cultural Club, parallel to road 174. The short
// perpendicular groups visible in Wayback 12718 stop at both walks.
// Each row stores the western edge followed by occupied and empty bays.
const rows=[
  [665.7,[0,1,3]],[676.6,[0,4,null]],[686.1,[2,1]],
  [705.6,[0,2,1]],[717.4,[6,null,0]],
  [736.3,[1,0,4,3]],[750.1,[null,0,2]]
];
const pitch=2.93,depth=6.44;
export const clubEntries=[[693.6,-391.4,704.4,-375.1],[727,-391.4,735,-375.23]];
export function atClubThreshold(x,z){
  return z>=-375.23&&z<=-374.79&&clubEntries.some(([l,,r,d])=>x>=l&&x<=r&&z>=d&&z<=d+.31);
}
const curb=x=>-375.04-(x-700)*.7/222.3;
export function atClubBay(x,z,pad=0){
  if(x<665.7-pad||x>758.9+pad||z< -381.7-pad||z> -374.59+pad)return false;
  const d=curb(x)-z;
  return d>=-.26-pad&&d<=depth+pad&&rows.some(([a,slots])=>x>=a-pad&&x<=a+slots.length*pitch+pad);
}

// Reuse the standard parked-car fleet and its collision envelope, keeping
// the planting and all original roadside vehicles separate.
export function clubParking(){
  const cars=[];
  for(const [a,slots] of rows)for(const [i,parkModel] of slots.entries()){
    if(parkModel==null)continue;
    const x=a+(i+.5)*pitch+.062*Math.sin(a+8*i),z=curb(x)-3.08+.093*Math.cos(i+a);
    const s=(Math.sin(a+i)>.53?Math.PI:0)+.019*Math.cos(2*a+i);
    cars.push({x,z,k:4,s,parkModel});
  }
  return cars;
}

export function clubBays({buf,box,ground,lin}){
  const stone=buf('pave',713,-378),paint=buf('white',713,-378);
  function slab(batch,l,r,a,b,h,c){
    const p=[[l,b],[l,a],[r,a],[r,b]].map(([x,d])=>{
      const z=curb(x)-d;
      return [x,ground(x,z)+h,z];
    });
    batch.quad(...p,[0,1,0],p.map(([x,,z])=>[x/3.4,z/3.4]),c);
  }
  for(const [a,slots] of rows){
    const w=slots.length*pitch;
    for(let i=0;i<slots.length;i++){
      const l=a+i*pitch,x=l+pitch/2,z=curb(x)-5.65;
      for(let j=0;j<4;j++){
        const d=j*depth/4,D=d+depth/4;
        slab(stone,l,l+pitch,d,D,.094,lin((j+2*i)%3?'#a8adb3':'#a1a7ab'));
        slab(paint,l+.017,l+.11,d+.07,Math.min(D+.07,depth),.109,[.78,.74,.6]);
      }
      slab(stone,l,l+pitch,-.26,.02,.098,lin('#9d9e98'));
      for(const s of [-1,1]){
        const u=x+s*.644,y=ground(u,z);
        box('metal',u,y+.082,z,.59,.124,.157,'#4b4a42');
        for(const t of [-.142,.142])
          box('white',u+t,y+.139,z+.003,.123,.071,.161,'#dba741');
      }
      slab(paint,l,l+.44,0,.104,.108,[.73,.71,.61]);
      slab(paint,l+pitch-.39,l+pitch,0,.104,.108,[.73,.71,.61]);
    }
    slab(paint,a+w-.11,a+w-.017,.07,depth,.11,[.78,.74,.6]);
    for(let j=0;j<slots.length*3;j++){
      const x=a+w*(j+.5)/(slots.length*3),z=curb(x)-depth;
      box('plain',x,ground(x,z)-.02,z,pitch/3-.012,.235,.185,'#ada38e');
    }
  }
}

// A short threshold and stone borders connect each entrance to the
// kerb. The broad path itself uses the shared floodlight spill.
export function clubThresholds({ground,box,buf,lin}){
  for(const [l,z0,r,d] of clubEntries){
    const b=buf('pave',l,d);
    const q=[[l,d],[l,d+.31],[r,d+.31],[r,d]].map(([x,z])=>[x,ground(x,z)+.086,z]);
    b.quad(...q,[0,1,0],q.map(([x,,z])=>[x/3,z/3]),lin('#a49d92'));
    for(const x of [l+.126,r-.126]){
      const n=16,pitch=(d-z0)/n;
      for(let k=0;k<n;k++){
        const z=d-(k+.5)*pitch;
        box('plain',x,ground(x,z)-.055,z,.243,.173,pitch-.013,k%3?'#b4a78e':'#988c7e');
      }
    }
  }
}

export function clubShade(){
  return [[675.2,-382.9],[684,-383],[712.5,-383.1],[722.8,-383.6],
    [746.8,-383.2],[754.6,-384.5],[762.8,-385.5],[769.3,-386.1]]
    .map(([x,z],i)=>({x,z,k:0,s:.88+.17*(i%3),crown:i%2,azimuth:2.44*i,
      c:i%2?[.62,.81,.61]:[.81,.86,.72]}));
}
