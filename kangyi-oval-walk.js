// The light diagonal on the inside of 康怡径. Stop where the path
// disappears into the grove. The lawn east of it stays continuous.
const start=-378.38,end=-353.18,n=24,dx=(end-start)/n;
export const ovalMouth=[start,475.3];
const rows=Array.from({length:n+1},(_,i)=>{
  const t=i/n;
  return [start+i*dx,ovalMouth[1]+5.53*t-.61*Math.sin(2*Math.PI*t),i?.085:.144];
});

export function ovalLift(x,z){
  if(x<start||x>end||z<474||z>482)return 0;
  const f=(x-start)/dx,i=Math.min(n-1,Math.floor(f)),t=f-i;
  const [,v,y]=rows[i],[,V,Y]=rows[i+1];
  return Math.abs(z-v-(V-v)*t)<=.79?y+(Y-y)*t:0;
}

export function ovalWalk({ground,buf}){
  const pave=buf('pave',start,475),rim=[.628,.377,.307],sand=[.67,.82,.767];
  const panel=(q,c,n=[0,1,0])=>pave.quad(...q,n,q.map(([x,,z])=>c===sand?[(x+z)*.57,(z-x)*.57]:[x*.8,z*.8]),c);
  function edge(a,b){
    const down=([x,y,z])=>[x,y-.19,z],x=b[0]-a[0],z=b[2]-a[2],d=Math.hypot(x,z);
    panel([down(a),a,b,down(b)],[.465,.388,.324],[z/d,0,-x/d]);
  }
  const cross=([x,z,h])=>[-.79,-.694,.694,.79].map(d=>[x,ground(x,z+d)+h,z+d]);
  let a=cross(rows[0]);
  for(let i=1;i<=n;i++){
    const b=cross(rows[i]);
    for(let j=0;j<3;j++){
      // A single rose course crosses the diagonal pavers every third
      // section. Split the surface so neither material overlaps.
      if(j===1&&i%3===0&&i<n){
        const inset=k=>b[k].map((v,m)=>v+(a[k][m]-v)*.096/dx);
        const l=inset(1),r=inset(2);
        panel([a[1],a[2],r,l],sand);
        panel([l,r,b[2],b[1]],rim);
      }else panel([a[j],a[j+1],b[j+1],b[j]],j===1?sand:rim);
      if(i===1)edge(a[j+1],a[j]);
      if(i===n)edge(b[j],b[j+1]);
    }
    edge(a[0],b[0]);
    edge(b[3],a[3]);
    a=b;
  }
}
