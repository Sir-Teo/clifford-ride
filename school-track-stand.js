// The long sides of the oval have different seating. This is the bank
// over the 学院路 garage ramps. Heights are relative to the red track.
export const lip=257.225,depth=.7,tiers=5,rise=.37,base=.02;
// Begin a half step ahead of the seats, leaving the top tread deep
// enough to turn beside the guard without dipping down a step.
export const stairFront=lip+depth/2;
// Keep the display low over the canopy as in the later school film
// while lining up the board centre in both balcony photographs.
export const display={x:252.91,z:-491.5,bottom:4.08,height:5.42};
// The northern bank ends with its aisle: in December 2022 the front below
// stands back from the road north of it, with nothing above the parapet.
export const westBanks=[[-525.2,-496,-524],[-487,-433,-462]].map(([a,b,stairs],i)=>{
  const side=i?1:-1,booth=-491.5+side*6.75;
  const start=i?booth+2.25:a,end=i?b:booth-2.25;
  const edge=i?end:start,outer=edge-side*1.2;
  const seats=[[i?start:start+2.2,stairs-1],[stairs+1,i?end-2.2:end]].filter(([n,s])=>s>n);
  return {x:255.35,z:(a+b)/2,w:3.75,d:b-a,stairs,side,booth,start,end,edge,outer,seats};
});

const unit=u=>Math.max(0,Math.min(1,u));
export function bankAt(x,z){
  if(x<253.45||x>lip+1.7)return;
  const bank=westBanks[z< -491.5?0:1];
  if(z>=bank.start&&z<=bank.end)return bank;
}

export function standHeight(x,z,bank){
  // Interpolate through tread centres. The two half steps line up
  // with one seating row. Ease across the joint at the end of each row.
  const t=(lip-x)/depth;
  const stair=rise*Math.max(0,Math.min(tiers,t+.75))-.035+(base+.035)*unit((t+1.05)/1.2);
  const row=t<0?-.035:base+rise*Math.min(tiers,Math.floor(t)+1);
  const gap=Math.min(Math.abs(z-bank.stairs),Math.abs(z-bank.outer));
  // Up to 0.755 m from the centre the walker's feet still clear every
  // riser. Start blending only past that point, even on a diagonal.
  return row+(stair-row)*unit((1.255-gap)/.5);
}

export function standLook(x,z,h){
  if(!bankAt(x,z))return 0;
  const s=Math.sin(h);
  const ramp=unit((x-253.76)/1.56);
  return -s*unit((lip+1.7-x)/2.5)*(s>0?.126+.159*ramp:.23*ramp);
}
