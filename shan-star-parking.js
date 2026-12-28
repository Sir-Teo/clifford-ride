// The later apron west of the last bend in 山泉居. The two aerials
// show a pair of vehicles across the slope, against the white wall.
// See docs/shan-star-parking.md.
const end=107.36,start=94.63;
const left=z=>-1326.9+(111.05-z)*.299;
const back=z=>left(z)+.38;
// Flare the last metre past the road cap. A straight return exposes
// a 10 cm triangle of grass before the plaza apron begins at z=105.81.
const front=z=>-1315.49+(z-104.8)*(z<=104.8?1.3/41.7:.155);
export const starCut=(x,z)=>x< -1315&&x> -1321&&z>start-.3&&z<end;
export const parkingLift=(x,z)=>z>=start&&z<=end&&x>=back(z)&&x<=front(z)?.12:0;
export const starClear=(x,z)=>z>=start-.5&&z<=end+.42&&x>=back(z)-.46&&x< -1315.3;
export const starCars=()=>[101.53,104.66].map((z,i)=>({
  x:left(z)+3.35,z,s:Math.PI/2-.244,k:4,parkModel:i?1:0,
  c:i?[.028,.032,.038]:[.771,.782,.774]
}));

// Clip each of the terrain triangles to the two edges of the trapezoid.
// This keeps the concrete exactly 12 cm above the changing hillside.
function cut(poly,d){
  const result=[];
  for(let i=0;i<poly.length;i++){
    const a=poly[i],b=poly[(i+1)%poly.length],u=d(...a),v=d(...b);
    if(u>=0)result.push(a);
    if(u*v<0)result.push(a.map((x,j)=>x+(b[j]-x)*u/(u-v)));
  }
  return result;
}
export function starParking({ground,buf,lin}){
  const lane=buf('lane',-1321,102),shade=lin('#ddd8cf');
  const point=([x,z],h=.12)=>[x,ground(x,z)+h,z];
  for(let x=-1327;x< -1315;x+=1.5)for(let z=93.5;z<end;z+=1.5){
    const a=[x,z],b=[x,z+1.5],c=[x+1.5,z+1.5],d=[x+1.5,z];
    for(const tri of [[a,b,d],[b,c,d]]){
      let q=cut(tri,(_,z)=>z-start);
      q=cut(q,(_,z)=>end-z);
      q=cut(q,(x,z)=>x-back(z));
      // The kerb ends at z=104.8. Split there before the final clip.
      const pieces=z===104?[cut(q,(_,z)=>104.8-z),cut(q,(_,z)=>z-104.8)]:[q];
      for(const piece of pieces){
        const p=cut(piece,(x,z)=>front(z)-x);
        if(p.length<3)continue;
        const first=lane.nv;
        for(const t of p){
          const [u,h,v]=point(t);
          lane.v(u,h,v,0,1,0,u*.4,v*.4,...shade);
        }
        for(let j=1;j<p.length-1;j++)lane.tri(first,first+j,first+j+1);
      }
    }
  }
  // Low concrete returns, with the road edge left flush for the rider.
  for(const [edge,n] of [[back,[-1,0,-.299]],[front,[1,0,-.031]]]){
    for(let z=start;z<end;z+=.48){
      const v=Math.min(end,z+.48),a=[edge(z),z],b=[edge(v),v];
      if(edge===front&&v<=104.8)continue;
      lane.quad(point(a),point(b),point(b,-.09),point(a,-.09),n,
        [[0,0],[.18,0],[.18,.08],[0,.08]],shade);
    }
  }
  for(const z of [start,end])for(let x=back(z);x<front(z);x+=.48){
    const a=[x,z],b=[Math.min(x+.48,front(z)),z];
    lane.quad(point(a),point(b),point(b,-.09),point(a,-.09),[0,0,z===start?-1:1],
      [[0,0],[.18,0],[.18,.08],[0,.08]],shade);
  }
}

export const westFence=[[-1318.94,75.46],[-1319.21,89.23],[left(94.05),94.05],[-1326.9,111.05]];
export function starFence({ground,box,bar,walls}){
  // Meet the existing white piers at both ends. Follow the corner by
  // the last tree before the parking, with caps stepping up the slope.
  for(let i=1;i<westFence.length;i++){
    const [x,z]=westFence[i-1],[X,Z]=westFence[i],len=Math.hypot(X-x,Z-z);
    const n=Math.ceil(len/3.84),yaw=Math.atan2(X-x,Z-z);
    for(let j=0;j<n;j++){
      const p=t=>[x+(X-x)*(j+t)/n,z+(Z-z)*(j+t)/n];
      const [a,b]=p(0),y=ground(a,b);
      if(i>1||j){
        box('plain',a,y-.59,b,.362,3.03,.362,'#e6e5d9',yaw);
        box('plain',a,y+2.44,b,.458,.117,.458,'#bcb8ad',yaw);
      }
      walls.push([a,b,...p(1)]);
      const at=(t,h)=>{const [u,v]=p(t);return [u,ground(u,v)+h,v]};
      for(let k=0;k<4;k++){
        const strip=(h,w,d,c,m)=>bar(at(k/4,h),at((k+1)/4,h),w,d,c,m);
        strip(.21,.228,1.18,'#dad9cd','plain');
        strip(.802,.279,.072,'#bcbcb2','plain');
        strip(2.293,.066,.066,'#41574a','metal');
      }
      // Thin diamonds in the upper mesh follow the grade with the sill.
      for(let k=-5;k<15;k++){
        const t=Math.max(0,k/15),u=Math.min(1,(k+6)/15);
        for(const s of [-1,1]){
          const h=v=>1.556+s*1.46*((15*v-k)/6-.5);
          bar(at(t,h(t)),at(u,h(u)),.013,.013,'#566253','metal');
        }
      }
    }
  }
}
