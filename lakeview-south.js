// The later, street-facing row on 湖景一街. The two breaks in the
// dividers lead to the back of this apron, not through the estate line.
const banks=[[-82,-14,25],[-3.4,30.2,12],[35.6,75.4,14]];
const axis=x=>849.3+(117.3-x)*.2/238.9;
const height=d=>.093+.068*Math.max(0,Math.min(1,(6.6-d)/2.4));

// The rear paving follows the diagonal bank, then narrows to a return
// behind the second break in the hedge. Stop inside the estate polygon.
const rear=x=>x< -78||x>39?0:Math.max(19.15,Math.min(33.6,33.6-(x+43)*14.45/55));

export function southBayCut(i,x,z){
  return i===647&&x>=-82&&x<=75.4&&z>853&&z<856;
}

export function southBayLift(x,z){
  if(x< -82.001||x>75.401||z<853||z>884)return 0;
  const d=z-axis(x);
  return d>=4.169&&d<=Math.max(13.85,rear(x))+.001?height(d):0;
}

export function southBays(W,compact){
  const {ground,buf,lin,walls}=W;
  const grey=lin('#b1aea3'),cream=lin('#d8cbb4'),white=lin('#eeeece');
  const at=(x,d,h)=>{
    const z=axis(x)+d;
    return [x,ground(x,z)+height(d)+h,z];
  };
  function flat(m,l,r,a,b,c,h=0,A=a,B=b){
    const p=[at(l,a,h),at(l,b,h),at(r,B,h),at(r,A,h)];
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
      // The pale edge around the beds is visible from above. Estimate
      // a low stone border, sinking its foot below the local crossfall.
      const edge=buf('pave',mid,861);
      function side(x,z,X,Z,normal,len){
        const base=at(x,z,.14),end=at(X,Z,.14);
        edge.quad(at(x,z,-.04),at(X,Z,-.04),end,base,normal,
          [[0,0],[len*.29,0],[len*.29,.052],[0,.052]],cream);
        m.quad(base,end,at(X,Z,.414),at(x,z,.414),normal,
          [[0,0],[len,0],[len,.274],[0,.274]],c);
      }
      const steps=Math.ceil((r-l)/8);
      for(let i=0;i<steps;i++){
        const u=l+(r-l)*i/steps,v=l+(r-l)*(i+1)/steps;
        flat(m,u,v,d-.39,d+.39,c,.414);
        side(u,d+.39,v,d+.39,[0,0,1],v-u);
        side(v,d-.39,u,d-.39,[0,0,-1],v-u);
      }
      side(l,d-.39,l,d+.39,[-1,0,0],.78);
      side(r,d+.39,r,d-.39,[1,0,0],.78);
    }
  }
  // Tessellate the falling surface in bands. No kerb cuts through the
  // two openings or between the rear bays and their manoeuvring aisle.
  for(const [l,r] of [[-78,-43],[-43,12],[12,39]]){
    const cols=Math.ceil((r-l)/(compact?6:4)),rows=Math.ceil((rear(l)-13.85)/(compact?6:4));
    for(let i=0;i<cols;i++){
      const a=l+i*(r-l)/cols,b=l+(i+1)*(r-l)/cols;
      const floor=buf('kerb',a,867);
      const da=(rear(a)-13.85)/rows,db=(rear(b)-13.85)/rows;
      for(let j=0;j<rows;j++)flat(floor,a,b,13.85+j*da,13.85+(j+1)*da,grey,0,13.85+j*db,13.85+(j+1)*db);
    }
  }
  // Parallel lines in the aerial resolve the west bank of bays.
  for(const [l,count,d] of [[-77,22,14.05],[-70,9,27.55]]){
    const paint=buf('paint',l,axis(l)+d);
    for(let i=0;i<=count;i++){
      const x=l+2.75*i;
      flat(paint,x-.039,x+.039,d,d+5.15,white,.019);
    }
  }
  for(const [x,d,k] of [[-70.125,16.65,0],[-42.625,16.65,3],[-31.625,16.65,1],
    [-65.875,30.15,2],[-60.375,30.15,0],[-52.125,30.15,3]]){
    cars.push({x,z:axis(x)+d,k:4,s:d<20?0:Math.PI,c:colours[k],parkModel:k});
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
  // Follow the bank with the displaced trees. Keep the original order
  // but spread the clustered trunks so they do not overlap one another.
  const row=[];
  for(const t of items){
    if(t.k>2||t.x< -78||t.x>39||t.z<863)continue;
    const edge=axis(t.x)+rear(t.x);
    if(t.z>edge+1.2)continue;
    if(t.k===2)t.z=edge+.62;
    else row.push(t);
  }
  row.sort((a,b)=>a.x-b.x);
  for(let i=0;i<row.length;i++){
    const t=row[i];
    t.x=.4*t.x+.6*(-76+114*(i+.5)/row.length);
    t.z=axis(t.x)+rear(t.x)+.62;
  }
}

export function southBayDrive(x,z){
  if(x< -82||x>75.4||z<852||z>884)return false;
  const d=z-axis(x);
  if(d<10)return d>3;
  if(d>=13.85)return d<=rear(x);
  return x> -14&&x< -3.4||x>30.2&&x<35.6;
}
