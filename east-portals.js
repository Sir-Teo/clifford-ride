// The two gates south of 第十九街 in the May 2017 traverse.
// The shop on the north side now has a separate plan in funing-mart.js.
// Geometry and placement estimates are in docs/east-portals.md.
import {twentiethGate} from './east-twentieth-gate.js';

const white='#f3f2ed',stone='#d6d5ce',lead='#6a7071',dark='#434744';
const uv=[[0,0],[1,0],[1,1],[0,1]];

// Keep the fleet and its order. Continue the west-side row south
// beyond Twentieth Street instead of parking through the open gate.
export function portalParking(t){
  if(t.x!==854.9||t.k!==4)return;
  if(t.z===99.6||t.z===105.8||t.z===112){
    t.x=855.1;t.z=t.z===99.6?143:t.z===105.8?149.2:155.4;
  }
}

export function eastPortalBlocked({k,x,z}){
  if(k>2)return false;
  return x>847&&x<869.2&&z>96&&z<111.4;
}

// 福临路. The old sliding screen is drawn back to leave the mapped
// road open. Keep the columns outside the full 8.5 m carriageway.
function gateway({ground,box,solid,buf,lin}){
  const x=858.14,z=104.1,y=ground(x,z);
  const piece=(u,v,t,w,h,d,c,m='white',slope=0)=>
    box(m,x+u,y+v,z+t,w,h,d,c,0,0,slope);
  piece(0,4.36,0,10.9,.32,5.04,stone);
  piece(0,4.30,0,9.98,.08,4.91,'#777066');
  for(const a of [-1,1]){
    const B=buf('plain',x,z);
    B.quad([x-5.36,y+4.67,z+a*2.49],[x+5.36,y+4.67,z+a*2.49],
      [x+.024,y+6.35,z+a*2.49],[x-.024,y+6.35,z+a*2.49],[0,0,a],uv,lin(white));
    piece(a*2.745,5.45,0,5.81,.163,5.56,lead,'metal',-a*.305);
    piece(a*2.74,5.37,0,5.75,.112,5.46,white,'white',-a*.305);
    piece(0,4.53,a*2.57,11.03,.125,.15,white);
    piece(a*7.28,3.93,0,5.13,.31,4.67,stone);
    piece(a*7.28,4.21,0,5.35,.12,4.96,white);
    piece(a*7.28,4.33,0,5.37,.073,4.99,lead,'metal');
    for(const u of [4.92,9.28]){
      const h=u===4.92?4.36:3.95;
      piece(a*u,-.24,0,.87,h+.24,4.35,white);
      piece(a*u,-.25,0,1.02,.91,4.47,'#c5c4bd');
      piece(a*u,h-.3,0,1.06,.24,4.48,stone);
      solid(x+a*u,z,1.02,4.47);
    }
    piece(a*7.11,-.25,0,3.58,1.09,3.81,white);
    piece(a*7.11,.84,0,3.63,.125,4.03,stone);
    solid(x+a*7.11,z,3.58,3.81);
    for(const side of [-1,1]){
      for(let j=0;j<13;j++)piece(a*(5.5+j*.27),.96,1.82*side,.057,3,.082,dark,'metal');
      for(const v of [1.18,3.64])piece(a*7.11,v,1.82*side,3.59,.083,.084,dark,'metal');
    }
    // Retracted leaves, running out behind the rear jambs.
    for(let j=0;j<17;j++)piece(a*(4.46+j*.189),.31,2.31,.079,2.97,.102,'#59605f','metal');
    for(const v of [.39,.98,2.88,3.18])piece(a*5.97,v,2.31,3.18,.086,.11,lead,'metal');
    piece(a*10.74,-.8,.41,2,4.53,1.96,stone);
    piece(a*10.74,3.69,.41,2.21,.154,2.13,white);
    solid(x+a*10.74,z+.41,2,1.96);
    for(const u of [6.89,9.7]){
      const X=x+a*u;
      box('hedge',X,ground(X,z-3.91)-.32,z-3.91,2.75,1.28,2.66,[.75,.89,.56]);
    }
  }
}

export function eastPortals(site){
  if(site.roads[4]?.p[6]?.join()!=='858.1,82.6'||site.roads[4].p[7]?.join()!=='1169.8,81.6')return;
  gateway(site);
  twentiethGate(site);
}
