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
  // Top-floor sunshades facing 七街, separate from the covers between
  // villas. The second house has the deepest projecting centre panel.
  const shades=buf('white',x,z),wall=z+b-.02;
  const panels=[
    [[-4.5,0,5,.75]],
    [[-7.85,-4.8,1,.55],[-4.75,.06,4,1.24],[.12,4.7,1,.82]],
    [[-7.73,-4.43,1,.59],[-4.38,.04,3,.83]]
  ][column];
  for(const [start,end,count,d] of panels){
    const h=eave-.64,front=wall+d,y=h-.2*d;
    const panel=(a,b,c,e,n,col)=>shades.quad(a,b,c,e,n,uv,lin(col));
    for(let i=0;i<count;i++){
      const a=x+start+(end-start)*i/count,r=x+start+(end-start)*(i+1)/count;
      panel([a,h,wall],[a,y,front],[r,y,front],[r,h,wall],[0,.981,.196],
        !column?(i%2?'#75887c':'#9eaea5'):i%2?'#d4d9cc':'#f0eee3');
    }
    const l=x+start,r=x+end;
    panel([l,y-.12,front],[r,y-.12,front],[r,y,front],[l,y,front],[0,0,1],'#edeade');
  }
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
