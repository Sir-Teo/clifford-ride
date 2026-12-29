// Parallel cars on the west climb, separate from the grass-block bays.
// Positive offsets face the school bank. See docs/shan-climb-parking.md.
import {at} from './road-surface.js';

function point(r,d,t){
  const [x,z,a,b]=at(r,d);
  return [x-b*t,z+a*t,Math.atan2(a,b)];
}
export const ends=[
  [300.62,1],[306.32,-1],[311.37,1],[317.14,1],[323.12,1],
  [328.36,-1],[329.1,1],[334.59,-1],[335.22,1],[341.08,-1],
  [341.29,1],[347.41,-1],[347.64,1],[353.82,1],[359.84,1],[361.22,-1]
];

export function climbCars(r){
  // Leave one marked space between the opposing rows. A sedan needs
  // this distance to swing across from the black car to the blue one.
  return [
    [320.11,1.88,0,[.51,.439,.347]],
    [326.11,1.88,0,[.022,.019,.022]],
    [337.84,-1.88,1,[.015,.026,.075]],
    [344.25,-1.87,0,[.502,.524,.554]]
  ].map(([d,t,parkModel,c])=>{
    const [x,z,s]=point(r,d,t);
    return {x,z,s,k:4,c,parkModel};
  });
}

export function climbVerge({ground,box,walls,buf,lin},r){
  // Small wheels, a lid overhanging the rim and a handle at the rear.
  for(const [d,turn] of [[306.89,.27],[307.73,-.24]]){
    const [x,z,s]=point(r,d,-3.12),yaw=s+Math.PI/2+turn,y=ground(x,z);
    const a=Math.cos(yaw),b=Math.sin(yaw);
    const part=(u,v,h,w,l,e,c)=>box('plain',x+u*a+v*b,y+h,z-u*b+v*a,w,l,e,c,yaw);
    part(0,0,.046,.442,.431,.479,'#2b3131');
    part(0,0,.448,.487,.391,.523,'#282f32');
    part(0,0,.826,.541,.077,.588,'#191e22');
    part(0,.31,.863,.438,.038,.044,'#22292c');
    part(0,-.215,.893,.185,.032,.071,'#394146');
    part(0,-.264,.614,.075,.08,.009,'#868e85');
    for(const u of [-.224,.224]){
      part(u,.201,-.006,.053,.149,.131,'#181919');
      part(.74*u,.277,.783,.045,.099,.052,'#171b1c');
    }
    walls.push([x-.232*a,z+.232*b,x+.232*a,z-.232*b]);
  }
  const [x,z]=point(r,333.47,-4.19),b=buf('laneIron',x,z);
  const p=(u,v)=>[x+u,ground(x+u,z+v)+.028,z+v];
  b.quad(p(-.44,-.44),p(-.44,.44),p(.44,.44),p(.44,-.44),[0,1,0],
    [[0,0],[0,1],[1,1],[1,0]],lin('#a79e8c'));
}

// The canopy runs right down to the inside of the bend. Keep the trunks
// on the apartment side of the newer fence and above the paired grates.
export function climbShade(r){
  const trees=[
    [310.14,5.59,.91],[316.17,4.74,.83],[322.81,3.87,.89],
    [329.48,3.88,.82],[335.06,3.82,.92],[341.47,4.55,.88],
    [346.63,4.99,.81],[352.2,4.83,.92],
    [330.28,-3.89,.66],[337.49,-4.03,.78],[348.95,-4.46,.83]
  ].map(([d,t,s],i)=>{
    const [x,z]=point(r,d,t);
    return {x,z,s,k:0,c:[.721,1.01,.73],azimuth:i*1.57+.4,stretch:1.42+i%3*.06};
  });
  for(const [first,last,side] of [[308,334,1],[327.9,332.6,-1],[334.38,352,-1]]){
    for(let d=first,i=0;d<last;d+=.84,i++){
      const [x,z]=point(r,d,side*(3.46+.083*Math.cos(i*1.948)));
      trees.push({x,z,s:.583+.057*Math.sin(i*3.36),k:2,
        c:[.71,.954,.713],azimuth:2.116*i,stretch:.82});
    }
  }
  return trees;
}
