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
  const B=buf('pave',407,222),pale=lin('#c0bbb0'),lip=lin('#988d80');
  const section=x=>{
    const z=mid(x),r=half(x);
    return [-r,-r+.15,r-.15,r].map(d=>[x,ground(x,z+d)+rise(x),z+d]);
  };
  let a=section(left);
  for(const x of [401.5,402.7,403.9,405,406.5,408,409,right]){
    const b=section(x);
    for(let i=0;i<3;i++){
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
}

// Clipped foliage over the pier lamps. Reuse the hedge atlas.
function crown(B,x,y,z){
  const edge=i=>{
    const a=i*Math.PI/5;
    return [[.25,-.13],[.71,-.22-.14*Math.cos(a*3)],[.78,.056],[.54,.28],[.004,.34]]
      .map(([r,h])=>[x+Math.cos(a)*r,y+h,z+Math.sin(a)*r]);
  };
  let a=edge(0);
  for(let i=1;i<=10;i++){
    const b=edge(i),d=(i-.5)*Math.PI/5;
    for(let j=0;j<4;j++){
      const h=(j-1)*.72,w=Math.cos(h);
      B.quad(a[j],a[j+1],b[j+1],b[j],[w*Math.cos(d),Math.sin(h),w*Math.sin(d)],
        [[0,j*.25],[0,(j+1)*.25],[.35,(j+1)*.25],[.35,j*.25]],[.71,.96,.58]);
    }
    a=b;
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

    const back=z+d*(d===1?1.24:1);
    box('hedge',x,ground(x,back)-.18,back,.92,1.88,d===1?1.72:1.25,[.71,.95,.66]);
    solid(x,back,.92,d===1?1.72:1.25);
    // Both leaves are swung in towards the apartment lane.
    const Z=z-d*.419,X=x-1.29;
    for(const h of [.15,1.52])box('metal',X,y+h,Z,1.94,.061,.066,metal);
    for(const t of [-.94,.94])box('metal',X+t,y+.09,Z,.074,1.57,.074,metal);
    const p=[[X-.94,y+.19,Z],[X+.94,y+.19,Z],[X+.94,y+1.54,Z],[X-.94,y+1.54,Z]];
    buf('rail',X,Z).quad(...p,[0,0,1],[[0,0],[1,0],[1,1],[0,1]],lin(metal));
    solid(X,Z,1.95,.08);
  }
}
