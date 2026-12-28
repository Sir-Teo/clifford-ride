// 毓秀小学 and 祈福半山幼儿园 share one gentle approach. Heights are
// estimated from changes along the May 2017 panorama sequence.
import {refine} from './yiyun-basin.js';
import {preserveWest} from './terrain-edge.js';
export const athletics=26.52,forecourt=27.34,stage=27.57,gym=28.69;
const mix=(a,b,t)=>a+(b-a)*Math.max(0,Math.min(1,t));

// The field formerly reached under the parking as far as x=-1102. Remove
// its last raised shoulder before splitting the westmost cell. All other
// changed controls are east of that cut and short of road 474.
export function schoolDriveGrade(terrain,box){
  const {H,nx}=terrain;
  const at=(x,z)=>(z-box[2])/12*nx+(x-box[0])/12;
  H[at(-1102,116)]=26.44;
  preserveWest(terrain,(-1114-box[0])/12,(80-box[2])/12,4,.25);
  for(let x=-1102;x<=-946;x+=12){
    const y=mix(26.18,forecourt,(x+1102)/84);
    H[at(x,104)]=y;
    if(x> -1102){
      H[at(x,116)]=y+.026;
      H[at(x,128)]=mix(26.67,y,(x+1054)/36);
    }
    H[at(x,92)]=x< -1018?y+.065:Math.min(H[at(x,92)],forecourt+.06);
    // The preschool opens directly off the lane. Keep the grade
    // below its lower landing and the covered yard behind the sign.
    if(x>=-1018){
      for(const z of [68,80])H[at(x,z)]=Math.min(H[at(x,z)],forecourt+.06);
    }else if(x===-1030){
      H[at(x,80)]=Math.min(H[at(x,80)],27.71);
      H[at(x,68)]=Math.min(H[at(x,68)],27.77);
    }
  }
}

export function schoolTerrain(terrain,grid){
  // The lane continues east under the kindergarten fence. Retain the
  // narrow end of its paving before dropping to the wooded roadside.
  terrain.forecourt=refine(grid,-946,104,9,17,(x,z,h)=>{
    const hold=Math.min((z-104)/7.5,(-934-x)/6);
    return mix(h,grid(-946,z),hold);
  });
  terrain.campus=refine(grid,-1114,128,121,65,(x,z,h)=>{
    const west=grid(-1114,z)+.014*(x+1114);
    if(x<=-1108)return mix(west,h,(z-218)/6);
    const walk=mix(athletics,forecourt,(x+1012)/12);
    const bank=grid(x,224);
    // Ride from the arcade to the south opening past the hall door.
    // Ease the gradient near that door, then meet the original bank.
    const rise=mix(forecourt,gym-.15,(z-182)/13);
    const ramp=mix(rise,bank,(z-200)/24);
    const apron=mix(walk,ramp,(x+1002)/23);
    const bed=Math.min((x+1009)/6,(-977.5-x)/1.5,(z-183)/5,(209-z)/6.5);
    const south=mix(apron,forecourt+.63,bed);
    // The two sports strips sit on the same level. The southern grade
    // break is confined to one hidden row directly behind the stonework.
    const crest=Math.min(athletics+2.56,bank-.29);
    const top=mix(Math.max(south,crest),bank,(z-216.5)/7.5);
    const level=mix(south,top,Math.min((z-215)/1.5,(-979-x)/8));
    // The courts stop ten metres short of the north gate. Retain
    // the forecourt in the gap and blend into the track-side walk.
    const run=mix(3,18,(x+1021)/9);
    const lawn=mix(level,grid(x,128),1-(z-128)/run);
    // The short stair at the back of the gate lodge drops onto the
    // court, west of the gentler through walk.
    const stairs=Math.min((x+1022.5)/1.5,(-1013.5-x)/1.5,(136-z)/3.5);
    // One control row just below the landing, then one at court height.
    const stairBase=mix(forecourt-.165,athletics,(z-129.5)/1.5);
    const yard=mix(lawn,stairBase,stairs);
    const shoulder=mix(west,h,(z-218)/6);
    return mix(shoulder,mix(yard,h,(x+940)/6),(x+1108)/9);
  });
}
