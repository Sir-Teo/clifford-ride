// 翠湖二十二路. A short splay between the brick court and the gate in
// the 福荫路 fence. Fit to the actual gap in fuyin-road.js. See equ-belts.md.
const left=400.32,right=410.02;
const mid=x=>222.45-.75*Math.max(0,405-x);
const half=x=>2.08+.65*Math.max(0,x-408);
const rise=x=>.139+.135*(x-left)/(right-left);
export function equGateLift(x,z){
  if(x<left||x>right||z<216||z>226||Math.abs(z-mid(x))>half(x))return 0;
  return rise(x);
}

export function equGatePath({buf,ground},lin){
  const B=buf('pave',407,222),pale=lin('#bdbdc0'),lip=lin('#aaa7a2');
  const section=x=>{
    const z=mid(x),r=half(x);
    return [-r,-r+.15,r-.15,r].map(d=>[x,ground(x,z+d)+rise(x),z+d]);
  };
  let a=section(left);
  for(const x of [401.88,403.44,405,405.31,408,right]){
    const b=section(x);
    for(let i=0;i<3;i++){
      if(i===1&&x===405.31){
        // Embed the worn threshold in the paving. The two ends retain
        // diagonal stripes and the middle is bleached almost grey.
        const step=(half(x)*2-.3)/14,Z=mid(x)-half(x)+.15;
        const edge=(u,j)=>{
          const z=Z+j*step+(j&&j<14?(u-x+.155)*.66:0);
          return [u,ground(u,z)+rise(u),z];
        };
        for(let j=0;j<14;j++){
          const p=[edge(405,j),edge(405,j+1),edge(x,j+1),edge(x,j)];
          const c=j<4||j>9?['#494641','#edc461']:['#89867c','#aca792'];
          B.quad(...p,[0,1,0],p.map(([x,,z])=>[x*.65,z*.65]),lin(c[j%2]));
        }
        continue;
      }
      const p=[a[i],a[i+1],b[i+1],b[i]];
      B.quad(...p,[0,1,0],p.map(([x,,z])=>[x*.65,z*.65]),i===1?pale:lip);
    }
    for(const i of [0,3]){
      const u=a[i],v=b[i],toe=([x,y,z])=>[x,y-.39,z];
      const p=[u,v,toe(v),toe(u)];
      if(i)p.reverse();
      B.quad(...p,[0,0,i?1:-1],p.map(([x,y])=>[x,y]),lip);
    }
    a=b;
  }
  // Circular lid visible on the street side of the north pillar.
  const q=(u,v)=>{
    const x=408.92+u*.386,z=221.11+v*.386;
    return [x,ground(x,z)+rise(x)+.009,z];
  };
  buf('iron',408.92,221.11).quad(q(-1,-1),q(-1,1),q(1,1),q(1,-1),
    [0,1,0],[[0,0],[0,1],[1,1],[1,0]],[.82,.79,.78]);
}

// Clipped foliage over the pier lamps. Reuse the hedge atlas.
function crown(B,x,y,z){
  const edge=i=>{
    const a=i*Math.PI/4;
    return [[.25,-.13],[.75,-.22-.14*Math.cos(a*3)],[.608,.181]]
      .map(([r,h])=>[x+Math.cos(a)*r,y+h,z+Math.sin(a)*r]);
  };
  let a=edge(0);
  for(let i=1;i<=8;i++){
    const b=edge(i),d=(i-.5)*Math.PI/4;
    for(let j=0;j<2;j++){
      const h=(j-1)*1.18,w=Math.cos(h);
      B.quad(a[j],a[j+1],b[j+1],b[j],[w*Math.cos(d),Math.sin(h),w*Math.sin(d)],
        [[0,j*.25],[0,(j+1)*.25],[.35,(j+1)*.25],[.35,j*.25]],[.71,.96,.58]);
    }
    // Single triangle at the apex instead of a tiny flat ring.
    const k=B.nv;
    for(const p of [a[2],[x,y+.36,z],b[2]])
      B.v(...p,.29*Math.cos(d),.957,.29*Math.sin(d),p[0]-x,p[2]-z,.71,.96,.58);
    B.tri(k,k+1,k+2);
    a=b;
  }
}

// Red vertical panels on the south return, below a trailing green edge.
// See docs/equ-screen.md. The dark joints reuse the street rail mask.
function screen({buf,box,ground,lin}){
  const x=407.94,y=ground(x,227.1),a=225.33,b=228.93;
  box('plain',x-.09,y-.09,(a+b)/2,.18,1.93,b-a,'#803d31');
  const p=(z,h)=>[x+.012,y+h,z];
  buf('rail',x,a).quad(p(a,.15),p(a,1.82),p(b,1.82),p(b,.15),[1,0,0],
    [[0,0],[0,1],[3,1],[3,0]],lin('#402920'));
  const leaves=buf('hedge',x,a);
  let prev;
  for(const [u,low,high] of [[0,.88,1.98],[.22,1.42,2.01],[.54,1.57,1.9],
    [1.42,1.46,1.94],[1.89,1.61,2.06],[2.3,1.34,1.91],[2.53,1.31,1.88],[3.6,1.51,1.93]]){
    const edge=[[x+.116,y+low,a+u],[x+.03,y+high,a+u]];
    if(prev){
      const q=[prev[0],prev[1],edge[1],edge[0]];
      leaves.quad(...q,[.95,.31,0],q.map(([,h,z])=>[z,h]),[.36,.56,.31],undefined,[.5,1,1,.5]);
    }
    prev=edge;
  }
}

// Round the low hedge back from the pillar to the existing planting.
// The longer south return meets the bed beside the notice cases.
function corner(B,stone,ground,d){
  const top=[.79,1,.64],face=[.56,.81,.49],end=d>0?4.66:4.13;
  let last;
  for(const [x,t] of [[408.02,2.55],[408.89,2.84],[409.65,3.34],[409.83,end-.54],[d>0?409.77:408.1,end]]){
    const z=222.45+d*t;
    const p=(u,h)=>[u,ground(u,z)+h,z];
    // The pale edging rises just above the pavement before the hedge.
    const row=[p(407.9,.535),p(x,.554),p(x,.354),p(x,-.069)];
    if(last)for(let j=0;j<3;j++){
      const q=[last[j],row[j],row[j+1],last[j+1]];
      if(d<0)q.reverse();
      const u=x-last[1][0],v=t-Math.abs(last[1][2]-222.45),r=Math.hypot(u,v);
      const batch=j===2?stone:B;
      batch.quad(...q,j?[v/r,0,-d*u/r]:[0,1,0],
        q.map(([x,y,z])=>[x+z*d,z-y]),j===2?[.48,.44,.39]:j?face:top);
    }
    last=row;
  }
}

export function equGate({ground,solid,box,buf,lin}){
  const x=407.53,metal='#3b3632',stone='#d9b9a6';
  for(const d of [-1,1]){
    const z=222.45+d*2.47,y=ground(x,z)+rise(x);
    box('plain',x,y-.42,z,.84,.72,.82,'#957c68');
    box('plain',x,y+.3,z,.73,1.91,.72,stone);
    box('plain',x,y+2.21,z,.84,.11,.82,'#ae9581');
    solid(x,z,.84,.82);
    box('metal',x+.43,y+1.28,z,.15,.46,.2,metal);
    box('plain',x+.52,y+1.35,z,.08,.27,.16,'#edd8ac');
    box('metal',x+.5,y+1.62,z,.24,.08,.27,metal);
    crown(buf('hedge',x,z),x,y+2.37,z);
    corner(buf('hedge',x,z),buf('plain',x,z),ground,d);

    const back=z+d*(d===1?1.24:1);
    if(d===1)screen({buf,box,ground,lin});
    else box('hedge',x,ground(x,back)-.18,back,.92,1.88,1.25,[.71,.95,.66]);
    solid(x,back,.92,d===1?1.72:1.25);
    // Both leaves are swung in towards the apartment lane.
    const Z=z-d*.419,X=x-1.29;
    // In the two oblique views the free stile rises above the hinge.
    box('metal',X,y+.15,Z,1.94,.074,.066,metal);
    for(const t of [-.94,.94])box('metal',X+t,y+.09,Z,.074,t<0?1.92:1.57,.074,metal);
    const grille=buf('rail',X,Z),ink=lin(metal);
    // Pinch the lattice at the waist, then fan out above the crossbar.
    for(const s of [-1,1]){
      const v=Z+s*.011;
      const pair=(u,h)=>[X+u,y+h,v];
      const rib=(l,r,L,R,a,b)=>grille.quad(pair(-.94,l),pair(.94,r),pair(.94,R),pair(-.94,L),
        [0,0,1],[[a,0],[.875+a,0],[.875+b,1],[b,1]],ink);
      rib(.19,.19,.94,.94,s*.178,0);
      rib(.94,.94,2,1.65,0,s*.213);
    }
    // Use the opaque band of the same double-sided sheet for the top edge.
    grille.quad([X-.94,y+2,Z-.035],[X-.94,y+2,Z+.035],[X+.94,y+1.65,Z+.035],
      [X+.94,y+1.65,Z-.035],[.183,.983,0],[[0,.034],[0,.04],[1,.04],[1,.034]],ink);
    solid(X,Z,1.95,.08);
  }
}
