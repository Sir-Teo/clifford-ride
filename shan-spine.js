import {ends} from './shan-climb-parking.js';
// North drive inside 山泉居. Positive offsets are east on the northbound
// ribbon. Register the western and eastern openings independently.
import {at} from './road-surface.js';
import {streetCastings,inspectionHatch} from './street-castings.js';
import {roadBrush} from './road-brush.js';

export const spineLids=[
  [36.84,-.94],[54.98,-.86],[57.03,-1.66],[74.32,-1.34],[77.43,.11],
  [87.8,-.94],[96.82,-1.33],[108.04,-1.06],[116.2,-.74],[118.38,-1.83],
  [135.08,-1.07],[137.19,-.41],
  // Westbound across the crown, then onto the first diagonal.
  [172.84,.81],[186.52,1.24],[201.57,-1.86],[204.47,-.31],[210.84,1.16],
  // The second stretch follows the western turn through 二街.
  [230.61,.88],[240.88,-1.53],[253.18,.88],[270.92,1.41],[276.28,-1.62],[274.57,.74],
  // From the bins to the last bar below the plaza.
  [307.12,-.695],[331.04,.06],[357.83,-1.18]
];
export const spinePanels=[
  [44.42,1.61],[46.33,.56],[69.34,1.65],[71.12,.61],[90.7,.48],
  [91.88,1.53],[119.28,1.56],[120.89,.48],[134.11,1.08]
];
export const spineGrates=[
  [53.85,-1],[56.1,1],[67.85,-1],[75.27,1],[91.64,1],[93.16,-1],
  [133.23,-1],[135.27,1],
  [173.09,1],[174.87,-1],[187.38,1],[190.17,-1],
  [199.46,-1],[203.71,1],[211.43,1],[215.86,-1],
  [230.71,1],[253.12,1],[304.96,-1],[304.16,1],[359.47,-1]
].flatMap(([d,sign])=>[-.46,.46].map(t=>[d+t,2.435*sign]))
  .concat([[233.16,-2.435],[258.93,-2.435],[272.65,-2.435]]);

// Each pair of black and yellow posts stands in a painted rectangle.
// The second pair of diagonals is visible in the wider western box.
const boxes=[[30.72,1,2.77],[93.2,-1,2.34],[119,1,2.19],[250.76,-1,2.37],
  [133.19,-1,1.63,false]];
export function spineRoad(r,surface,buf,lin){
  streetCastings(r,surface,buf,spineGrates,spineLids);
  for(const [d,t] of spinePanels){
    const [x,z]=at(r,d);
    inspectionHatch(buf('plain',x,z),surface,lin,d,t);
  }
  // Short transverse marks end at the inside gutter of the bend.
  for(const d of [196.7,202.28,205.82]){
    const [x,z]=at(r,d);
    roadBrush(surface,buf('plain',x,z),lin('#e0d8c5'))(d,-2.63,d,-1.43);
  }
  for(const [d,s] of ends){
    const [x,z]=at(r,d);
    roadBrush(surface,buf('plain',x,z),lin('#d4cdbb'))(d,2.65*s,d,1.09*s);
  }
  for(const [d,s,w] of boxes){
    const [x,z]=at(r,d),line=roadBrush(surface,buf('plain',x,z),lin('#d4a23c'));
    // Leave the outer gutter visible under the west cross.
    const a=d-w,b=d+w,l=1.36*s,h=(s>0||d===250.76?2.64:2.076)*s;
    if(d===250.76){
      // Pale ends of the bay rows straddle a single crossed box.
      const paint=roadBrush(surface,buf('plain',x,z),lin('#cec9b3'));
      for(const f of [a-.12,b+.12])paint(f,-2.66,f,-1.15);
    }
    for(const t of [l,h])line(a,t,b,t);
    for(const f of [a,b])line(f,l,f,h);
    if(d===93.2){
      line(a,l,d,h);line(d,h,b,l);
      line(a,h,d,l);line(d,l,b,h);
    }else{
      line(a,h,b,l);line(a,l,b,h);
    }
  }
}

export function spinePosts({box,ground,walls,cyl},r){
  for(const [d,side,w,posts=true] of boxes)if(posts)for(const t of [-1,1]){
    const [a,b,u,v]=at(r,d+t*(w-.36)),o=2.52*side;
    const x=a-v*o,z=b+u*o,y=ground(x,z),ink='#2d2b29',gold='#dea427';
    box('plain',x,y+.067,z,.342,.17,.338,ink,.24);
    box('metal',x,y+.132,z,.352,.09,.115,gold,.24);
    cyl('metal',x,y+.227,z,.084,.094,gold,10);
    for(let j=0;j<4;j++)cyl('metal',x,y+.32+j*.151,z,.05,.153,j%2?ink:gold,10);
    cyl('metal',x,y+.912,z,.061,.028,ink,10);
    walls.push([x-.107,z,x+.107,z]);
  }
}
