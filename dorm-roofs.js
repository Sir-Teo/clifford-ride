// Rear campus, looking north from the south boundary. These are roof
// fittings only. Keep all four court openings and the existing parapets.
// Dimensions and finishes inferred from the two Wayback roof views.
const trim='#e8e1d2',alloy='#b6b9b4',shadow='#676965';
const uv=[[0,0],[1,0],[1,1],[0,1]];

export function makeDormRoofs({box,buf,lin,compact},t){
  if(t.academy!==765&&t.academy!==766)return;
  let deck=t.top-.95;
  const block=(x,z,w,d,y,h,col,m='plain')=>box(m,x,deck+y,z,w,h,d,col);
  function cap(l,r,a,b,tint){
    const x=(l+r)/2,z=(a+b)/2,w=r-l,d=b-a;
    block(x,z,w-.37,d-.37,-.05,1.05,'#ccc4b3');
    block(x,z,w,d,.97,.16,trim);
    const eave=deck+1.13,pitch=.195,h=Math.min(w,d)/2;
    const ridge=eave+pitch*h;
    const p=[[l,eave,a],[l,eave,b],[r,eave,b],[r,eave,a]];
    // Cut the hips short to retain a narrow raised ridge on square returns.
    const run=.77*h,long=w>d;
    const left=long?[l+run,ridge,z]:[x,ridge,a+run];
    const right=long?[r-run,ridge,z]:[x,ridge,b-run];
    const roof=buf('tile',x,z);
    for(let i=0;i<4;i++){
      const A=p[i],B=p[(i+1)%4];
      const alongX=i%2===1,len=alongX?w:d;
      const start=long?(i===0||i===1?left:right):(i===0||i===3?left:right);
      const end=long?(i===0||i===3?left:right):(i===2||i===3?left:right);
      const slope=(ridge-eave)/(start===end?run:h),k=1/Math.hypot(1,slope);
      const nx=(B[0]-A[0])/len,nz=(B[2]-A[2])/len;
      const base=roof.nv;
      for(const [X,Y,Z] of start===end?[A,B,start]:[A,B,end,start]){
        const u=((X-l)*nx+(Z-a)*nz)/2.4;
        roof.v(X,Y,Z,-nz*slope*k,k,nx*slope*k,u,(Y-eave)/slope/k/2.4,...tint);
      }
      roof.tri(base,base+1,base+2);
      if(start!==end)roof.tri(base,base+2,base+3);
    }
    block(x,z,long?w-run*2:.14,long?.14:d-run*2,ridge-deck-.04,.112,'#b4654c');
  }

  // Open powder-coated slats on the short links either side of the SE court.
  function shade(x,z,w,d){
    for(const sign of [-1,1]){
      block(x,z+sign*(d/2-.25),w,.13,-.02,1.06,trim);
      block(x,z+sign*(d/2-.25),w,.24,1.04,.12,shadow,'metal');
    }
    const n=Math.floor(w/.62);
    for(let i=0;i<n;i++)block(x+w*((i+.5)/n-.5),z,.315,d,1.15,.12,i%3?trim:'#d5c6a7');
  }

  if(t.academy===765){
    for(const [i,v] of [
      [346.2,352.25,32.45,39.4],[353.25,363.4,30.2,37.3],
      [367.55,381.4,27.7,35.65],[382.4,390.45,30.15,38.85],
      [346.4,352.3,47.9,56.05],[353.5,364.3,50.55,58.45],
      [367.55,381.35,50.25,58.45],[382.5,390.45,47.7,56.1]
    ].entries())cap(...v,i%3?[.82,.65,.64]:[.77,.57,.57]);
    shade(350.7,43.65,8.7,6.1);
    shade(385.8,43.18,8.2,6.9);
    return;
  }

  for(const z of [3.8,42]){
    cap(260.89,269.15,z-10.18,z+10.18,[.79,.6,.58]);
    cap(296.4,304.29,z-10.18,z+10.18,[.86,.67,.66]);
  }
  // Compact fills the roof to parapet height. Start the rack feet
  // on that slab so it cannot swallow the lower half of the collectors.
  if(compact)deck=t.top;
  // Sun-facing collector banks. The repeated bands are visible overhead,
  // the frames, tilt and silver headers are a plausible interpretation.
  function rack(l,r,z,count){
    const mid=(r+l)/2,w=r-l,y=deck+1.26,d=1.95,fall=.83;
    const c=d/Math.hypot(d,fall),s=fall/d*c;
    const frame=buf('metal',mid,z);
    const strip=(a,b,lift,col,shade)=>frame.quad([a,y+lift,z],[a,y-fall+lift,z+d],
      [b,y-fall+lift,z+d],[b,y+lift,z],[0,c,s],uv,lin(col),undefined,shade);
    // One silver backing shows through the paired leaves. Broad joints
    // read from overhead, with a finer seam between each pair up close.
    strip(l,r,0,alloy,[.8,.56,.56,.8]);
    for(let i=0;i<count;i++){
      const x=l+w*i/count,X=l+w*(i+1)/count;
      const m=(x+X)/2,col=i%3?'#3e515b':'#445c63';
      strip(x+.073,m-.015,.035,col,[.82,.56,.78,1]);
      strip(m+.015,X-.073,.035,col,[1,.78,.56,.82]);
    }
    block(mid,z,w+.1,.21,1.21,.19,alloy,'metal');
    block(mid,z+d,w+.1,.08,.36,.12,alloy,'metal');
    for(let i=0;i<=4;i++){
      const x=l+.14+(w-.28)*i/4;
      block(x,z,.086,.086,0,1.23,shadow,'metal');
      block(x,z+d,.085,.085,0,.4,shadow,'metal');
    }
  }
  for(const z of [-7.21,-4.45,12.25,15.02,29.38,32.46,48.25,51.12])rack(269.85,295.65,z,12);
  rack(261.62,303.57,54.52,19);
}
