// Three open framed roofs in 千色园. The first two have a transverse
// gable facing 绿怡东路. The short one ends in a hip at the south.
const frames=[
  {x:118.71,z:-422.61,length:16.02,w:2.09,west:111.04},
  {x:119.18,z:-400.02,length:16.14,w:2.09,west:111.98},
  {x:114.21,z:-368.16,length:10.56,w:1.765}
];

export const frameRings=frames.map(({x,z,length,w,west})=>{
  const n=z-length/2,s=z+length/2;
  const ring=[[x-w,n],[x+w,n],[x+w,s],[x-w,s]];
  if(west)ring.push([x-w,z+w],[west,z+w],[west,z-w],[x-w,z-w]);
  return ring;
});

function covers({x,z,length,w,west},u,v,pad=0){
  return Math.abs(u-x)<=w+pad&&Math.abs(v-z)<=length/2+pad||
    west!==undefined&&u>=west-pad&&u<=x&&Math.abs(v-z)<=w+pad;
}

export const underFrame=(x,z)=>z> -431&&z< -362&&x>110&&x<122&&frames.some(f=>covers(f,x,z));

// Keep trunks out of the panels and clear of both sides of the brick loop.
// The short block hides behind the original low wall in Photo 5.
export function framePlants(items){
  for(const t of items){
    const {x,z,k}=t;
    if(k>2||z< -433||z> -361||x<110||x>126)continue;
    if(z> -375){
      if(k===2&&covers(frames[2],x,z,.2))t.x=116.28;
      if(x===113.79&&z< -362)t.x=108.09;
      if(x===113.21||x===113.18)t.x=z< -369?123.31:124.52;
      if(k<2&&(x===116.28||x===116.62))t.x=124.09;
    }else if(x>=121&&x<125.8&&z< -390)t.x=126.27+.67*Math.cos(z);
    else if(covers(frames[0],x,z,1.12)||covers(frames[1],x,z,1.12)){
      if(x<115)t.x=109.5+.61*Math.sin(z);
      else if(x>119)t.z=-433.24;
      else t.z=z< -413?-411.83:-410.12;
    }
  }
}

const ink='#343a38',post='#303a3e',trim='#636863';
const uv=[[0,0],[0,1],[1,1],[1,0]];

function build({buf,lin,box,solid,ground,beam,V,rng},f,index){
  const {x,z,w,length,west}=f,L=length/2;
  const floor=ground(x,z)+.097,e=floor+3.536,rise=w*.732,H=e+rise;
  const b=buf('metal',x,z),flags=buf('pave',x,z);
  const streak=rng(9817+index);
  const beamBetween=(a,c,d,colour=ink)=>beam('metal',V(...a),V(...c),d,d,colour);
  const base=(u,v)=>[u,ground(u,v)+.097,v];

  function court(a,c,d,m){
    const count=Math.ceil((m-d)/1.14),rows=Math.ceil((c-a)/1.14);
    for(let i=0;i<count;i++)for(let j=0;j<rows;j++){
      const u=a+(c-a)*j/rows,v=d+(m-d)*i/count;
      const U=u+(c-a)/rows,Z=v+(m-d)/count;
      const p=[base(u,v),base(u,Z),base(U,Z),base(U,v)];
      const shade=p.map(([A,,B])=>.94-.27*Math.max(0,1-Math.abs(A-x)/w,west?1-Math.abs(B-z)/w:0));
      flags.quad(...p,[0,1,0],p.map(([A,,B])=>[A/2.72,B/2.72]),[1.06,1.04,.93],undefined,shade);
    }
  }
  court(x-w,x+w,z-L,z+L);
  if(west)court(west,x-w,z-w,z+w);

  const ring=frameRings[index];
  for(let i=0;i<ring.length;i++){
    const [u,v]=ring[i],[U,Z]=ring[(i+1)%ring.length];
    const m=Math.ceil(Math.hypot(u-U,v-Z)/1.12);
    const lip=(k,h)=>{
      const p=base(u+(U-u)*k/m,v+(Z-v)*k/m);p[1]+=h;return p;
    };
    const normal=[Math.sign(Z-v),0,Math.sign(u-U)];
    for(let j=0;j<m;j++)flags.quad(lip(j,-.155),lip(j,0),lip(j+1,0),lip(j+1,-.155),normal,uv,[.91,.81,.7]);
  }

  // Local coordinates run along the ridge and outwards to the eave.
  // At a junction both slopes end at the same diagonal. The short
  // southern hip closes on its neighbours with the opposite diagonal.
  function slope(dx,dz,sx,sz,start,end,shift=0){
    const p=(t,r,h=0)=>[x+dx*t+sx*r,H-r*rise/w+h,z+shift+dz*t+sz*r];
    const a=start(w),d=end(w),n=Math.max(3,Math.ceil((d-a)/1.68));
    const edge=(i,v)=>start(v)+(end(v)-start(v))*i/n;
    const angle=Math.atan(rise/w),normal=[Math.sin(angle)*sx,Math.cos(angle),Math.sin(angle)*sz];
    for(let i=0;i<n;i++){
      const amber=index===1&&sx===-1&&a>0&&i<2;
      const pane=lin(amber?'#968566':index===2?'#bbb99e':'#a6ae9b');
      for(const [l,r] of [[0,w*.73],[w*.73,w]]){
        const q=[p(edge(i,l),l),p(edge(i,r),r),p(edge(i+1,r),r),p(edge(i+1,l),l)];
        const hue=q.map(([X,,Z])=>.84+.093*Math.sin(X*2.1+Z*.48)+.081*Math.sin(Z*1.18));
        if(edge(i,l)===edge(i+1,l)){
          const k=b.nv;
          for(let j=0;j<3;j++)b.v(...q[j],...normal,0,0,...pane.map(v=>v*hue[j]));
          b.tri(k,k+1,k+2);
        }else b.quad(...q,normal,uv,pane,undefined,hue);
      }
      // Ochre staining along the west slope of the second shelter.
      if(amber)for(let j=0;j<24;j++){
        const v=w*(.42+.45*streak()),u=i+.22+.58*streak(),worn=lin(j%2?'#90582e':'#b2763e');
        const k=b.nv,d=.08+.29*streak();
        for(const [a,c] of [[u-.103,v-d],[u-.136,v+.065],[u+.18,v+.08]])
          b.v(...p(edge(a,c),c,.007),...normal,0,0,...worn);
        b.tri(k,k+1,k+2);
      }
      beamBetween(p(edge(i,0),0,.012),p(edge(i,w),w,.012),.047,'#c3c5b1');
      beamBetween(p(edge(i,0),0,-.057),p(edge(i,w),w,-.057),.101);
    }
    // End rafters, cap and split row of shorter panes near the eaves.
    beamBetween(p(end(0),0),p(d,w),.084);
    beamBetween(p(a,w),p(d,w),.089,trim);
    beamBetween(p(start(w*.73),w*.73,.02),p(end(w*.73),w*.73,.02),.043,'#989c84');
  }

  // Open dark posts, with a slotted band immediately under the gutter.
  function fascia(a,c,side){
    const [u,v]=a,[U,Z]=c,l=Math.hypot(U-u,Z-v),n=Math.round(l/.156);
    const point=(t,h)=>[u+(U-u)*t/l,e+h,v+(Z-v)*t/l];
    for(const h of [-.21,-.461])beamBetween(point(0,h),point(l,h),.084);
    const count=Math.ceil(l/1.57);
    for(let i=0;i<=count;i++){
      const t=i*l/count;
      beamBetween(point(t,-.46),point(t,0),.061);
    }
    for(let j=0;j<n;j++){
      const t=l*(j+.5)/n;
      b.quad(point(t-.026,-.21),point(t-.026,-.461),point(t+.026,-.461),
        point(t+.026,-.21),side,uv,lin(ink));
    }
  }

  function column(X,Z,s,t){
    const g=ground(X,Z);
    box('metal',X,g,Z,.135,e-g+.217,.135,post);
    // Tie each post to the eave rails, including the two inner valleys.
    box('metal',X+s*.158,e-.5,Z+t*.158,s ? .392 : .098,.11,t ? .392 : .098,ink);
    beamBetween([X,e-.714,Z],[X+s*.312,e-.188,Z+t*.312],.074);
    box('metal',X,e-.523,Z,.176,.077,.176,trim);
    box('metal',X,g+.081,Z,.258,.198,.258,'#5c625b');
    solid(X,Z,.252,.252);
  }
  function gable(X,Z,dx,dz){
    const p=(t,h)=>[X+t*dx,e+h,Z+t*dz];
    beamBetween(p(-w,0),p(w,0),.108);
    for(let j=-3;j<=3;j++){
      const a=j*w*.222;
      beamBetween(p(a,0),p(a,rise*(1-Math.abs(a)/w)),.051);
    }
    beamBetween(p(-w*.645,rise*.355),p(w*.645,rise*.355),.047);
  }

  const edge=west?L:L-w;
  for(const s of [-1,1]){
    if(s===-1&&west){
      slope(0,1,s,0,()=>-L,v=>-v);
      slope(0,1,s,0,v=>v,()=>L);
      for(const t of [-1,1]){
        slope(-1,0,0,t,v=>v,()=>x-west);
        fascia([west,z+t*w],[x-w,z+t*w],[0,0,t]);
        fascia([x-w,z+t*w],[x-w,z+t*L],[-1,0,0]);
        column(west+.294,z+t*(w-.326),0,t);
        column(x-w+.317,z+t*(w-.326),-1,t);
      }
      beamBetween([x,H,z],[west,H,z],.104,trim);
      gable(west,z,0,1);
    }else{
      slope(0,1,s,0,()=>-L,v=>west?L:edge+v);
      fascia([x+s*w,z-L],[x+s*w,z+L],[s,0,0]);
      column(x+s*(w-.317),z,s,0);
    }
    for(const t of [-1,1]){
      column(x+s*(w-.317),z+t*(L-.309),s,t);
      if(west)column(x+s*(w-.317),z+t*(L*.624),s,0);
    }
  }
  beamBetween([x,H,z-L],[x,H,z+edge],.104,trim);
  gable(x,z-L,1,0);
  if(west)gable(x,z+L,1,0);
  else slope(1,0,0,1,v=>-v,v=>v,edge);
  for(const t of [-1,1])fascia([x-w,z+t*L],[x+w,z+t*L],[0,0,t]);
}

export function gardenFrames(W){
  frames.forEach((frame,index)=>build(W,frame,index));
}
