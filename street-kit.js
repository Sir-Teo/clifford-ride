// Small things along a kerb, for any street: slotted drain covers, cast
// collars round manholes and the rows of parked bicycles at corners.

// Loose concrete covers over an open drain between d=from and the far end.
// The slab pitch is estimated at a third of a metre.
export function gutterSlabs(W,{road,name,sides=[-1,1],inset=4.6,out=0}){
  const {roads,ground,buf,lin,at,roadY,compact}=W,q=roads[road];
  if(!q?.n?.endsWith(name))return;
  const y=roadY(q.c),slot=lin('#4a4b47'),tones=['#868a8b','#7e8283','#8c9091','#787c7d','#828687'].map(lin);
  const pitch=compact?1.02:.34,gap=compact?.05:.042;
  for(const side of sides){
    const point=(d,o,h)=>{
      const [x,z,u,v]=at(q,d),X=x-v*o*side,Z=z+u*o*side;
      return [X,ground(X,Z)+y+h,Z];
    };
    const strip=(m,a,b,i,o,h,c,uv)=>{
      const p=[point(a,i,h),point(b,i,h),point(b,o,h),point(a,o,h)];
      buf(m,p[0][0],p[0][2]).quad(...(side>0?p.reverse():p),[0,1,0],side>0?uv.slice().reverse():uv,c);
    };
    const o=q.w/2-.015+out,i=o-.5,end=q.len-inset,base=[[0,0],[.01,0],[.01,.01],[0,.01]];
    for(let d=inset;d<end;d+=6)strip('plain',d,Math.min(end,d+6),i-.03,o,.014,slot,base);
    let n=0;
    for(let d=inset;d<end-pitch;d+=pitch){
      const r=Math.sin(++n*12.9898+side*4.1)*43758.5453,f=r-Math.floor(r);
      if(!compact&&f>.985)continue;
      const skew=(f*7%1-.5)*.03,lift=.026+.007*(f*13%1);
      strip('kerb',d+skew,d+pitch-gap+skew*.5,i+.03*(f*5%1),o-.01,lift,tones[f*31%5|0],
        [[0,n*.37],[pitch*.4,n*.37],[pitch*.4,n*.37+.2],[0,n*.37+.2]]);
    }
  }
}

// Covers on these streets sit in a poured collar, paler than the lane.
export function coverCollar({ground,buf,lin},x,z,y,r){
  const B=buf('kerb',x,z),c=lin('#929ba3');
  const p=(i,k)=>{const a=i*Math.PI/6,X=x+r*k*Math.cos(a),Z=z+r*k*Math.sin(a);return [X,ground(X,Z)+y,Z]};
  for(let i=0;i<12;i++)B.quad(p(i,.93),p(i+1,.93),p(i+1,1.34),p(i,1.34),[0,1,0],
    [[0,0],[.1,0],[.1,.07],[0,.07]],c);
}

// Cheap bicycles for a dense row: two rims, a diamond, saddle and bars,
// about sixty triangles each in the shared metal batch. Each row is
// [x, z, direction of the row, count, lean of the front wheels].
const bikeTints=['#2f4a78','#8a2f2c','#3b3d3e','#c9b23a','#7f8f94','#d3d4d0','#4b6b52','#c58aa8'];
export function bikeRows({ground,buf,lin,walls},rows){
  const uv=[[0,0],[.01,0],[.01,.01],[0,.01]],dark=lin('#1d1e1e'),steel=lin('#a3a6a3');
  for(const [X,Z,a,n,face=a+Math.PI/2] of rows){
    const ca=Math.cos(a),sa=Math.sin(a);
    for(let i=0;i<n;i++){
      const r=k=>{const v=Math.sin(i*12.9898+k*78.233+X)*43758.5453;return v-Math.floor(v)};
      const d=i*.52+.22*r(1),x=X+ca*d,z=Z+sa*d,y=ground(x,z)+.06,b=face+.34*(r(2)-.5)+(r(3)<.16?.5:0),lean=.1+.16*r(4);
      const c=Math.cos(b),s=Math.sin(b),B=buf('metal',x,z),tint=lin(bikeTints[r(5)*8|0]);
      const p=(u,v,w=0)=>{const o=w+lean*v;return [x+u*c-o*s,y+v,z+u*s+o*c]},N=[-s,0,c];
      const bar=(u,v,U,V,t,col)=>{
        const l=Math.hypot(U-u,V-v),e=-(V-v)/l*t,f=(U-u)/l*t;
        B.quad(p(u-e,v-f),p(U-e,V-f),p(U+e,V+f),p(u+e,v+f),N,uv,col);
      };
      for(const w of [-.52,.52]){
        for(let j=0;j<12;j++){
          const q=(j,k)=>p(w+k*Math.cos(j*.5236),.33+k*Math.sin(j*.5236));
          B.quad(q(j,.28),q(j+1,.28),q(j+1,.335),q(j,.335),N,uv,dark);
        }
        bar(w-.28,.33,w+.28,.33,.004,steel);bar(w,.05,w,.61,.004,steel);
      }
      bar(-.52,.33,-.2,.72,.016,tint);bar(-.52,.33,-.06,.3,.016,tint);bar(-.06,.3,-.24,.86,.018,tint);
      bar(-.06,.3,.36,.7,.02,tint);bar(r(6)<.5?-.2:-.12,r(6)<.5?.72:.48,.36,.72,.02,tint);bar(.52,.33,.32,.94,.017,tint);
      const top=(u,U,v,w,col)=>B.quad(p(u,v,-w),p(u,v,w),p(U,v,w),p(U,v,-w),[0,1,0],uv,col);
      top(-.38,-.12,.9,.08,dark);top(.27,.33,.97,.28,dark);
      if(r(7)<.45){bar(.4,.68,.68,.68,.11,steel);top(.4,.68,.79,.14,steel)}
    }
    walls?.push([X,Z,X+ca*n*.52,Z+sa*n*.52]);
  }
}
