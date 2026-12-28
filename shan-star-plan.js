// Local metres from the centre of the round garden at the end of 五街.
// The rim and the approaches fix the extent. Levels are interpolated.
import {plazaLevel,climbHeight,climbGrade} from './shan-climb.js';
import {refine} from './yiyun-basin.js';
export const circle=[-1313,120.7],outer=10.7;
export const courtX=-1330.29125;
export const bend=z=>(140-z)*.83142857+Math.max(0,1-((z-134.25)/5.75)**2)*1.38;
export const starLevel=plazaLevel;

// This one coarse control point is also shared by the landing to the
// west. Its six adjacent triangles lie wholly within the garden.
export function starLanding({step,nx,H},box){
  if(step!==12||box[0]!==-2350||box[2]!==-1900)return;
  H[nx*((140-box[2])/step)+(-1330-box[0])/step]=26.04;
}

export function starGrade(grid){
  const star=refine(grid,-1330,104,25,33,(x,z,h)=>{
    const u=x-circle[0],v=z-circle[1],d=Math.hypot(u,v);
    // The northwest edge backs onto the fenced bank. The two short
    // approaches share grade with the plaza before meeting the slope.
    const west=Math.max(Math.abs(u+10)-2.35,Math.abs(v)-4.7);
    const gap=Math.min(d-11.96,west);
    const strength=Math.min(1,(x+1330)/4.5,(z-107)/3,1-gap/6);
    const bed=h+Math.max(0,strength)*(starLevel(u,v)-h);
    // The diagonal walk runs from the circle up to a single apartment.
    // Blend along its axis so the rise is shared by the whole climb.
    const dx=x+1320.66,dz=z-128.42,along=(dz-.83143*dx)/1.30049;
    const across=(dx+.83143*dz)/1.30049;
    const path=Math.min(1,(6.1-Math.abs(across))/3.4,(19.5-along)/3.6,
      (x+1330)/1.5,(along+1.4)/1.4);
    const progress=Math.max(0,Math.min(1,dz/11.58));
    const target=23.81+Math.max(0,Math.min(2.32,(dz-.36*dx)*.155+progress*progress*.13));
    return climbHeight(x,z,bed+Math.max(0,path)*(target-bed));
  },[104]);
  star.climb=climbGrade(grid);
  // The west edge of the climb and the north edge of the star share
  // their new corner at (-1318,104) with this single 12 m cell.
  star.parking=refine(grid,-1330,92,9,9,climbHeight,[104],[-1318]);
  return star;
}
