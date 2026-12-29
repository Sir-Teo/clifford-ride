// The four broad gardens north of the crossing at z 609. In the
// 2022 west-facing flight the dark curved pool is second from right.
const blue=['#42b0c5','#337fa0','#277792','#489899'];
const broad=['#6bc4d0','#23598d','#50b6ca','#387e99'];
export const poolTone=s=>s.front===-1&&s.index===7?'#18599c':
  s.front===-1&&s.index===8?'#53c4b1':s.front===-1&&s.group===2?broad[s.j]:
  s.pool.type==='o'?'#457f89':blue[s.index%4];

// Same horizontal inlay for both renderers, inside the existing water
// boundary. Use the plain batch to avoid rippling the pale ring.
export function basinRing({buf,lin},s){
  if(s.front!==-1||s.index!==11)return;
  const [l,,r]=s.pool.bounds;
  const x=(l+r)/2,y=s.base+s.deck+.061,z=s.z;
  const b=buf('plain',x,z),tint=lin('#efede0'),first=b.nv;
  const n=20;
  for(let i=0;i<n;i++){
    const a=i*2*Math.PI/n,c=Math.cos(a),d=Math.sin(a);
    for(const r of [1.28,1.5])b.v(x+r*c,y,z+r*d,0,1,0,c,d,...tint);
  }
  for(let i=0;i<n;i++){
    const u=first+i*2,v=first+(i+1)%n*2;
    b.tri(u,v,u+1,u+1,v,v+1);
  }
}
