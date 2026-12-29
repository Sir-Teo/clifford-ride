// 福怡路 at 湖景一街. The 12% crossfall continues through the island,
// so even the little round shrubs sit on local ground, not a level disk.
const X=-482.9,Z=849.8;
const up=[0,1,0],uv=[[0,0],[1,0],[1,1],[0,1]];

function bed({ground,buf},x,z,r,profile,colours,n){
  const mesh=buf('hedge',x,z);
  function section(i){
    const a=2*Math.PI*i/n,s=Math.sin(a),c=Math.cos(a);
    return profile.map(([k,h])=>{
      const d=k*r*(1+.016*Math.cos(7*a)),u=x+s*d,v=z+c*d;
      return [u,ground(u,v)+h+(k?.038*Math.sin(11*a):0),v];
    });
  }
  let p=section(0);
  for(let i=1;i<=n;i++){
    const q=section(i),a=2*Math.PI*(i-.5)/n;
    for(let j=0;j<profile.length-1;j++){
      const k=j+1,P=[p[j],q[j],q[k],p[k]];
      const dx=(profile[j][0]-profile[k][0])*r,dy=profile[k][1]-profile[j][1],m=Math.hypot(dx,dy);
      const N=[dy*Math.sin(a)/m,dx/m,dy*Math.cos(a)/m];
      const tex=P.map(([u,y,v])=>[(u+y*.53)*.59,(v+y*.67)*.59]);
      mesh.quad(...P,N,tex,colours[j]);
    }
    p=q;
  }
}

// Break the silhouette with pairs of pointed leaves. Each pair shares
// a tip above the clipped bed so the centre still occludes its base.
function leaves({ground,buf}){
  const m=buf('hedge',X,Z);
  for(let i=0;i<96;i++){
    const a=i*Math.PI/48,s=Math.sin(a),c=Math.cos(a),d=3.12+.045*Math.cos(i*23);
    const x=X+s*d,z=Z+c*d,y=ground(x,z);
    const leaf=(u,h,v,b)=>m.v(x+c*u+s*v,y+h,z-s*u+c*v,
      .6*s,.8,.6*c,u,h,b*.58,b,b*.76);
    const top=leaf(.17*Math.sin(i*5),.58+.12*Math.cos(i*31),.22,1.19);
    const base=leaf(0,.25,.14,.32);
    m.tri(leaf(-.134,.19,.09,.72),base,top,base,leaf(.134,.21,.09,.83),top);
  }
}

function chevrons({ground,buf,box,walls,lin},x,z,nx,nz){
  const y=ground(x,z)+.245,face=buf('white',x,z),blue=lin('#204b9a');
  const pos=(s,h,d)=>[x+s*nz+d*nx,y+h,z-s*nx+d*nz];
  for(const s of [-.53,.53]){
    const [u,,v]=pos(s,0,0),g=ground(u,v);
    box('metal',u,g-.05,v,.033,y-g+.35,.033,'#868983');
  }
  walls.push([x-.63*nz,z+.63*nx,x+.63*nz,z-.63*nx]);
  box('metal',x,y,z,1.28,.42,.036,'#a5aaaa',Math.atan2(nx,nz));
  function stripe(a,b,c,d,h,H,depth,colour){
    face.quad(pos(a,h,depth),pos(b,h,depth),pos(d,H,depth),pos(c,H,depth),
      [nx,0,nz],uv,colour);
  }
  stripe(-.64,.64,-.64,.64,0,.42,.021,lin('#f1efe6'));
  // Five dark arrows and a partial sixth at the left edge of the plate.
  for(let i=0;i<=5;i++){
    const a=-.64+i*.216-.072,b=a+.086;
    stripe(i?a:-.64,i?b:-.64,i?a+.104:-.64,b+.104,0,.21,.027,blue);
    stripe(i?a+.104:-.64,b+.104,i?a:-.64,i?b:-.64,.21,.42,.027,blue);
  }
}

export function fuyiIsland({ground,buf,lin,box,walls}){
  const meadow=[.44,.82,.48],lime=[1.95,1.87,.69],leaf=[.31,.52,.45];
  bed({ground,buf},X,Z,3.91,
    [[1,-.065],[.98,.081],[.87,.114],[.81,.43],[.7,.524],[0,.59]],
    [lime,lime,meadow,leaf,leaf],32);
  const p=i=>[X+3.81*Math.sin(i*Math.PI/10),Z+3.81*Math.cos(i*Math.PI/10)];
  for(let i=0;i<20;i++)walls.push([...p(i),...p(i+1)]);
  leaves({ground,buf});
  const crown=[1.45,1.38,.52];
  for(const [u,v] of [[-1.41,-.38],[1.41,.38],[-.38,1.41],[.38,-1.41]])
    bed({ground,buf},X+u,Z+v,.52,[[1,.43],[.85,.72],[0,.862]],[crown,crown],9);

  // Both arrows point to the driver's right. The northern board is
  // turned towards the southbound half of 福怡路.
  chevrons({ground,buf,box,walls,lin},X-5.94,Z-.16,-1,0);
  chevrons({ground,buf,box,walls,lin},X-1.42,Z-5.68,-.28,-.96);
  const m=buf('metal',X,Z);
  for(const [u,v] of [[-5.95,1.11],[-4.06,2.19]]){
    const p=(x,z,h)=>[x+X+u,ground(x+X+u,z+Z+v)+h,z+Z+v];
    for(const [w,d,h,c] of [[.34,.46,.053,'#616d63'],[.296,.415,.066,'#889786']])
      m.quad(p(-w,-d,h),p(-w,d,h),p(w,d,h),p(w,-d,h),up,uv,lin(c));
  }
}
