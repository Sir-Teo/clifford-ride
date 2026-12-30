// Edge 2 of OSM 1427830805. Baidu's 4 November 2019 car passes beneath
// bridge 3. The south turn into the car park stays under the deck.
const north=[259.2,-828.4],south=[261.4,-628.7];
const wallX=z=>259.2+(z+828.4)*2.2/199.7;
const edge=z=>[wallX(z),z];
export const courtSeam=z=>wallX(z)+.09;
const slot=[edge(-754),[300,-754],[300,-740],edge(-740)];
const turn=[[291,-740],[291,-736],[281,-736],[281,-740]];
const court=[...slot.slice(0,3),...turn,slot[3]];
export const westLine=[north,...court,south];
const match=([x,z,u,v])=>x===north[0]&&z===north[1]&&u===south[0]&&v===south[1];

export function westRing(p,roof=false){
  return p.length>=4&&match([...p[2],...p[3]])?
    [...p.slice(0,3),...(roof?slot:court),...p.slice(3)]:p;
}

export function openWest(walls){
  const i=walls.findIndex(match);
  if(i>=0)walls.splice(i,1,...westLine.slice(1).map((b,j)=>[...westLine[j],...b]));
}

// West fashion stair at the north end of the same frontage. The flight
// rises with the existing crossfall. Keep foot contact smooth over the treads.
export const fashionStair={x:253.24,z:-793.2,count:12,run:.34,rise:.114,half:4.34};
// Low kerb beside the striped north shops. Ease back to the existing
// drive heights at the skew façade and the pedestrian square.
export const northKerb=x=>.082*Math.max(0,Math.min(1,(x-260.5)/1.5,(290-x)/2));
export function westCourtLift(x,z){
  if(z< -784){
    const s=fashionStair;
    if(x>=251&&x<=254.2&&Math.abs(z-s.z)<=8.2&&Math.abs(z-s.z)>s.half)return .082;
    if(x<241||x>259.7||Math.abs(z-s.z)>s.half||x>259.2+(z+828.4)*2.2/199.7)return 0;
    return .082+s.rise*Math.max(0,Math.min(s.count,(x-s.x)/s.run+.5));
  }
  if(x<240.97||x>300||z< -755.8||z> -736)return 0;
  if(x<courtSeam(z)){
    const d=Math.abs(z+747);
    if(d>8.8)return 0;
    const kerb=8.2-Math.sqrt(4.7**2-Math.max(0,245.67-x)**2);
    if(d<=kerb)return .155;
    return d<kerb+.18 ? .255 : .082;
  }
  const inCourt=z>=-754&&z<=-740||x>=281&&x<=291&&z> -740;
  if(inCourt&&z<=-750.5)return .155+northKerb(x);
  return inCourt ? .155 : 0;
}
