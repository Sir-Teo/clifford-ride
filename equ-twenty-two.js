// 翠湖二十二路. A short splay between the brick court and the gate in
// the 福荫路 fence. Fit to the actual gap in fuyin-road.js. See equ-belts.md.
const left=400.32,right=410.02;
const mid=x=>222.45-.75*Math.max(0,405-x);
const half=x=>2.08+.30*Math.max(0,x-408);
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
  for(const x of [401.5,402.7,403.9,405,405.31,408,409,right]){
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
    return [[.25,-.13],[.75,-.22-.14*Math.cos(a*3)],[.608,.181],[.004,.36]]
      .map(([r,h])=>[x+Math.cos(a)*r,y+h,z+Math.sin(a)*r]);
  };
  let a=edge(0);
  for(let i=1;i<=8;i++){
    const b=edge(i),d=(i-.5)*Math.PI/4;
    for(let j=0;j<3;j++){
      const h=(j-1)*1.18,w=Math.cos(h);
      B.quad(a[j],a[j+1],b[j+1],b[j],[w*Math.cos(d),Math.sin(h),w*Math.sin(d)],
        [[0,j*.25],[0,(j+1)*.25],[.35,(j+1)*.25],[.35,j*.25]],[.71,.96,.58]);
    }
    a=b;
  }
}

// Round the low hedge back from the pillar to the existing planting.
// The longer south return meets the bed beside the notice cases.
function corner(B,ground,d){
  const top=[.79,1,.64],face=[.56,.81,.49],end=d>0?4.66:4.13;
  let last;
  for(const [x,t] of [[408.02,2.55],[408.89,2.84],[409.65,3.34],[409.83,end-.54],[d>0?409.77:408.1,end]]){
    const z=222.45+d*t;
    const p=(u,h)=>[u,ground(u,z)+h,z];
    const row=[p(407.9,.535),p(x,.554),p(x,-.069)];
    if(last)for(let j=0;j<2;j++){
      const q=[last[j],row[j],row[j+1],last[j+1]];
      if(d<0)q.reverse();
      const u=x-last[1][0],v=t-Math.abs(last[1][2]-222.45),r=Math.hypot(u,v);
      B.quad(...q,j?[v/r,0,-d*u/r]:[0,1,0],
        q.map(([x,y,z])=>[x+z*d,z-y]),j?face:top);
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
    corner(buf('hedge',x,z),ground,d);

    const back=z+d*(d===1?1.24:1);
    box('hedge',x,ground(x,back)-.18,back,.92,1.88,d===1?1.72:1.25,[.71,.95,.66]);
    solid(x,back,.92,d===1?1.72:1.25);
    // Both leaves are swung in towards the apartment lane.
    const Z=z-d*.419,X=x-1.29;
    for(const h of [.15,1.52])box('metal',X,y+h,Z,1.94,.061,.066,metal);
    for(const t of [-.94,.94])box('metal',X+t,y+.09,Z,.074,1.57,.074,metal);
    // The two diagonal runs use the existing double-sided rail sheet.
    for(const s of [-1,1]){
      const v=Z+s*.011,k=s*.186;
      const p=[[X-.94,y+.19,v],[X+.94,y+.19,v],[X+.94,y+1.54,v],[X-.94,y+1.54,v]];
      buf('rail',X,Z).quad(...p,[0,0,1],[[0,0],[.75,0],[.75+k,1],[k,1]],lin(metal));
    }
    solid(X,Z,1.95,.08);
  }
}
