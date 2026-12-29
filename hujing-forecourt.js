import {clippedHedge} from './street-hedge.js';
// Forecourt at the western end of 湖景二十六街. The three breaks
// in the kerb lead to the street, the shelter and the stepped doors.
const left=z=>Math.max(-97.8,-87.75-.73*(z-115),-97.8+.91*(z-129));
const pads=[
  [115,138.6,left,-81.85,.084,'#c4c2bb'],
  [115,143,-81.85,-80.28,.14,'#d4c5b2'],
  [123.1,130.4,-80.28,-69.91,.14,'#d3b69b'],
  [116,123.1,-74.18,-69.91,.11,'#d6c4b0'],
  [130.4,143,-74.18,-69.91,.11,'#d6c4b0'],
  [138.6,143,-85.8,-81.85,.084,'#c4c2bb']
];
const start=(a,z)=>typeof a==='number'?a:a(z);
function lift(h,x,z){
  if(h===.084)return h+Math.min(.091,Math.max(0,(left(z)+2-x)*.046));
  return h===.14?Math.min(.14,.11+(-69.91-x)*.015):h;
}

export function shopPaving(x,z){
  if(x< -98||x> -69.91||z<115||z>143)return 0;
  for(const [t,b,l,r,h] of pads)if(x<=r&&z>=t&&z<=b&&x>=start(l,z))return lift(h,x,z);
  return 0;
}

export function shopForecourt({ground,buf,lin}){
  for(const [t,b,l,r,h,color] of pads){
    const mesh=buf(h===.084?'kerb':'pave',-81,127);
    const n=Math.ceil((r-start(l,(t+b)/2))/2),m=Math.ceil((b-t)/1.6),c=lin(color);
    const point=(i,j)=>{
      const z=t+(b-t)*j/m,a=start(l,z),x=a+(r-a)*i/n;
      return [x,ground(x,z)+lift(h,x,z),z];
    };
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const p=[point(i,j),point(i,j+1),point(i+1,j+1),point(i+1,j)];
      mesh.quad(...p,[0,1,0],p.map(([x,,z])=>[x*.28,z*.28]),c);
    }
  }
  for(const [x,z,w,d,h,c] of [
    [-77.2,120.9,5.86,3.72,.67,'#ed6f8e'],[-77.2,133.45,5.86,4.7,.56,'#718c35'],
    [-78.9,139.56,2.18,5.7,.51,'#719137'],[-76.12,141.72,3.52,1.27,.51,'#7f9b42'],
    [-63.6,117.82,7.4,2.08,.72,'#588337'],[-55,117.82,6.7,2.08,.65,'#638942']
  ]){
    clippedHedge({ground,buf},()=>z,x-w/2,x+w/2,d,h,lin(c),-.16,true);
  }
  const line=buf('kerb',-81.85,127),rim=lin('#d8d2c2');
  for(let i=0;i<18;i++){
    const side=(i,h)=>{
      const z=115+28*i/18;
      return [-81.85,ground(-81.85,z)+h,z];
    };
    line.quad(side(i,-.04),side(i,.14),side(i+1,.14),side(i+1,-.04),
      [-1,0,0],[[0,0],[0,.12],[1,.12],[1,0]],rim);
  }
}

const shade=[[-76.93,120],[-77.38,132.62],[-79.15,137.62],[-58.35,117.93]];
const paint=[[.93,.93,.91],[.48,.54,.59],[.82,.84,.82],[.68,.66,.63],[.96,.96,.93],[.053,.068,.103]];
export function shopVerge(items){
  // Reuse the trunks and low shrubs from the grass triangle. Leave
  // the approach clear of the parked cars and both sides of the shelter.
  let j=0;
  for(const t of items){
    if(t.z<114||t.z>139||t.x< -97||t.x> -53)continue;
    if(t.k===2&&t.x> -68){t.z=117.41;t.c=[.52,.86,.42];continue}
    if(t.x> -82)continue;
    if(t.k===0||t.k===1){
      const spot=shade[j++];
      if(spot){[t.x,t.z]=spot;t.s=Math.min(t.s,.94)}
    }else if(t.k===2){
      t.x=-79.23+(t.z%3)*1.53;
      t.z=t.z<125?119.5:134.2;
      t.c=t.z<125?[1.1,.28,.31]:[.58,.91,.43];
    }
  }
  for(const [x,z] of [[-80.73,117.21],[-79.07,139.63],[-51.18,117.39]])
    items.push({x,z,k:0,s:.83,stretch:1.13,c:[.78,.92,.67],azimuth:x});
  for(let i=0;i<paint.length;i++)items.push({
    x:-85.35+(i%3)*.18,z:118.7+i*2.8+(i>=3?2.8:0),k:4,
    s:(i===1||i===4?-1:1)*Math.PI/2+.03*(i-2),c:paint[i],parkModel:[1,5,0,3,2,4][i]
  });
}
