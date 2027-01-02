// Painted lines, arrows and round plates for any street.
const level=.165,up=[0,1,0];

export function paint({buf,ground},colour,batch='paint'){
  return (pts,h=.016)=>{
    const p=pts.map(([x,z])=>[x,ground(x,z)+level+h,z]);
    buf(batch,...pts[0]).quad(...p,up,[[0,0],[0,1],[1,1],[1,0]],colour);
  };
}
export function strip(draw,a,b,X,Z,w){
  const L=Math.hypot(X-a,Z-b),n=Math.ceil(L/1.5),nx=-(Z-b)/L*w/2,nz=(X-a)/L*w/2;
  for(let i=0;i<n;i++){
    const p=t=>[a+(X-a)*t,b+(Z-b)*t],[u,v]=p(i/n),[U,V]=p((i+1)/n);
    draw([[u-nx,v-nz],[u+nx,v+nz],[U+nx,V+nz],[U-nx,V-nz]]);
  }
}
// Broad double line, worn down to the slab here and there. Each point is
// [x, z, centre of the pair from the line].
export function wornDouble(env,line,colour=[.56,.36,.07]){
  const tones=[1,.9,1.05,.7,.96].map(k=>paint(env,colour.map((v,i)=>v*k+(1-Math.min(1,k))*[.5,.5,.46][i]),'white'));
  for(let i=1,k=0;i<line.length;i++){
    const [a,b,o]=line[i-1],[c,d,q]=line[i],L=Math.hypot(c-a,d-b),n=Math.ceil(L/1.7);
    for(let j=0;j<n;j++,k++)for(const s of [-.16,.16]){
      const p=t=>[a+(c-a)*t,b+(d-b)*t+o+(q-o)*t+s];
      if((k*7+(s>0?3:0))%23)strip(tones[(k*3+(s>0?2:0))%5],...p(j/n),...p((j+1)/n),.17);
    }
  }
}
// dir 1 points east. turn adds a hooked branch to the left or right.
export function arrow(draw,x,z,dir,turn=0){
  const q=(...p)=>{
    const r=p.map(([u,v])=>[x+u*dir,z+v*dir]);
    draw(r);
  };
  q([-3,-.08],[-3,.08],[1,.08],[1,-.08]);
  if(turn>=0&&turn!==2)q([1,-.3],[1,.3],[3,.01],[3,-.01]);
  if(turn){
    const s=turn===2?1:turn;
    q([-.9,0],[-.9,.14*s],[.1,1*s],[.1,.8*s]);
    q([-.3,1.05*s],[.35,1.2*s],[.45,.5*s],[.3,.5*s]);
  }
}

// A round plate seen from both directions of the road, north and south.
// Faces north and south, or east and west with along set.
export function disc({buf},x,y,z,r,colour,lift=0,along){
  const B=buf('plain',x,z);
  for(const s of [1,-1]){
    const o=B.nv;
    for(let i=0;i<14;i++){
      const a=i*Math.PI/7;
      const u=r*Math.cos(a),v=s*(.018+lift);
      if(along)B.v(x+v,y+r*Math.sin(a),z-u,s,0,0,0,0,...colour);
      else B.v(x+u,y+r*Math.sin(a),z+v,0,0,s,0,0,...colour);
    }
    for(let i=2;i<14;i++)B.tri(o,o+(s>0?i-1:i),o+(s>0?i:i-1));
  }
}
