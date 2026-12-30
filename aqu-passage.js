import {paveCourt} from './court-paving.js';
import {SphereGeometry} from './lib/three.module.min.js';

// 13S, west of the first long row on the east side. See ac-unmatched.md.
// Fit the camera-facing entrance to the continuous opening between roofs.
const x=1066.84,a=-83.941,b=-48.575;
export function aquPassageLift(u,z){
  return u>=x-.86&&u<=x+.86&&z>=a&&z<=b ? .209 : 0;
}

export function passageVerge(items){
  const tree=items.find(t=>t.k===0&&t.x===1066.3&&t.z===-49.5);
  if(tree)tree.x=1063.47;
  // Clipped planting at the mouth with low tufts along the west wall.
  for(const s of [-1,1])for(let j=0;j<12;j++){
    const u=x+s*(1.47+.13*Math.sin(j*7)),z=-49.22-j*.74;
    items.push({x:u,z,k:2,s:.52+.1*Math.cos(j),azimuth:j*2.1,stretch:1.12,
      c:[.79,.92,.68],fuxiang:true});
  }
}

export function aquPassage(W){
  const {ground,buf,lin,put,at,cyl,solid,canopyLamps}=W;
  const u=1064.75,z=-58.54,y=ground(u,z);
  cyl('plain',u,y-.05,z,.049,2.49,'#364037',7);
  cyl('plain',u,y+2.39,z,.054,.11,'#465147',8,.137);
  put('white',new SphereGeometry(.181,8,5),at(u,y+2.64,z),'#fff5df');
  canopyLamps.push({x:u,z,h:2.64});
  solid(u,z,.12,.12);
  const p=buf('pave',x,-66),stone=lin('#bdb7a9'),edge=lin('#ded2b8');
  // Close each outer edge at the actual cuts in the sloping surface.
  for(const [l,r,c] of [[-.86,-.76,edge],[-.76,.76,stone],[.76,.86,edge]])
    paveCourt(W,[[x+l,a],[x+l,b],[x+r,b],[x+r,a]],.209,c,.61,p);
  const atEdge=(u,z)=>[x+u,ground(x+u,z)+.209,z];
  const down=([X,Y,Z])=>[X,Y-.25,Z];
  function skirt(A,B,n){
    const q=[A,B,down(B),down(A)];
    p.quad(...q,n,q.map(([X,Y,Z])=>[(X+Z)*.61,Y*.61]),stone);
  }
  for(const s of [-1,1]){
    const z=s<0?a:b,u=.86*s;
    skirt(atEdge(u,z),atEdge(-u,z),[0,0,s]);
    // Grid lines at z=-76,-64,-52 and diagonals x+z=982+12k.
    let v=a;
    for(const end of [982-x-u,-76,994-x-u,-64,1006-x-u,-52,1018-x-u,b]){
      if(end<=v||end>b)continue;
      skirt(atEdge(u,v),atEdge(u,end),[s,0,0]);
      v=end;
    }
  }
}
