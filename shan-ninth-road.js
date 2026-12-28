// 山泉居九街. Register each of the two mouths separately to its own path.
// The camera track drifts relative to the building ends around this bend.
import {at} from './road-surface.js';
import {streetCastings} from './shan-forks.js';
import {roadBrush} from './road-brush.js';
import {paintRect} from './road-markings.js';

export const ninthLids=[
  [63.46,-1.19],[80.75,-.95],[97.91,-1.04],
  [116.61,-1.18],[118.92,.41],[121.38,-.79]
];
export const ninthGrates=[
  [71.58,-1],[74.26,1],[96.23,1],[98.03,-1],[122.7,-1]
].flatMap(([d,side])=>[-.46,.46].map(u=>[d+u,2.435*side]));
const mouths=[[92.88,-1],[120.38,1]];

// Three nested plates leave a narrow dark reveal under the lip. Each
// one is cut to the road triangles before the lifting slots are inset.
function hatch(b,surface,lin,d,o){
  function plate(h,w,colour,y,u=0,v=0){
    const first=b.nv,tint=lin(colour).map(k=>Math.round(k*32768));
    paintRect(b,surface,d+u-h,d+u+h,o+v-w,o+v+w);
    for(let i=first;i<b.nv;i++){
      b.P[i*3+1]+=y;
      b.C.set(tint,i*4);
    }
  }
  plate(.516,.366,'#827e76',0);
  plate(.475,.325,'#403f3e',.002);
  plate(.449,.302,'#696660',.004);
  for(const s of [-1,1])plate(.021,.053,'#302f2f',.006,s*.385);
}

export function ninthRoad(r,surface,buf,lin){
  streetCastings(r,surface,buf,ninthGrates,ninthLids);
  const b=buf('plain',-1191,349);
  hatch(b,surface,lin,98.32,1.75);
  hatch(b,surface,lin,120.18,1.05);
  const line=roadBrush(surface,b,lin('#e0ac39'));
  for(const [d,s] of mouths){
    const a=d-2.34,c=d+2.34,l=1.56*s,h=2.67*s;
    for(const o of [l,h])line(a,o,c,o);
    for(const x of [a,c])line(x,l,x,h);
    line(a,h,d,l);
    line(d,l,c,h);
    line(a,l,d,h);
    line(d,h,c,l);
  }
}

// Pairs and short linked groups on the shoulders in the 2024 ride.
// Leave the middle open into the earlier stainless posts and place
// each plinth separately so the uphill end cannot float.
export function ninthStops({walls,ground,box},r){
  for(const [d,side] of mouths)for(const end of [-1,1]){
    const count=end===side?3:2;
    const [a,b,tx,tz]=at(r,d+end*2.26),angle=Math.atan2(tx,tz);
    let first;
    for(let i=0;i<count;i++){
      const offset=(2.59+i*.52)*side;
      const x=a-tz*offset,z=b+tx*offset,y=ground(x,z);
      const yellow='#efb229',dark='#292829';
      box('plain',x,y+.064,z,.41,.126,.39,'#393736',angle);
      for(let j=0;j<4;j++)
        box('metal',x,y+.19+j*.132,z,.354,.132,.338,j%2?yellow:dark,angle);
      if(!i)first=[x,z,y];
      if(i===count-1){
        const [X,Z,Y]=first;
        walls.push([X+side*tz*.204,Z-side*tx*.204,x-side*tz*.204,z+side*tx*.204]);
        box('metal',(X+x)/2,(y+Y)/2+.496,(Z+z)/2,i*.52,.048,.049,dark,angle);
      }
    }
  }
}
