// Two lawns on the western side of the bend from 绿怡东路 to 绿怡南路.
// Registration, photographs and the limits of this fit are in docs/luyi-first-east.md.
import {cuiyiHydrant} from './cuiyi-east.js';
import {southRow} from './luyi-east-parking.js';
import {meadowsSign} from './sixteen-sign.js';
import {speed20} from './aqu-corner.js';

export const eastPlate=[105.07,75.46],southPlate=[99.31,80.36];
export function firstBend(roads){
  const r=roads[585];
  return r?.i===585&&r.n==='绿怡一街'&&r.p.at(-1)?.join()==='106.1,48.5'&&southRow(roads);
}

// Source positions in decimetres, after the north planting row follows
// First Street. Keep the same number of trees and shrubs. Use fan crowns
// for the small palms in front of the tiled walls. The two larger trees
// stand in front of the screened gaps between the pairs.
const trees=[
  [936,313,95.29,28.36,1.097],[969,423,97.17,40.3,1.31,1],
  [961,521,99.59,56.47,1.17,1],[1000,537,97.71,54.37,1.38,1],
  [1017,610,97.83,64.17,1.03],[1033,679,98.12,70.25,1.27,1],
  [1049,750,99.96,74.11,1.48,1],[996,752,97.16,75.18,1.19,1],
  [981,816,96.18,37.81,1.12,1],[1037,816,95.55,32.18,.901]
];
const low=[
  [952,456,95.51,44.37],[974,456,96.8,44.22],[967,456,98.11,43.84],[961,435,98.3,42.51],
  [936,528,96.24,53.91],[958,527,96.46,55.32],[977,526,97.31,56.42],[998,525,98.45,57.63],
  [987,528,96.43,58.93],[991,547,97.64,59.24],[1006,612,98.49,60.84],[1010,630,97.49,62.57],
  [1015,651,96.4,63.36],[1020,670,97.26,65.29],[1025,693,98.16,66.54],[1030,715,97.85,68.48],
  [1035,736,96.44,69.53],[1040,759,96.52,71.89],[1049,799,96.07,74.96],[1054,819,96.97,76.59],
  [946,805,94.98,79.88],[970,805,95.54,31.09],[989,805,95.83,33.53],
  [1012,805,95.11,34.38],[1031,805,96.21,35.18],[1054,805,95.77,36.35],[1075,805,96.89,36.99]
];
export function bendPlant(t){
  const {k,x,z}=t;
  if(x<93.5||x>107.6||z<28||z>82)return false;
  if(k===4){
    if(t.s!==.23||!(x===105.8&&z===62.7||x===107.2&&z===68.8))return false;
    t.parkModel=0;
    t.c=z<66?[.49,.461,.441]:[.018,.019,.023];
    t.samplePaint=1;
    return true;
  }
  if(k!==0&&k!==2)return false;
  const a=Math.round(10*x),b=Math.round(10*z);
  const p=(k===0?trees:low).find(([u,v])=>u===a&&v===b);
  if(!p)return false;
  t.x=p[2];t.z=p[3];
  if(k===0){
    t.s=p[4];
    if(p[5]){
      t.k=1;t.fanBed=true;
      t.crownPose={stretch:1.266+.107*Math.cos(t.x*2),azimuth:t.z};
    }
    else t.crown=1;
  }else{
    t.s=.932;
    t.bendShrub=true;
  }
  return true;
}

// The corner supports separate speed discs for each street, with the
// green names set farther back in the grass. Both backs are plain.
function limit(W,x,z,yaw){
  const s=Math.sin(yaw),c=Math.cos(yaw),y=W.ground(x,z)+2.065;
  W.cyl('metal',x,y-2.19,z,.043,2.414,'#222927',10);
  W.solid(x,z,.108,.108);
  W.sign?.('',x+.064*s,y,z+.064*c,yaw,.66,.66,{draw:speed20,streetPlate:true,pixelsPerMetre:190});
  const mesh=W.buf('metal',x,z),point=(u,h)=>mesh.v(x+.052*s+c*u,y+h,z+.052*c-s*u,-s,0,-c,0,0,.314,.344,.33);
  const centre=point(0,0);
  for(let i=0;i<=20;i++){
    const angle=i*Math.PI/10;
    const k=point(.33*Math.cos(angle),.33*Math.sin(angle));
    if(i)mesh.tri(centre,k,k-1);
  }
  for(const h of [-.162,.162])
    W.box('metal',x,y+h,z,.451,.041,.052,'#727775',yaw);
}

export function firstLawn(W){
  if(!firstBend(W.roads))return;
  const {ground,box}=W;
  meadowsSign(W,eastPlate,1.79,'绿怡东路','MEADOWS EAST');
  meadowsSign(W,southPlate,-.066,'绿怡南路','MEADOWS SOUTH');
  limit(W,105.77,77.88,-2.907);
  limit(W,101.28,80.19,1.582);
  cuiyiHydrant(W,106.22,80.89);
  // Three iron covers across the hydrant approach and one around
  // the bend before the East Road zebra. The two roads share a grade.
  const deck=W.roadY(W.roads[4].c)+.012;
  for(const [x,z] of [[105.85,86.27],[107.13,86.14],[109.49,85.88],[111.08,84.1]]){
    const p=(u,v)=>[x+u,ground(x+u,z+v)+deck,z+v];
    W.buf('laneIron',x,z).quad(p(-.43,-.43),p(-.43,.43),p(.43,.43),p(.43,-.43),
      [0,1,0],[[0,0],[0,1],[1,1],[1,0]],[.83,.83,.8]);
  }
  // The amber blind ends against a white pier. A lower return meets
  // the tiled room on 496. Keep the eave clear of the covered walk.
  const y=ground(94.91,78.9);
  box('plain',94.921,y-.14,76.46,.214,1.408,4.879,'#eae8de');
  box('plain',94.921,y+1.26,76.46,.256,.086,4.879,'#c7c6bb');
  box('plain',94.921,y-.142,78.847,.327,3.23,.33,'#f1efe3');
  box('metal',94.918,y+2.944,76.47,.145,.187,4.784,'#674d37');
  box('plain',91.41,y+3.077,76.421,6.966,.118,4.9,'#9d7855');
  // East return of the woven blind on 496. The upper edge sits in
  // the eave shadow. Use one outward face per strip behind the posts.
  for(const z of [74.09,76.4,78.68])
    box('metal',94.946,y+1.326,z,.114,1.689,.095,'#593724');
  const screen=W.buf('metal',94.93,76.4);
  for(let i=0;i<36;i++){
    const z=74.08+.128*i,t=z+.128;
    screen.quad([94.93,y+1.31,z],[94.93,y+2.97,z],[94.93,y+2.97,t],[94.93,y+1.31,t],
      [1,0,0],[[0,0],[0,1],[1,1],[1,0]],i%2?[.194,.091,.036]:[.143,.061,.022],undefined,[1,.44,.44,1]);
  }
  W.solid(94.921,76.46,.214,4.879);
  // A narrow clipped return at road 4. Leave the open lawn between
  // the two bands of planting and the gap at the last garden door.
  for(let j=0;j<5;j++){
    const x=95.25+1.135*j,z=81.68;
    box('hedge',x,ground(x,z)-.098,z,1.147,.727,.706,'#7a964a');
  }
  for(const [x,z,w,d,a] of [
    [95.15,39.81,5.86,1.427,Math.PI/2],[96.01,42.98,2.91,1.83,-.155],
    [97.45,42.73,1.78,1.228,1.01],[95.53,34.89,3.7,1.258,1.558],
    [96.09,56.44,4.12,1.51,1.58],[96.55,61.36,6.86,2.04,1.57],
    [96.47,67.75,6.21,1.773,1.55],[96.31,73.19,4.829,1.53,1.58]
  ])box('hedge',x,ground(x,z)-.13,z,w,.749,d,'#6d874e',a);
}
