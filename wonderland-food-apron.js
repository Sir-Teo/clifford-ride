// The service walk at the back of 鸿福路's north pavement slopes down
// onto the existing 9.8 cm tile sheet at 祈福食街. Offsets perpendicular
// to the two westbound legs of 568, intersecting just west of X 299.2.
const west=3.5/24.2,east=6.6/36.4,width=1.65;
const shoulder=s=>6.6*Math.hypot(1,s);
const elbow=299.2-(shoulder(east)-shoulder(west))/(east-west);
const back=x=>-603-(x-299.2)*(x<elbow?west:east)-shoulder(x<elbow?west:east)+.042;
const fade=x=>Math.min(1,x-275,335-x);
// East of the Wonder Park bollards the walkway meets the straight
// section of 568. Stop the sloping strip before the scooter divider.
const slope=1.9/262.8,parkBack=x=>-609.6-(x-335.6)*slope-shoulder(slope)+.042;
const parkFade=x=>Math.max(0,Math.min(1,x-488.3,498.3-x));
export function foodApronLift(x,z){
  // The straight stretch of promenade behind the parking queue has
  // the same top as the lane, right up to the restaurant glazing.
  if(x>=336&&x<=465.2&&z>=-624&&z<=-620){
    if(z>=-622-(x-268.3)*2.9/295.5&&z<=-614.1-(x-335.6)*slope-6.18)return .098;
  }
  if(x>=485.6&&x<=563.8&&z>=-624.9&&z<=-617){
    const d=parkBack(x)-z;
    if(d<0||z< -622-(x-268.3)*2.9/295.5)return 0;
    return .098+.177*parkFade(x)*Math.max(0,1-d/width);
  }
  if(x<274||x>336||z< -622.8||z> -606)return 0;
  const d=back(x)-z;
  if(d<0||z< -622-(x-268.3)*2.9/295.5)return 0;
  const f=fade(x);
  return f<0?.098*(1+f):.098+.177*f*Math.max(0,1-d/width);
}
export function foodApron({buf,ground,lin}){
  const strip=(back,start,ends)=>{
    const ramp=buf('kerb',start,back(start)),tint=lin('#bbb3a6');
    const point=(x,t)=>{
      const z=back(x)-width*t;
      return [x,ground(x,z)+foodApronLift(x,z)+(t?-.009:.005),z];
    };
    let a=start;
    for(const end of ends){
      while(a<end){
        const b=Math.min(end,a+1.5);
        const q=[point(a,0),point(b,0),point(b,1),point(a,1)];
        ramp.quad(...q,[-.017,.994,-.107],q.map(([x,,z])=>[x*.36,z*.36]),tint);
        a=b;
      }
    }
  };
  strip(back,275,[276,elbow,334,335]);
  strip(parkBack,488.3,[489.3,497.3,498.3]);
}
