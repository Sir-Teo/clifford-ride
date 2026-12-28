// The light circular panel, darker outside corners and square lattice
// are visible from above. Tile counts, trim and tones are estimates.
import {centre,half} from './shan-eighth-plan.js';
const tau=2*Math.PI,n=64,edge=3.76;
const ring=Array.from({length:n},(_,i)=>[Math.cos(tau*i/n),Math.sin(tau*i/n)]);
const project=(i,r)=>ring[i%n].map(v=>v*r);
const outer=(i,h)=>project(i,h/Math.max(...ring[i%n].map(Math.abs)));

// Clip the grid to the very same 64-sided boundary as the inner band.
// A second coplanar surface would flicker on a distant approach.
function clip(p,axis,limit,sign){
  const q=[];
  for(let j=p.length-1,i=0;i<p.length;j=i++){
    const a=p[j],b=p[i],u=sign*(a[axis]-limit),v=sign*(b[axis]-limit);
    if((u<0)!==(v<0)){
      const t=u/(u-v);
      q.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]);
    }
    if(v>=0)q.push(b);
  }
  return q;
}

export function eighthPanel({at,quad}){
  const point=([x,z])=>at(centre[0]+x,centre[1]+z);
  const tile=(p,c)=>quad('pave',p.map(point),c);
  for(let i=0;i<n;i++){
    const ray=j=>[project(j,edge),project(j,3.92),project(j,4.12),project(j,4.21),
      outer(j,half-.18),outer(j,half)];
    const a=ray(i),b=ray(i+1);
    const palette=['#988a7c','#e8d7c1','#a19080',i%3?'#a1968c':'#a69c91','#86796f'];
    for(let k=0;k<palette.length;k++)tile([a[k],b[k],b[k+1],a[k+1]],palette[k]);
  }
  // The paving sits one kerb above the lawn. Keep both through
  // openings and the stoop of the first southern home clear.
  const lip=(a,b,n)=>{
    const A=point(a),B=point(b),foot=([x,y,z])=>[x,y-.34,z];
    quad('white',[A,B,foot(B),foot(A)],'#908374',n);
  };
  for(const sign of [-1,1]){
    for(const l of [-half,1.6])lip([sign*half,l],[sign*half,l+half-1.6],[sign,0,0]);
  }
  lip([-half,-half],[half,-half],[0,0,-1]);
  lip([-half,half],[1.858,half],[0,0,1]);
  lip([4.599,half],[half,half],[0,0,1]);

  // A continuous mortar bed with pale panels set into its openings.
  const disc=ring.map((_,i)=>project(i,edge));
  const stops=[-edge,-2.31,-2.12,-.82,-.63,.63,.82,2.12,2.31,edge];
  for(let i=1;i<stops.length;i++){
    const col=clip(clip(disc,0,stops[i-1],1),0,stops[i],-1);
    for(let j=1;j<stops.length;j++){
      const piece=clip(clip(col,1,stops[j-1],1),1,stops[j],-1);
      const c=i%2&&j%2?['#d8cabc','#e9dfcc','#dfd6cb'][(i+j)%3]:
        i%2||j%2?'#aa978a':'#846e62';
      for(let k=2;k<piece.length;k++)tile([piece[0],piece[k],piece[k-1],piece[k-1]],c);
    }
  }
}

export function eighthShade(plants){
  for(const [i,[x,z,s]] of [
    [-1317.2,223.7,1.21],[-1318.3,232.6,1.14],[-1325.73,230.6,.76],
    [-1326.56,223.51,.96],[-1315.8,242,.91],[-1313.1,251.8,.92],
    [-1310.1,256.42,1.07],[-1305.46,256.5,.72],[-1308.7,271.49,.88],
    [-1302.95,271.98,.93],[-1296.4,272.81,.86]
  ].entries())plants.push({x,z,k:0,s,stretch:1.2+.061*(i%3),azimuth:i*1.73,c:[.82,1.02,.76]});
  // The wooded slope rises on the right as the walk bends south.
  for(let i=0;i<10;i++){
    const z=230.5+i*1.86;
    plants.push({x:-1315.47+.27*Math.cos(i*.6),z,k:2,s:.96+.16*Math.cos(1.74*i),
      azimuth:1.31*i,c:[.75,1.04,.73]});
  }
  for(let i=0;i<33;i++){
    const z=222+i*1.06,x=-1326.8+Math.max(0,z-228)*.189+.16*Math.sin(i*1.12);
    plants.push({x,z,k:2,s:.96+.14*Math.sin(3*i),azimuth:i*3,c:[.87,1.08,.71]});
  }
}
