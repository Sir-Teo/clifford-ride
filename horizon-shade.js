// Along the inside of the bend, a short red-brick walk links 3座 to
// the five steel posts and the angled opening on the west side of 5座.
import {point as p} from './horizon-lime-plan.js';
import {bend,start,end,cuts,near,far,step,bed,stones,dais,terrace} from './horizon-shade-plan.js';
const up=[0,1,0],uv=[[0,0],[1,0],[1,1],[0,1]];

export function shadeWalk({buf,ground}){
  const tile=buf('pave',...bend.point(232,3)),stone=buf('plain',...bend.point(232,3));
  // The ends of each ribbon follow the exact adjoining pavement edges.
  const line=s=>()=>s,at=(i,a=0)=>d=>cuts[i](d)+a;
  const stops=[
    [line(start),line(bend.spans[2].s),line(bend.spans[3].s),at(0,-1.326),at(0)],
    [at(1),line(bend.spans[4].s),at(1,1.326),line(bend.spans[5].s),at(2,-2.18),at(2)],
    [at(3),at(3,2.18),line(bend.spans[6].s),line(end)]
  ];
  const skirt=(a,b,c,d)=>{
    const x=b[0]-a[0],z=b[2]-a[2],l=Math.hypot(x,z);
    stone.quad(a,b,c,d,[z/l,0,-x/l],uv,[.288,.272,.257]);
  };
  for(const row of stops)for(let j=1;j<row.length;j++){
    const A=row[j-1],B=row[j],n=Math.ceil((B(3)-A(3))/.484);
    // Share each transverse row. Keep both heights at the kerb seam
    // and the break in slope where the 5座 ramp meets the walk.
    const section=i=>{
      const row=[];
      for(const d of [near,2.474,2.563,3.046,far]){
        const s=A(d)+(B(d)-A(d))*i/n,[x,z]=bend.point(s,d),y=ground(x,z);
        const add=h=>row.push({v:[x,y+h,z],uv:[s*.667,d*.667],h});
        add(step(s,d));
        if(d===2.474)add(step(s,d+1e-7));
      }
      return row;
    };
    const low=({v:[x,y,z],h})=>[x,y-h-.071,z];
    let a=section(0);
    for(let i=1;i<=n;i++){
      const b=section(i);
      for(const k of [0,2,3,4]){
        const q=[a[k],b[k],b[k+1],a[k+1]];
        (k?tile:stone).quad(...q.map(t=>t.v),up,q.map(t=>t.uv),
          k?[.476,.368,.312]:[.468,.444,.398]);
      }
      skirt(b[0].v,a[0].v,low(a[0]),low(b[0]));
      skirt(a[5].v,b[5].v,low(b[5]),low(a[5]));
      if(a[1].h>.15||b[1].h>.15)skirt(a[1].v,b[1].v,b[2].v,a[2].v);
      a=b;
    }
  }
}

// The blue panel carries a P on both faces and a rising dark band.
// Its small lower text cannot be resolved in the available photographs.
function parkingBoard({ground,box,solid,cyl,buf}){
  const [x,z]=bend.point(221.716,4.208),base=ground(x,z),yaw=.312;
  const white='#eeefeb',navy=[.011,.021,.15],plate=buf('metal',x,z);
  const X=Math.sin(yaw),Z=Math.cos(yaw);
  solid(x,z,.112,.106,yaw);
  cyl('metal',x,base-.095,z,.047,3.282,white,8);
  for(const d of [2.44,3.125])box('metal',x-Z*.172,base+d,z+X*.172,.351,.037,.053,white,yaw);
  box('metal',x-Z*.347,base+2.334,z+X*.347,.568,.912,.047,white,yaw);
  for(const sign of [1,-1]){
    const n=[sign*X,0,sign*Z],point=(u,v,h=.028)=>[x+Z*(u*sign-.347)+n[0]*h,base+v+2.334,z-X*(u*sign-.347)+n[2]*h];
    function rect(l,r,b,t,T=t,c=navy){
      const h=c===navy?.028:.032;
      plate.quad(point(l,b,h),point(r,b,h),point(r,T,h),point(l,t,h),n,uv,c);
    }
    // Swept blue field and pale marks, as seen beneath the tree canopy.
    const band=[.241,.252,.307,.404,.471,.477];
    for(let i=0;i<5;i++)rect(-.267+i*.1068,-.267+(i+1)*.1068,.018,band[i],band[i+1]);
    const pale=[.694,.721,.69];
    for(const u of [-.069,.034,.137])rect(u,u+.062,.151,.209,.209,pale);
    rect(.084,.204,.324,.345,.345,pale);
    rect(-.146,-.088,.376,.834);
    rect(-.087,.028,.778,.834);
    rect(-.087,.028,.552,.607);
    for(let j=0;j<8;j++){
      const edge=(k,r)=>point(.028+r*Math.cos(k),.693+r*Math.sin(k));
      const l=(j-4)*Math.PI/8,r=l+Math.PI/8;
      plate.quad(edge(l,.086),edge(l,.141),edge(r,.141),edge(r,.086),n,uv,navy);
    }
  }
}

function square(W,plants){
  const {buf,box,cyl,solid,V,beam,ground}=W;
  const slate=buf('plain',...p(-12,9)),tile=buf('pave',...p(-12,9));
  const [x,z]=p(0,0),[X,Z]=p(1,0),yaw=Math.atan2(z-Z,X-x);
  const make=(u,v,y,w,h,d,c)=>{
    const [x,z]=p(u,v);
    box('plain',x,y,z,w,h,d,c,yaw);
  };
  const plant=(u,v,k,s,c)=>{
    const [x,z]=p(u,v);
    plants.push({x,z,k,s,c,azimuth:u-v});
  };
  const pad=(l,r,d,D)=>{
    const pt=(u,v,h)=>{
      const [x,z]=p(u,v);
      return [x,ground(x,z)+h,z];
    };
    const xs=Math.ceil((r-l)/1.012),zs=Math.ceil((D-d)/1.012);
    for(let i=0;i<xs;i++)for(let j=0;j<zs;j++){
      const q=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(([a,b])=>[l+(r-l)*a/xs,d+(D-d)*b/zs]);
      tile.quad(...q.map(([u,v])=>pt(u,v,bed)),up,q.map(([u,v])=>[u*.554,v*.554]),[.354,.29,.227]);
      for(const [k,on] of [[0,!j],[1,i===xs-1],[2,j===zs-1],[3,!i]]){
        if(!on)continue;
        const b=q[k],a=q[(k+1)%4],A=pt(...a,bed),B=pt(...b,bed);
        const dx=B[0]-A[0],dz=B[2]-A[2],l=Math.hypot(dx,dz);
        slate.quad(A,B,pt(...b,-.04),pt(...a,-.04),[dz/l,0,-dx/l],uv,[.247,.23,.189]);
      }
    }
  };
  pad(-16.986,-14.8,6.746,12.083);
  pad(-14.8,-6.23,5.926,12.083);
  const platform=(u,v,delta=0)=>{
    const [x,z]=p(u,v);
    return [x,terrace(u)+delta,z];
  };
  for(const [a,b,c,d]of dais){
    const [x,z]=p((a+b)/2,(c+d)/2);
    solid(x,z,b-a,d-c,yaw);
    const q=[[a,c],[b,c],[b,d],[a,d]];
    slate.quad(...q.map(([u,v])=>platform(u,v)),up,uv,[.278,.245,.211]);
    for(let i=0;i<4;i++){
      const r=q[i],l=q[(i+1)%4],A=platform(...l),B=platform(...r);
      const dx=B[0]-A[0],dz=B[2]-A[2],length=Math.hypot(dx,dz);
      const n=[dz/length,0,-dx/length];
      slate.quad(A,B,platform(...r,-.054),platform(...l,-.054),n,uv,[.329,.305,.261]);
      slate.quad(platform(...l,-.054),platform(...r,-.054),platform(...r,-.784),platform(...l,-.784),n,uv,[.235,.201,.159]);
    }
  }
  // Low reddish frame on the front projection and a smaller block
  // beneath the lintel. Its original use is uncertain.
  const base=terrace(-13.061);
  for(const s of [-1,1])make(-13.061+s*.738,8.279,base-.064,.384,1.253,.489,'#884f3a');
  make(-13.061,8.279,base+1.189,1.876,.267,.504,'#965841');
  make(-13.061,7.969,base-.022,.352,.824,.324,'#764536');
  make(-13.061,7.969,base+.802,.517,.065,.457,'#ae765d');
  for(const [x,z]of stones){
    const h=ground(x,z);
    cyl('plain',x,h-.049,z,.277,.154,'#79745d',12);
    cyl('plain',x,h+.103,z,.219,.009,'#caa679',12);
  }
  for(const [u,v,k]of [[-9.285,6.814,1.489],[-8.497,9.52,1.35]]){
    const [x,z]=p(u,v),h=ground(x,z)+bed;
    plant(u,v,0,k);
    solid(x,z,1.497,1.461,yaw);
    for(const i of [-1,1]){
      make(u+i*.738,v,h-.087,.144,.238,1.594,'#998f7a');
      make(u,v+i*.721,h-.087,1.368,.238,.153,'#998f7a');
    }
    for(let i=0;i<8;i++){
      const a=i*.7854;
      plant(u+.511*Math.cos(a),v+.511*Math.sin(a),2,.431,[.168,.347,.089]);
    }
    // Roots suspended from low lateral branches.
    for(const side of [-1,1]){
      const Y=h+3.483,A=V(x,Y-.418,z),B=V(x+1.321*side,Y,z+.718);
      beam('plain',A,B,.172,.134,'#615243');
      for(let i=0;i<5;i++){
        const a=A.clone().lerp(B,.412+i*.127),b=a.clone();
        b.y-=.588+.541*Math.cos(i*7.711+u);
        beam('plain',a,b,.018,.019,'#695847');
      }
    }
  }
  const lime=[3.45,2.72,.621];
  for(const [s,S]of [[206.887,215.433],[217.887,221.851]]){
    const n=Math.ceil((S-s)/.511);
    for(let j=0;j<=n;j++){
      const [x,z]=bend.point(s+j*(S-s)/n,4.014);
      plants.push({x,z,k:2,c:lime,azimuth:j,s:.754});
    }
  }
  for(const [u,v]of [[-16.11,12.814],[-14.729,12.684],[-12.845,12.704]]){
    plant(u,v,0,.833);
  }
}

export function shadeGarden(W,plants,discPole){
  shadeWalk(W);
  square(W,plants);
  discPole(W,...bend.point(213.869,4.158),.168);
  parkingBoard(W);
}
