// Two open pergolas seen from 环湖西路 in May 2017. The first connects
// surveyed footway 716, the second runs to the unsurveyed Hupan gap.
const gates=[441.9,524.3];
const axis=(x,z)=>z===441.9?z+(238.2-x)*.8/51.5:z;
const half=(x,z)=>(z===441.9?1.042:.78)+.37*Math.max(0,Math.min(1,(x-226)/5));
const lift=(x,z)=>z===441.9?.146:.075+.071*Math.min(1,(x-222)/3);
export function northGateCut(z){
  // Keep the two-metre approaches to the zebra at chainage 68.4
  // clear. Footway 716 meets the kerb at z=441.97, 2.82 m wide.
  return Math.abs(z-441.97)<1.49||Math.abs(z-524.3)<2.34;
}
export function northGateLift(x,z){
  if(x>=222&&x<=233.72)for(const centre of gates)
    if(Math.abs(z-axis(x,centre))<=half(x,centre))return lift(x,centre);
  return 0;
}
export function clearNorthGate(row){
  const [x,z,k,a]=row;
  // Clear the booth, the tiled path and the stop line at the crossing.
  if(x===2346&&z===5217&&k===4)return [x,5155,k,a];
  if(x===2310&&z===5247&&k===1)return [2278,5206,k,a];
  if(x===2299&&z===5242&&k===2)return [2287,5278,k,a];
  if(x===2299&&z===5264&&k===2)return [2278,5276,k,a];
  if(x===2226&&z===4402&&k===0)return [2240,4374,k,a];
  return row;
}

function booth({ground,box,solid}){
  const x=231.16,z=527.21,y=ground(x,z)+.11;
  const cream='#e5dbc2',glass='#324441',frame='#f0e5ce';
  box('plain',x,y-.25,z,2.18,.26,2.13,'#878279');
  box('plain',x,y,z,1.68,2.42,1.57,cream);
  box('plain',x,y+2.42,z,1.99,.21,1.88,frame);
  for(const h of [.21,.87,2.12,2.35])box('plain',x,y+h,z,1.73,.061,1.62,'#bcb49b');
  for(const side of [-1,1]){
    box('white',x+.846*side,y+.96,z,.038,1.12,1.13,glass);
    box('plain',x+.872*side,y+.96,z,.038,1.12,.058,frame);
    box('white',x,y+.96,z+.79*side,1.18,1.12,.031,glass);
    box('plain',x,y+.96,z+.815*side,.058,1.12,.037,frame);
  }
  solid(x,z,1.74,1.65);
}

export function northGates(W,compact,arch){
  const {buf,ground,lin,box,solid,cyl}=W;
  for(const z of gates){
    const mid=axis(224.8,z);
    arch(W,compact,mid);
    const row=x=>[-1,1].map(s=>{
      const v=axis(x,z)+s*half(x,z);
      return [x,ground(x,v)+lift(x,z),v];
    });
    let a=row(222);
    for(let i=1;i<=12;i++){
      const b=row(222+i*.976),p=[a[0],a[1],b[1],b[0]];
      buf('pave',222,z).quad(...p,[0,1,0],p.map(([x,,v])=>[x*.68,v*.68]),lin('#ded2bc'));
      a=b;
    }
    for(const s of [-1,1]){
      const v=mid+s*1.67;
      box('plain',222.8,ground(222.8,v)-.24,v,1.82,2.59,.24,'#ece6d7');
      solid(222.8,v,1.82,.24);
      for(let j=0;j<5;j++){
        const t=mid+s*(3.2+2.35*j),y=ground(222.81,t);
        box('hedge',222.81,y-.12,t,1.31,1.29+.14*Math.cos(j),2.41,'#78994d');
        box('hedge',223.69,y-.12,t,.84,.69,2.41,j%3?'#91b65b':'#67483f');
      }
      if(z===441.9){
        // Leave a rider-width opening between the steel posts.
        const t=axis(232,z)+s*1.16,y=ground(232,t)+.12;
        cyl('metal',232,y,t,.057,1.07,'#a9aeaa',8);
        solid(232,t,.12,.12);
      }
    }
  }
  booth(W);
}
