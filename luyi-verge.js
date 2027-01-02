// Three short runs of vehicles along the east edge of the service lane.
// See docs/luyi-verge.md for the roof positions and uncertain stretches.
// The 2017 circles of 学院路 show the two southern groups standing on the
// block paving, at the garden kerb of the lane. See docs/street-view-school.md.
// These are outside the cross streets and separate from the three cars
// at the oblique entrance to 十八街.
import {centre} from './xueyuan-edges.js';
const pearl=[.89,.89,.87],silver=[.49,.53,.57],grey=[.15,.16,.18],
  ink=[.023,.026,.033],claret=[.27,.032,.021];
// Both slabs share the level of the northern shoulder at the seam.
export const fenceAprons=[[223.9,228,-526.1,-516.58],[223.78,227.85,-538.73,-532.35]];
const runs=[
  // From the balcony the white saloon shows its rear screen and the
  // grey hatch beyond faces us. Continue the unmarked QX80 apron north
  // towards 十九街, following this segment of the fitted road.
  {start:-550.69,end:-538.73,origin:-520.7,x:221.22,slope:.82/60.9,joinsApron:true,
    cars:[[-548.45,2,[.52,.56,.54],-.135,.013],[-543.03,0,[1.02,1.02,.995],-.123,Math.PI-.014]]},
  {lane:true,start:-499.4,end:-464.7,origin:-460.4,x:220.9,slope:-.32/60.3,
    cars:[[-496.1,1,pearl,.04,.014],[-485.2,0,silver,-.045,-.012],
      [-478.35,2,ink,.025,Math.PI+.018],[-468.55,4,grey,-.06,.003]]},
  {lane:true,start:-339.55,end:-312.8,origin:-350.6,x:221.2,slope:.2/45.2,
    cars:[[-336.1,4,claret,.055,Math.PI-.013],[-330.35,0,grey,-.021,.022],
      [-322.55,1,pearl,.058,-.003],[-316.39,3,pearl,-.015,Math.PI-.008]]}
];

const width=2.54,paved=runs.filter(r=>!r.lane);
const edge=(run,z)=>run.x+run.slope*(z-run.origin)+2.75*Math.hypot(1,run.slope);
function carsFor(run){
  return run.cars.map(([z,parkModel,c,shift,turn])=>({
    x:run.lane?centre(z)-14.22+shift:edge(run,z)+width/2+shift,z,k:4,parkModel,c,s:Math.atan(run.slope)+turn
  }));
}

// Continuously drop the existing kerb across each shoulder. These pairs
// feed the cut index in decimetres only, never the marked-bay renderer.
export const luyiVergeCuts=paved.flatMap(run=>{
  const n=Math.ceil((run.end-run.start-6.4)/6.6);
  return Array.from({length:n+1},(_,i)=>{
    const z=run.start+3.2+(run.end-run.start-6.4)*i/n;
    return [10*edge(run,z),10*z];
  });
});

function stripAt(x,z){
  if(x<223||x>227)return;
  return paved.find(run=>z>=run.start-.05&&z<=run.end+.05&&Math.abs(x-edge(run,z)-width/2)<width/2+.05);
}

export function onLuyiVerge(x,z){
  return !!stripAt(x,z);
}

function rise(run,u,z){
  const fall=run.joinsApron?Math.min(1,Math.max(0,run.end-z)):1;
  return .124+.014*(u/width)*fall;
}

export function luyiVergeLift(x,z){
  if(x<223||x>228||z< -550.69||z> -312.8)return 0;
  if(z>=-538.73&&z<=-516.58)for(const [a,b,c,d] of fenceAprons)
    if(x>=a&&x<=b&&z>=c&&z<=d)return .124;
  for(const run of paved){
    if(z<run.start||z>run.end)continue;
    const u=x-edge(run,z);
    if(u>=-.026&&u<=width)return rise(run,u,z);
  }
  return 0;
}

export function luyiCars(items=[]){
  // The southern hedge in the export crosses the paving. Carry its
  // shrubs to the planting strip alongside the cars, preserving order.
  for(const t of items){
    if(t.k>2)continue;
    const run=stripAt(t.x,t.z);
    if(!run)continue;
    t.x=edge(run,t.z)+width+(t.k===2?1.36:.75);
  }
  return runs.flatMap(carsFor);
}

export function luyiVerge({ground,buf},compact=false){
  // A shallow fall from the garden to the gutter, with longitudinal
  // scuffing and thin slab joints. Bake the shade into the paving
  // vertices so there is no extra surface to shimmer under the cars.
  const cross=compact?[[-.026,.78],[.18,.99],[1.27,.98],[width,.68]]:[[-.026,.88],[.032,.76],[.086,.62],[.13,.74],[.18,.99],
    [.46,1],[.82,.98],[1.27,.98],[1.72,.98],[2.11,1],[2.45,.91],[width,.68]];
  for(const run of paved){
    const cars=carsFor(run),batch=buf('lane',run.x+4,run.start);
    const count=Math.ceil((run.end-run.start)/3.26);
    const p=(u,z)=>{
      const x=edge(run,z)+u;
      // Flatten the last metre to the apron’s 124 mm offset at its seam.
      return [x,ground(x,z)+rise(run,u,z),z];
    };
    const skirt=(a,b,n)=>{
      const u=[a[0],-.022,a[2]],v=[b[0],-.022,b[2]];
      u[1]+=ground(u[0],u[2]);v[1]+=ground(v[0],v[2]);
      batch.quad(a,b,v,u,n,[[0,0],[1,0],[1,.1],[0,.1]],[.23,.22,.19]);
    };
    for(let i=0;i<count;i++){
      const shade=.58+.031*Math.sin(1.83*i);
      const a=run.start+(run.end-run.start)*i/count;
      const b=run.start+(run.end-run.start)*(i+1)/count;
      const steps=compact?[a,(a+b)/2,b]:[a,a+.026,a+.38,a+.92,a+1.52,b-.93,b-.4,b-.026,b];
      for(const [j,z] of steps.entries()){
        for(const [k,[u,tint]] of cross.entries()){
          const [x,y]=p(u,z);
          let light=shade*tint*(j===0||j===steps.length-1?.65:1);
          for(const car of cars){
            const length=car.parkModel===4?1.81:2.24;
            light*=1-.81*Math.exp(-(((x-car.x)/1.05)**4+((z-car.z)/length)**6));
          }
          const id=batch.v(x,y,z,0,1,0,x*.28,z*.28,light,light*.984,light*.93);
          const n=cross.length;
          if(j&&k)batch.tri(id-n-1,id-1,id,id-n-1,id,id-n);
        }
      }
      skirt(p(width,a),p(width,b),[1,0,-run.slope]);
    }
    skirt(p(0,run.start),p(width,run.start),[0,0,-1]);
    if(!run.joinsApron)skirt(p(width,run.end),p(0,run.end),[0,0,1]);
  }
}
