// On a sloping site, entrances either open straight onto a street or
// into one of the shared paths running between the four-flat blocks.
import {pathEnd} from './college-front-plan.js';
import {equGateLift} from './equ-twenty-two.js';
import {eastCourtLift} from './equ-east-court.js';
import {cuihuDoors} from './equ-wings.js';
import {rowDoors} from './equ-row.js';
import {cuihuTDoor} from './equ-t.js';
import {equPoint} from './equ-site.js';
import {seg,spatialHash} from './navigation.js';

function kerb(road,x,z){
  let best=Infinity,end;
  for(let j=1;j<road.p.length;j++){
    const [d,X,Z]=seg(x,z,road.p[j-1],road.p[j]);
    if(d>=best)continue;
    best=d;
    // The kerb of 绿怡南路 stands three metres farther out here.
    const end4=road.i===4&&pathEnd(x),f=end4?(end4-Z)/(z-Z):(road.w*.5+(road.s?2.1:.12))/d;
    end=[X+(x-X)*f,Z+(z-Z)*f];
  }
  return end;
}

// We keep the risers near the doorstep. Further out, the paving
// follows the natural slope so the access meets the footway flush.
export function equPaths(sites,ground,roads){
  const walks=[],index=spatialHash(6);
  function add(s,a,b,half,y,road){
    const [x,z]=a,dx=b[0]-x,dz=b[1]-z,length=Math.hypot(dx,dz);
    if(length<.1)return;
    const tx=dx/length,tz=dz/length;
    const point=(u,v=0)=>[x+tx*u-tz*v,z+tz*u+tx*v];
    const level=(u,v=0)=>ground(...point(u,v))+.072;
    const start=y===undefined?0:Math.min(.63,length*.15);
    let end=start,n=0;
    if(y!==undefined){
      // Follow the changing ground at the stair foot as the run grows.
      for(let j=0;j<8;j++){
        n=Math.max(1,Math.ceil((y-level(end))/.169));
        end=Math.min(start+n*.292,length-.24);
      }
    }
    const rise=n?(y-level(end))/n:0;
    function height(u,v=0){
      if(n&&u<=end)return y-rise*n*Math.max(0,(u-start)/(end-start));
      const join=n?Math.min(1,(u-end)/.5):1;
      return level(u,v*join);
    }
    const walk={site:s.index,a,b,road,tx,tz,half,length,start,end,n,y,rise,point,height};
    walks.push(walk);
    const extra=half+1.5;
    index.put(Math.min(x,b[0])-extra,Math.min(z,b[1])-extra,
      Math.max(x,b[0])+extra,Math.max(z,b[1])+extra,walk);
  }
  for(const s of sites){
    if(s.side){
      for(const {u,v,base} of rowDoors(s,ground)){
        const p=equPoint(s,u,v);
        add(s,p,kerb(roads[s.road],...p),s.k==='V'?.658:.91,base,s.road);
      }
    }else if(s.k==='T'){
      const {x,z}=cuihuTDoor(s),id=s.road[1];
      // The first two tilted blocks face a green forecourt inside
      // the elbow of 豪景西路. Turn only after clearing the balconies.
      if(id===620){
        // The garden ends at a retaining wall over the lake road. Walk
        // round the east side of the block to the back street. The last
        // block of the west row joins its neighbour's walk.
        const end=s.x>395&&s.x<415,w=end?-9.05:9.05,p=equPoint(s,0,13.2),q=equPoint(s,w,13.2);
        add(s,[x,z],p,.9,s.base);
        add(s,p,q,.76);
        if(!end)add(s,q,kerb(roads[s.road[0]],...equPoint(s,w,-12)),.76,undefined,s.road[0]);
        continue;
      }
      const p=equPoint(s,0,13.74),q=kerb(roads[id],...p);
      add(s,[x,z],p,.914,s.base);
      add(s,p,q,.914,undefined,id);
    }else{
      for(const door of cuihuDoors(s)){
        const {side,v,x,z,y}=door;
        const other=sites.find(t=>t.tag===s.tag&&t!==s&&side*(t.x-s.x)>0&&
          Math.abs(t.x-s.x)<(s.w+t.w)/2+6);
        const edge=s.x+side*s.w/2;
        const mid=other?(edge+other.x-side*other.w/2)/2:edge+side*1.38;
        const u=(mid-s.x)/Math.cos(s.a);
        const [X,Z]=equPoint(s,u,v);
        add(s,[x,z],[X-side*.67,Z],.81,y);
        // Keep both spurs. Only the west wing lays a shared passage.
        if(!other||side>0){
          // The east end of 20th and 23rd stops at the back lane.
          // Follow the outside wall before turning towards the road.
          const ends=s.road.map((i,j)=>{
            const r=roads[i],q=kerb(r,X,Z);
            if(Math.abs(q[0]-X)<=1)return q;
            const corner=equPoint(s,u,(j?1:-1)*(s.d/2+1.47));
            add(s,corner,kerb(r,...corner),.76,undefined,i);
            return corner;
          });
          add(s,ends[0],ends[1],.76);
        }
      }
    }
  }
  function lift(x,z){
    let h=eastCourtLift(x,z)||equGateLift(x,z);
    for(const {a,tx,tz,length,half,height} of index.get(x,z)){
      const X=x-a[0],Z=z-a[1],u=X*tx+Z*tz,v=Z*tx-X*tz;
      if(u>=-.001&&u<=length+.001&&Math.abs(v)<=half+.001)
        h=Math.max(h,height(u,v)-ground(x,z));
    }
    return h;
  }
  const clear=(x,z,r)=>index.get(x,z).every(w=>seg(x,z,w.a,w.b)[0]>w.half+r);
  return {walks,lift,clear};
}

export function drawEquPaths({buf,lin,ground},paths){
  const stone=lin('#c3b5a4'),side=lin('#999287'),cream=lin('#e0dacb'),cool=lin('#c4c1b9');
  for(const {a,tx,tz,half:h,length,start,end,n,y,rise,point,height,site} of paths.walks){
    const B=buf('pave',...a);
    const vertex=(u,v,Y)=>{const [x,z]=point(u,v);return [x,Y??height(u,v),z]};
    function face(a,b,c,d,normal,col){
      const uv=[a,b,c,d].map(([x,y,z])=>[x*.63,(z+y)*.63]);
      B.quad(a,b,c,d,normal,uv,col);
    }
    function panel(u,v,Y){
      for(const [l,r] of [[-h,-h+.105],[-h+.105,h-.105],[h-.105,h]]){
        face(vertex(u,l,Y),vertex(v,l,Y),vertex(v,r,Y),vertex(u,r,Y),
          [0,1,0],r-l<.12?side:Y===undefined?(site%2?stone:cool):cream);
      }
      for(const t of [-1,1]){
        const a=vertex(u,t*h,Y),b=vertex(v,t*h,Y);
        const foot=([x,y,z])=>[x,Math.min(y-.08,ground(x,z)-.18),z];
        face(a,b,foot(b),foot(a),[-tz*t,0,tx*t],side);
      }
    }
    if(n){
      panel(0,start,y);
      for(let i=0;i<n;i++){
        const u=start+i*(end-start)/n,v=start+(i+1)*(end-start)/n,Y=y-i*rise;
        panel(u,v,Y);
        face(vertex(v,-h,Y),vertex(v,h,Y),vertex(v,h,Y-rise),vertex(v,-h,Y-rise),[tx,0,tz],side);
      }
    }
    const pieces=Math.ceil((length-end)/.79);
    for(let i=0;i<pieces;i++)panel(end+i*(length-end)/pieces,end+(i+1)*(length-end)/pieces);
  }
}
