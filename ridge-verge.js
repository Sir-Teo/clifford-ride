// The bright courts in the aerial are cut out of much denser woodland.
// Reuse the displaced crowns at the margins and along the sheltered
// west bank. The third field limits spread beside the porticoes and wings.
import {roundCourt} from './ridge-court-plan.js';

const palms=[roundCourt,[728.1,289.7,.75],[743.1,289.7,.82],[706.9,290,.75],
  [707,295.2,.79],[691.5,272.5],[692.8,282.2,.73],[756,287],[716,275],
  [715,219],[754,222],[681.6,226],[661,241]];
const trees=[
  [648,236],[649,226],[651,220],[653,216],[663,207],[669,205],[675,205],[681,205],
  [687,209],[690,217],[686,227],[681,233],[674,239],[657,241],[667,245],
  [665,266],[665.5,273,.95],[656.5,264.5,.95],[643.5,285,.95],[643,268],
  [665,296],[672,297],[681,293.5],[690,269,.55],[693,276.5],[708,271.5,.95],
  [717,270.5,.79],[714.5,279],[705,277.5,.96],[711,294],[688.5,295,.95],
  [690,304],[711,308],[723,310],[726,315],[754,294],[766,286],[775.5,285.5],
  [786,282.5,.63],[792.5,273,.95],[793,265],[793,257],[792.5,250,.95],[777,242],
  [767,243],[759.5,242],[754,230],[753,214],[745,205],[732,204],[720,205],
  [713,228],[714,236.5],[707,240],[697,241]
];
const shrubs=[];
for(const [x,z,dx,dz,n] of [[710,296.3,1.48,0,10],[687.6,293.5,1.31,0,6],
  [752.3,226,0,1.42,9],[658,294,1.54,0,7],[716.49,227.1,0,1.42,9]])
  for(let i=0;i<n;i++)shrubs.push([x+dx*i,z+dz*i,.81]);

export function ridgeVerge(items,clear){
  // Move the trees and shrubs that once grew through the court
  // towards the nearest wooded margins. Preserve item order.
  for(const t of items)if(t.k<3&&t.x>=803&&t.x<=826&&t.z>=207&&t.z<=246){
    if(t.z<211)t.z-=6;
    else if(t.z>243)t.z+=2;
    else if(t.x<810)t.x-=6;
    else if(t.x<818)t.z=249.5;
    else t.x+=t.x<824?8:3;
  }
  const groups=[[],[],[]];
  for(const t of items)if(t.k<3&&clear(t.x,t.z))groups[t.k].push(t);
  for(const [k,slots] of [trees,palms,shrubs].entries()){
    // Match each spot to its nearest unused item. Only the temporary
    // lists change order, keeping seeded rotations elsewhere unaltered.
    const pending=groups[k];
    for(const [x,z,limit=1.12] of slots){
      if(!pending.length)break;
      const d=t=>(t.x-x)**2+(t.z-z)**2;
      const t=pending.reduce((a,b)=>d(a)<d(b)?a:b);
      pending.splice(pending.indexOf(t),1);
      t.x=x;t.z=z;t.s=Math.min(t.s,limit);
    }
  }
}
