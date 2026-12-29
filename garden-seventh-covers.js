// South-facing side yards of the four blocks north of 七街.
// The three slots have different cover heights in the flight at 14–16 s.
// Draw one soffit and fascias per slot, without closing the space below.
const covers=[
  [3.12,'#327556','#73958c','#4c6158'],
  [.48,'#a5bec0','#bac1c3','#687777'],
  [6.20,'#dbd4ba','#e4dfce','#b9b7a8']
];
const uv=[[0,0],[1,0],[1,1],[0,1]];
export function seventhCovers({buf,lin},{x,z,rowPlan:{column}},eave,a,b){
  const spec=covers[column];
  if(!spec)return;
  const [drop,left,right,rim]=spec;
  const mid=x+19.05/2,l=x+a-.028,r=2*mid-l;
  const top=eave-drop,low=top-.146,south=z+b-.03;
  const metal=buf('metal',mid,z+3),frame=lin(rim);
  const Q=(A,B,C,D,N,c)=>metal.quad(A,B,C,D,N,uv,c);
  const strip=(x0,x1,z0,z1,h,c)=>Q([x0,h,z0],[x0,h,z1],[x1,h,z1],[x1,h,z0],[0,1,0],c);
  strip(l,mid,z,south,top,lin(left));
  strip(mid,r,z,south,top,lin(right));
  Q([l,low,z],[r,low,z],[r,low,south],[l,low,south],[0,-1,0],lin(right));
  Q([l,low,south],[r,low,south],[r,top,south],[l,top,south],[0,0,1],frame);
  Q([r,low,z],[l,low,z],[l,top,z],[r,top,z],[0,0,-1],frame);
  strip(mid-.04,mid+.04,z,south,top+.012,frame);
  // The low eastern cover reads as a plain, light-coloured sheet.
  if(column===2)return;
  for(let i=0;i<=5;i++){
    const t=z+i*(south-z-.075)/5;
    strip(l,r,t,t+.075,top+.023,frame);
    Q([l,low-.017,t],[r,low-.017,t],[r,low-.017,t+.075],[l,low-.017,t+.075],[0,-1,0],frame);
  }
}
