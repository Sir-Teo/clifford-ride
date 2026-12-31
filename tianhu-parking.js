// Pull-in parking at the eastern end of 第十九街. The 2017 views show
// cars facing the road. Keep the original slots in the car batch, with
// the planted gap opposite the lamp and each door path left open.
const groups=[[1252.3,3,3,-1],[1271,5,2.4,1],[1285.87,5,2.4,1]];
const axis=x=>81+(1322.8-x)*.6/153;
const depth=12.72;
const lift=d=>.16+Math.max(0,d-7.1)*.011;
export function tianhuBayLift(x,z){
  if(x<1251||x>1298||z<68||z>95)return 0;
  const d=Math.abs(axis(x)-z);
  if(d<5||d>depth)return 0;
  for(const [start,n,pitch,sign] of groups)if(x>=start&&x<=start+n*pitch&&(z-axis(x))*sign>0)return lift(d);
  return 0;
}

const row=[[1333.4,66.9],[1350.2,49.3],[1353.7,44.7],[1365.9,11],[1366.6,4.9],
  [1366.4,-19.5],[1366.3,-38.1],[1363,-45.7],[1345.3,-46.6],[1332.9,-46.6],
  [1308.1,-46.4],[1289.5,-46.3],[1273.8,-41]];
function relocate(items){
  for(const t of items){
    if(t.x<1250||t.x>1367||t.z< -47||t.z>95)continue;
    if(t.k===4){
      const i=row.findIndex(([x,z])=>x===t.x&&z===t.z);
      if(i<0)continue;
      let j=i;
      for(const [x,n,pitch,sign] of groups){
        if(j>=n){j-=n;continue}
        t.x=x+(j+.5)*pitch;
        t.z=axis(t.x)+sign*10;
        t.s=sign>0?Math.PI:0;
        break;
      }
    }else if(t.k<=2&&tianhuBayLift(t.x,t.z)){
      const sign=Math.sign(t.z-axis(t.x));
      if(t.x===1293.6&&t.z===92.6)t.x=1296.4;
      t.z=axis(t.x)+sign*(t.k===2?13.15:13.56);
    }
  }
}

export function tianhuParking({ground,buf,lin},items){
  if(items)return relocate(items);
  const floor=buf('kerb',1270,71),paint=buf('paint',1270,71);
  const grey=lin('#bcb7ac'),white=lin('#eee7cf');
  let side;
  const p=(x,d,h=lift(d))=>{
    const z=axis(x)+side*d;
    return [x,ground(x,z)+h,z];
  };
  const uv=[[0,0],[1,0],[1,1],[0,1]];
  for(const [left,n,pitch,sign] of groups){
    side=sign;
    const right=left+n*pitch;
    for(let i=0;i<=n;i++){
      const a=left+pitch*i,x=Math.max(left,Math.min(a-.04,right-.08));
      // The worn dividers sit just above the apron, short of both edges.
      const line=[7.36,12.55].flatMap((d,j)=>{
        const h=lift(d)+.009;
        return j?[p(x+.08,d,h),p(x,d,h)]:[p(x,d,h),p(x+.08,d,h)];
      });
      if(side>0)line.reverse();
      paint.quad(...line,[0,1,0],line.map(([x,,z])=>[x*.32,z*.32]),white);

      // Share the two top corners between spaces. Keep the planted
      // edge separate so it has a sharp normal and continuous texture.
      const near=p(a,7.1),far=p(a,depth),k=floor.nv;
      for(const q of side>0?[far,near]:[near,far])
        floor.v(...q,0,1,0,q[0]*.32,q[2]*.32,...grey);
      floor.v(...p(a,depth,-.02),0,0,side,a*.32,0,...grey);
      floor.v(...far,0,0,side,a*.32,1,...grey);
      if(i){
        floor.tri(k-4,k,k+1,k-4,k+1,k-3);
        if(side>0)floor.tri(k+2,k-1,k-2,k+2,k+3,k-1);
        else floor.tri(k+2,k-2,k-1,k+2,k-1,k+3);
      }
    }
    for(const x of [left,right]){
      const [a,b]=(x===left)===(side<0)?[depth,7.1]:[7.1,depth];
      floor.quad(p(x,a,-.02),p(x,b,-.02),p(x,b),p(x,a),[x===left?-1:1,0,0],uv,grey);
    }
  }
}
