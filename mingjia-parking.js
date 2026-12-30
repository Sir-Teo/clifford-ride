// 2017 Baidu west-facing views show pull-in parking below the south
// wing. Keep both through lanes and the pavement on 268 clear. See
// docs/east-approach-walk.md for limits of the parking evidence.
const angle=Math.atan2(44.3,104.9),c=Math.cos(angle),s=Math.sin(angle);
const u=(x,z)=>46+(x-923.6)*c+(z+499.2)*s;
const v=(x,z)=>(x-923.6)*s-(z+499.2)*c;
const point=(a,b)=>[923.6+c*(a-46)+s*b,-499.2+s*(a-46)-c*b];
// Blend up from the dropped crossing. Ease the uphill grade beneath
// the wheels and let the slab meet the lawn at the back.
const lift=b=>b<=6.6?.175:b<8.1?.175+.175*(b-6.6)/1.5:.35-.058*(b-8.1);
const left=13,pitch=3.1,right=left+5*pitch,back=13.65;
export function mingjiaBayLift(x,z){
  if(x<893||x>916||z< -527||z> -508)return 0;
  const a=u(x,z),b=v(x,z);
  return a>=left&&a<=right&&b>=4.5&&b<=back?lift(b):0;
}

function relocate(items){
  const row=[[913.6,-591.1],[909,-579.6],[906.7,-573.8],[897.6,-550.8],[895.3,-545]];
  for(const t of items){
    if(t.x<892||t.x>917||t.z< -593||t.z> -508)continue;
    if(t.k===4){
      const i=row.findIndex(([x,z])=>x===t.x&&z===t.z);
      if(i<0)continue;
      [t.x,t.z]=point(left+(i+.5)*pitch,10.75);
      t.s=-angle;
    }else if(t.k<=2){
      const a=u(t.x,t.z),b=v(t.x,t.z);
      if(a>left-.8&&a<right+.8&&b>6.45&&b<back+.3)
        [t.x,t.z]=point(a,t.k===2?back+.55:back+1.44);
    }
  }
}
export function mingjiaParking({ground,buf,lin},items){
  if(items)return relocate(items);
  const slab=buf('kerb',905,-516),paint=buf('paint',905,-516);
  const grey=lin('#beb8ac'),white=lin('#ede7cd');
  function flat(m,a,b,A,B,color,h=0){
    const p=[[a,b],[A,b],[A,B],[a,B]].map(([i,j])=>{
      const [x,z]=point(i,j);
      return [x,ground(x,z)+lift(j)+h,z];
    });
    m.quad(...p,[0,1,0],p.map(([x,,z])=>[x*.32,z*.32]),color);
  }
  for(const a of [left,right]){
    const edge=(b,h)=>{const [x,z]=point(a,b);return [x,ground(x,z)+h,z]};
    for(const [l,r] of [[6.6,8.1],[8.1,back]]){
      const k=a===left?-1:1;
      slab.quad(edge(l,-.03),edge(r,-.03),edge(r,lift(r)),edge(l,lift(l)),
        [k*c,0,k*s],[[0,0],[1,0],[1,1],[0,1]],grey);
    }
  }
  for(let i=0;i<=5;i++){
    const a=left+i*pitch;
    if(i<5){
      flat(slab,a,6.6,a+pitch,8.1,grey);
      flat(slab,a,8.1,a+pitch,back,grey);
    }
    const line=Math.max(left,Math.min(right-.078,a-.039));
    flat(paint,line,8.2,line+.078,13.35,white,.02);
  }
}
