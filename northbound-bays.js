// The inner parking row and the northbound carriageway (17) diverge
// by nearly four metres from one end of the avenue to the other.
const west=-137.58,h=.138;
const runs=[[150,474.25],[492.55,837]];
const open=z=>z>=150&&z<=474.25||z>=492.55&&z<=837;
const lip=z=>z<179.6?-124.2+(z-179.6)*2.6/47.1-5.308:
  z<307.9?-124.2+(z-179.6)*.5/128.3-5.3:
  z<479.1?-123.7+(z-307.9)*.7/171.2-5.3:-123+(z-479.1)*1.4/370.4-5.3;

export function northboundLift(x,z){
  if(x<west||x>=-126||z<150||z>837||x>lip(z))return 0;
  if(open(z))return h;
  // The two existing crossing lanes have their own 13 cm surface.
  return z<475.44||z>491.2||z>481.05&&z<485.54?.112:0;
}

// Put the original lamps and small palms behind the row, leaving
// space between trunks, the mast, the two cross lanes and the artwork.
export function northboundVerge(items){
  const fixed=[],move=[];
  for(const t of items){
    const {x,z,k}=t;
    if(x< -143||x> -126||z<147||z>837||k>3)continue;
    if(x<west){
      if(k!==2)fixed.push(t);
    }else if(k===2){
      t.x=-139.12;
      if(!open(z))t.z=z<482?472.2:494.39;
      t.s*=.76;
    }else move.push(t);
  }
  for(const t of move){
    const x=t.k===3?-138.12:t.z===492?-140.45:-139.14;
    const z=t.z===483.9?494.1:Math.max(t.z,151.14);
    for(const d of [0,-1.12,1.12,-2.24,2.24,-3.36,3.36,-4.48,4.48]){
      const Z=z+d;
      if(!open(Z)||Z>238.7&&Z<245||Math.abs(Z-814)<1.4||
        Math.abs(x+139)<1&&Math.abs(Z+500-Math.round((Z+500)/45)*45)<1||
        fixed.some(p=>(x-p.x)**2+(Z-p.z)**2<.96))continue;
      t.x=x;t.z=Z;
      if(t.k===1)t.s*=.71;
      fixed.push(t);
      break;
    }
  }
}

export function northboundBays({ground,buf}){
  const at=(x,z,l=h)=>[x,ground(x,z)+l,z];
  const surface=(m,p,c,n=[0,1,0])=>buf(m,west,p[0][2]).quad(...p,n,p.map(([x,,z])=>[x*.31,z*.31]),c);
  const trim=[.47,.46,.4],concrete=[.79,.77,.73],green=[.46,.59,.37];
  for(const [a,b,l=h] of [...runs,[474.25,492.55,.112]]){
    for(let z=a;z<b;z+=2.5){
      const Z=Math.min(z+2.5,b);
      // Cross the old 7.5 cm median slab and meet the 15 cm road.
      const q=(j,v)=>at(west+(lip(v)-west+.093)*j/3,v,l);
      for(let j=0;j<3;j++)
        surface('lane',[q(j,z),q(j,Z),q(j+1,Z),q(j+1,z)],concrete);
    }
    if(l===h)for(const z of [a,b])surface('plain',[at(west,z,-.03),at(lip(z),z,-.03),
      at(lip(z),z),at(west,z)],trim,[0,0,z===a?-1:1]);
  }
  // A clipped green border is backed by the relocated understorey.
  // The photograph near the southern crossing shows a small break.
  for(const [a,b] of [[151,474],[493,813.48],[814.65,836]]){
    for(let z=a;z<b;z+=5){
      const Z=Math.min(z+5,b);
      const p=(v,l,d=0)=>at(west-d,v,l);
      const face=(l,r,m,c)=>surface(m,[p(z,l),p(z,r),p(Z,r),p(Z,l)],c,[1,0,0]);
      face(.06,.247,'kerb',trim);
      face(.247,.526,'hedge',green);
      surface('hedge',[p(z,.526,1.09),p(Z,.526,1.09),p(Z,.526),p(z,.526)],green);
      surface('hedge',[p(Z,.06,1.09),p(Z,.526,1.09),p(z,.526,1.09),p(z,.06,1.09)],green,[-1,0,0]);
    }
    for(const z of [a,b])surface('hedge',[at(west,z,.07),at(west-1.09,z,.07),
      at(west-1.09,z,.526),at(west,z,.526)],green,[0,0,z===a?-1:1]);
  }
  // White lines on the 2.9 metre pitch of the existing car centres.
  for(let i=0;i<237;i++){
    const z=151.45+i*2.9;
    if(z>473&&z<494)continue;
    const mark=(u,v)=>at(-134.9+u,z+v-.44*u,h+.014);
    for(let j=-1;j<=0;j++){
      const s=2.54*j,t=s+2.54;
      surface('paint',[mark(s,-.049),mark(s,.049),mark(t,.049),mark(t,-.049)],[.9,.88,.84]);
    }
  }
  // Recessed seams in the rectangular panels beside the asphalt.
  for(const z of [395.99,511.12,616.14]){
    const x=lip(z)-.32;
    for(let i=-4;i<=4;i++){
      const Z=z+i*.36;
      surface('plain',[at(x-2.08,Z-.024,.15),at(x-2.08,Z+.024,.15),
        at(x,Z+.024,.15),at(x,Z-.024,.15)],[.19,.19,.17]);
    }
  }
}
