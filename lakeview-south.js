// The later, street-facing row on 湖景一街. The two breaks in the
// dividers lead to the back of this apron, not through the estate line.
const banks=[[-82,-14,25],[-3.4,30.2,12],[35.6,75.4,14]];
const axis=x=>849.3+(117.3-x)*.2/238.9;
const height=d=>.093+.068*Math.max(0,Math.min(1,(6.6-d)/2.4));

export function southBayCut(i,x,z){
  return i===647&&x>=-82&&x<=75.4&&z>853&&z<856;
}

export function southBayLift(x,z){
  if(x< -82.001||x>75.401||z<853||z>864)return 0;
  const d=z-axis(x);
  return d>=4.169&&d<=13.851?height(d):0;
}

export function southBays(W,compact){
  const {ground,buf,lin,walls}=W;
  const grey=lin('#b1aea3'),cream=lin('#d8cbb4'),white=lin('#eeeece');
  const at=(x,d,h)=>{
    const z=axis(x)+d;
    return [x,ground(x,z)+height(d)+h,z];
  };
  function flat(m,l,r,a,b,c,h=0){
    const p=[at(l,a,h),at(l,b,h),at(r,b,h),at(r,a,h)];
    m.quad(...p,[0,1,0],p.map(([x,,z])=>[x*.29,z*.29]),c);
  }
  // Fit the southward crossfall through all four bands so the wheels
  // and paint sit on the same surface on both sides of each gap.
  const n=compact?34:52;
  for(let i=0;i<n;i++){
    const l=-82+157.4*i/n,r=l+157.4/n,x=(l+r)/2;
    const m=buf('kerb',x,856);
    flat(m,l,r,4.17,6.6,grey);
    flat(m,l,r,6.6,10,grey);
    flat(buf('pave',x,861),l,r,10,13.85,cream);
  }
  const cars=[];
  const colours=[[.84,.86,.82],[.032,.032,.036],[.53,.56,.58],[.082,.103,.14]];
  for(const [a,b,count] of banks){
    const mid=(a+b)/2,paint=buf('paint',mid,856),pitch=(b-a)/count;
    for(let i=0;i<=count;i++){
      const x=a+i*pitch;
      flat(paint,x-.044,x+.044,4.72,6.6,white,.023);
      flat(paint,x-.044,x+.044,6.6,9.9,white,.023);
      if(i>=count||i%5!==1)continue;
      const u=x+pitch/2,j=cars.length;
      cars.push({k:4,x:u,z:axis(u)+7.14,s:j%3?Math.PI:0,
        c:colours[j%4],parkModel:[0,1,4,3,2][j%5]});
    }
    // Two thin beds flank the uninterrupted 2 m footway. End each
    // return shy of the north–south walk and keep both crossings clear.
    for(const d of [10.49,13.39]){
      const l=a+.22,r=b-.22;
      walls.push([l,axis(l)+d,r,axis(r)+d]);
      const m=buf('hedge',mid,861),c=lin(d<11?'#809151':'#768646');
      const steps=Math.ceil((r-l)/4);
      for(let i=0;i<steps;i++){
        const u=l+(r-l)*i/steps,v=l+(r-l)*(i+1)/steps;
        flat(m,u,v,d-.39,d+.39,c,.414);
        for(const s of [-1,1]){
          const z=d+s*.39,x=s===1?u:v,y=s===1?v:u;
          m.quad(at(x,z,0),at(y,z,0),at(y,z,.414),at(x,z,.414),
            [0,0,s],[[0,0],[v-u,0],[v-u,.414],[0,.414]],c);
        }
      }
      for(const x of [l,r]){
        const s=x===l?-1:1,p=d-.39*s,q=d+.39*s;
        m.quad(at(x,p,0),at(x,p,.414),at(x,q,.414),at(x,q,0),
          [s,0,0],[[0,0],[0,.414],[.78,.414],[.78,0]],c);
      }
    }
  }
  return cars;
}

export function southBayVerge(items){
  for(const t of items){
    if(t.k>3||t.x< -83||t.x>76.2||t.z<853||t.z>863.7)continue;
    const bank=banks.find(([a,b])=>t.x>=a+.7&&t.x<=b-.7);
    if(!bank||t.k<2){
      t.z=axis(t.x)+(t.k===1?15.15:t.k===2?14.73:16.5);
      continue;
    }
    t.z=axis(t.x)+10.49;
    if(t.k===2){t.s=Math.min(.59,t.s);t.lift=.25}
  }
}
