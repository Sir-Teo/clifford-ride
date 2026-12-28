// The isolated section of 金山大道西 between the reservoir and the
// expressway. All distances run northeast from the end of road 229.
import {paintRect} from './road-markings.js';
import {clearCrests} from './road-relief.js';
import {SphereGeometry} from './lib/three.module.min.js';

const uv=[[0,0],[1,0],[1,1],[0,1]],up=[0,1,0],change=23.6;

// Clip a slanted marking to each underlying road triangle. Keep the
// longitudinal pattern continuous across the short cells at a bend.
function fishbones(paint,{batch,first,stations,cols,field}){
  const n=cols.length,start=paint.ni;
  const clip=(poly,f)=>{
    const result=[];
    for(let i=0;i<poly.length;i++){
      const a=poly[i],b=poly[(i+1)%poly.length],u=f(...a),v=f(...b);
      if(u>=0)result.push(a);
      if(u*v<0)result.push(a.map((p,j)=>p+(b[j]-p)*u/(u-v)));
    }
    return result;
  };
  for(let i=1;i<stations.length;i++){
    const s=stations[i-1],S=stations[i];
    for(const sign of [-1,1])for(const centre of [true,false]){
      const edge=centre?.116:4.994,far=centre?.438:4.672;
      const l=sign*Math.min(edge,far),r=sign*Math.max(edge,far);
      for(let j=1;j<n;j++){
        const v=cols[j-1][0],V=cols[j][0];
        if(V<=Math.min(l,r)||v>=Math.max(l,r))continue;
        const index=first+(i-1)*n+j-1;
        const corner=(k,a,b)=>[a,b,...batch.P.subarray(3*k,3*k+3)];
        const A=corner(index,s,v),B=corner(index+n,S,v),C=corner(index+n+1,S,V),D=corner(index+1,s,V);
        const step=2.32;
        for(let d=.58+step*Math.max(0,Math.floor((s-.58)/step));d<S;d+=step){
          const skew=sign*(centre?1:-1);
          const along=(u,o)=>u-d-skew*(o-edge*sign);
          for(let poly of [[A,B,C],[A,C,D]]){
            poly=clip(poly,(u,o)=>o-Math.min(l,r));
            poly=clip(poly,(u,o)=>Math.max(l,r)-o);
            poly=clip(poly,along);
            poly=clip(poly,(u,o)=>1.084-along(u,o));
            if(poly.length<3)continue;
            const k=paint.nv;
            for(const [u,o,x,y,z] of poly)paint.v(x,y+.009,z,0,1,0,x,z,1,1,1);
            for(let t=2;t<poly.length;t++)paint.tri(k,k+t-1,k+t);
          }
        }
      }
    }
  }
  if(field)clearCrests(paint,start,field,.009);
}

function markings(r,surface,paint,plain,lin){
  paintRect(paint,surface,0,r.len,-.071,.071);
  fishbones(paint,surface);
  const start=plain.nv;
  paintRect(plain,surface,0,r.len,-5.17,-5.042);
  const colour=lin('#e4ac4c').map(v=>v*32768);
  for(let i=start;i<plain.nv;i++)plain.C.set(colour,4*i);
}

// The upper strip of the existing Jinshan sheet is transparent green
// wire. Its lower strip carries streaks on the concrete under the lip.
const wireUV=[[.002,.53],[.998,.53],[.998,.992],[.002,.992]];
const wallUV=[[.008,.009],[.997,.009],[.997,.486],[.008,.486]];
const concrete=[[5.42,-.41],[5.42,.087],[5.555,.312],[5.622,1.176],
  [5.655,1.207],[5.92,1.207],[6.075,.12],[6.075,-.41]];
const crashRail=[[5.66,.464],[5.49,.518],[5.49,.591],[5.555,.643],
  [5.49,.706],[5.49,.771],[5.66,.819]];
function section(env,r,d,side){
  const [x,z]=env.at(r,d),a=env.at(r,d-.14),b=env.at(r,d+.14);
  const u=a[2]+b[2],v=a[3]+b[3],m=side/(u*b[2]+v*b[3]);
  const dx=-m*v,dz=m*u;
  const y=env.ground(x+dx*5.5,z+dz*5.5)+env.roadY(r.c);
  return {p:(w,h,t=0)=>[x+w*dx+t*dz*side,y+h,z+w*dz-t*dx*side],
    front:[-dx,0,-dz],back:[dx,0,dz],d};
}

function barrier({walls},a,b,side,{plain,metal,panel},joint,end){
  const water=side<0,rail=!water&&a.d<change;
  const [x,,z]=a.p(5.42,0),[X,,Z]=b.p(5.42,0);
  walls.push([x,z,X,Z]);
  const band=(m,w,h,W,H,col,n=a.front,tex=uv)=>{
    m.quad(a.p(w,h),b.p(w,h),b.p(W,H),a.p(W,H),n,tex,col);
  };
  const post=(w,h,H,r,c)=>{
    const p=(s,y)=>a.p(w,y,s*r);
    metal.quad(p(-1,h),p(1,h),p(1,H),p(-1,H),a.front,uv,c);
    for(const s of [-1,1]){
      const n=[s*a.back[2]*side,0,-s*a.back[0]*side];
      metal.quad(p(s,h),p(s,H),a.p(w+2*r,H,s*r),a.p(w+2*r,h,s*r),n,uv,c);
    }
  };
  if(rail){
    const grey=[.36,.312,.245];
    band(plain,5.42,-.29,5.42,.116,[.37,.339,.292]);
    band(plain,5.42,.116,5.77,.116,[.46,.44,.39],up);
    band(plain,5.77,.116,5.77,-.35,[.32,.3,.25],a.back);
    for(let i=1;i<crashRail.length;i++)
      band(metal,...crashRail[i-1],...crashRail[i],i%3===0?[.22,.21,.19]:grey);
    post(5.67,-.13,.895,.077,grey);
    return;
  }
  for(let i=1;i<concrete.length;i++){
    const outside=i>=6,cap=i===4||i===5;
    const end=[...concrete[i]];
    if(i===7&&water)end[1]=-2.51;
    if(i===3&&panel){
      band(panel,...concrete[2],...end,[.63,.609,.59],a.front,wallUV);
    }else{
      band(plain,...concrete[i-1],...end,cap?[.63,.58,.5]:i===3?[.51,.445,.38]:[.34,.298,.25],
        cap?up:outside?a.back:a.front);
    }
  }
  function cap(q,s){
    const n=[s*q.back[2]*side,0,-s*q.back[0]*side],k=plain.nv;
    for(const [w,h] of concrete)
      plain.v(...q.p(w,h),...n,w,h,.46,.411,.36);
    for(let i=0;i<concrete.length-2;i++)plain.tri(k+7,k+i,k+i+1);
  }
  if(a.d===(water?0:change))cap(a,-1);
  if(end)cap(b,1);
  if(joint){
    plain.quad(a.p(5.548,.312),a.p(5.548,.312,.024),a.p(5.615,1.176,.024),a.p(5.615,1.176),
      a.front,uv,[.127,.11,.098]);
  }
  if(!water)return;
  const green=[.026,.217,.09];
  if(panel)band(panel,5.76,1.257,5.76,2.128,[.86,.95,.86],a.front,wireUV);
  for(const h of [1.238,2.112]){
    band(metal,5.743,h,5.743,h+.038,green);
    band(metal,5.743,h+.038,5.783,h+.038,green,up);
  }
  post(5.724,1.207,2.174,.036,green);
}

// Shrubs behind the east parapet. The low stretch opens between the
// two taller groups. A second row breaks up the near silhouette.
function shrubs(env,r,hedge){
  const g=new SphereGeometry(1,8,6),{position,uv}=g.attributes;
  for(let i=0,d=change+.47;d<r.len;d+=1.47,i++){
    const a=section(env,r,d,1);
    const crown=1.56+.69*Math.sin(i*.183)+.31*Math.cos(i*1.77)+.41*Math.cos(i*.12);
    for(const j of [0,1]){
      const w=6.98+1.29*j+.234*Math.sin(i*3.8+j);
      const h=(j?.82:1)*Math.max(.82,crown),tint=.71+.18*Math.sin(i*2.06+j);
      const angle=i*9.7+j*4.52,c=Math.cos(angle),s=Math.sin(angle);
      const k=hedge.nv;
      for(let t=0;t<position.count;t++){
        const u=position.getX(t),v=position.getY(t),f=position.getZ(t);
        const [dx,,dz]=a.back,nx=c*u+s*f,nz=c*f-s*u;
        const radius=1+(.093-.072*v*v)*Math.sin(nx*17+nz*29+v*3+i);
        const p=a.p(w+nx*radius,.81+v*h*radius,(nz*radius+j*.43)*1.44);
        const shade=tint*(.83+.43*v);
        hedge.v(...p,nx*dx+nz*dz,v,nx*dz-nz*dx,
          uv.getX(t)*3,uv.getY(t)*h,1.17*shade,1.03*shade,.68*shade);
      }
      const I=g.index.array;
      for(let t=0;t<I.length;t+=3)hedge.tri(k+I[t],k+I[t+2],k+I[t+1]);
    }
  }
  g.dispose();
}

export function jinshanBank(env,r,surface){
  if(r?.i!==239||r.w!==11||r.n!=='金山大道西'||r.p[0].join()!=='800.2,-1756.9'||
    r.p.at(-1).join()!=='895.3,-1900')return false;
  r.bankBarrier=true;
  const {buf,lin,mats,tunnel}=env,batch=m=>buf(m,...r.p[0]);
  const plain=batch('plain'),metal=mats.metal?batch('metal'):plain;
  const panel=tunnel&&mats.hedge?batch('jinshanPanel'):null;
  markings(r,surface,batch('paint'),plain,lin);
  for(const side of [-1,1]){
    const stops=side<0?r.L:[0,change,...r.L.slice(1)];
    let a=section(env,r,0,side),bay=0;
    for(let j=1;j<stops.length;j++){
      const low=stops[j-1],high=stops[j],n=Math.round((high-low)/(high===change?3.91:2.34));
      for(let i=1;i<=n;i++){
        const b=section(env,r,i===n?high:low+(high-low)*i/n,side);
        barrier(env,a,b,side,{plain,metal,panel},bay++%4===0,b.d===r.len);
        a=b;
      }
    }
  }
  if(mats.hedge)shrubs(env,r,batch('hedge'));
  return true;
}
