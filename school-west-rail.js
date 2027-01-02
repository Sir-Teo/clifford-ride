// The two rows either side of Gate 5 on 学院路. See docs/xueyuan-road.md
// and docs/recreation-rail.md for the grilles, pier fittings and bicycle.
import {CylinderGeometry,RingGeometry,SphereGeometry,TorusGeometry} from './lib/three.module.min.js';
import {speed20} from './aqu-corner.js';
import {kerbBin} from './cuihu-gates.js';
import {clippedHedge} from './street-hedge.js';
import {looseStrip} from './loose-planting.js';
import {vergeSprays} from './xueyuan-planting.js';

const iron='#23272a',black='#171b1c',pearl='#eeeee6',trim='#d7d7cc',
  steel='#b3b9b8',edge='#90968e',bronze='#887752',pi=Math.PI;
const X=253.25,returnX=250.5;

// Open diamond petals as at Gate 5. Share each valley with the next
// petal. The double-sided metal batch carries both street and yard faces.
function rosette(W,x,y,z,colour){
  const b=W.buf('metal',x,z),c=W.lin(colour);
  const vertex=(a,d,t=0)=>b.v(x,y+d*Math.cos(a)-t*Math.sin(a),z+d*Math.sin(a)+t*Math.cos(a),
    -1,0,0,0,0,...c);
  const hub=vertex(0,0),first=vertex(-pi/8,.053);
  let left=first;
  for(let j=0;j<8;j++){
    const a=j*pi/4,tip=vertex(a,.104),right=j===7?first:vertex(a+pi/8,.053);
    const foot=vertex(a,.023),end=vertex(a,.08);
    for(const [outer,s] of [[left,-1],[right,1]]){
      const inner=vertex(a,.052,s*.011);
      b.tri(hub,foot,outer,foot,inner,outer,inner,end,outer,end,tip,outer);
    }
    left=right;
  }
}

const cast=new CylinderGeometry(.14,.14,.044,16);
const bezel=new RingGeometry(.107,.124,16);
function pier(W,x,z){
  const y=W.ground(x,z);
  const course=(h,w,H,col)=>W.box('white',x,y+h,z,w,H,w,col);
  course(.345,.52,.057,pearl);
  // Adjacent Recreation Center views show a broad projecting slab
  // over a narrower splay. The base and shaft ends are concealed.
  const B=W.buf('white',x,z),base=W.lin(trim),shaft=W.lin(pearl);
  const uv=[[0,0],[1,0],[1,1],[0,1]];
  for(const [u,v] of [[1,0],[0,1],[-1,0],[0,-1]]){
    const p=(w,h,s)=>[x+w*(u-s*v),y+h,z+w*(v+s*u)];
    const side=(w,h,r,H,n,col)=>B.quad(p(w,h,-1),p(w,h,1),p(r,H,1),p(r,H,-1),n,uv,col);
    side(.246,-.125,.246,.345,[u,0,v],base);
    side(.2225,.402,.2225,2.214,[u,0,v],shaft);
    side(.2225,2.214,.35,2.365,[u*.764,-.645,v*.764],base);
  }
  course(2.365,.818,.081,pearl);
  course(2.446,.746,.036,trim);
  // A dark circle stands out high on each light pier. Its internal
  // design is unresolved in the panoramas. Use a simple cast rosette.
  const h=y+1.933;
  W.put('metal',cast,W.at(x-.24,h,z,-pi/2,pi/2),black);
  W.put('metal',bezel,W.at(x-.264,h,z,-pi/2),bronze);
  rosette(W,x-.265,h,z,bronze);
}

// RedNote 02:12.95. Eight ribs join the rails around a clear centre.
// Each sector shares its inner and outer corners with the next one.
function coachWheel(W,{x,y,z},half){
  const b=W.buf('metal',x,z),c=W.lin(iron);
  const v=(h,u)=>b.v(x,y+h,z+u,-1,0,0,0,0,...c);
  const corner=a=>[v(.023*Math.cos(a),.023*Math.sin(a)),v(.034*Math.cos(a),.034*Math.sin(a))];
  const first=corner(-pi/8);
  let [i,j]=first;
  for(let k=0;k<8;k++){
    const a=k*pi/4,[p,q]=k===7?first:corner(a+pi/8);
    const h=Math.round(Math.cos(a))*.1,u=Math.round(Math.sin(a))*half;
    const end=t=>v(h-t*Math.sin(a),u+t*Math.cos(a));
    const l=end(-.009),r=end(.009);
    b.tri(i,j,q,i,q,p,j,l,r,j,r,q);
    i=p;j=q;
  }
}

function span(W,x,z,dx,dz,flowers){
  // The exact bay is inferred. Limit this pattern to the two spans
  // opposite the offset yellow bus and omit their old stud boxes.
  const coach=dz>0&&z>=-248&&z< -239.5;
  const length=Math.hypot(dx,dz),a=W.ground(x,z),b=W.ground(x+dx,z+dz);
  const point=(v,h)=>W.V(x+dx*v/length,a+(b-a)*v/length+h,z+dz*v/length);
  const beam=(u,v,h,w,H,col,mat='metal')=>W.beam(mat,point(u,h),point(v,h),w,H,col);
  const picket=(u,h,H,w,col)=>{
    const {x,y,z}=point(u,h);
    W.box('metal',x,y,z,w,H,w,col);
  };
  beam(0,length,.106,.301,.387,trim,'white');
  beam(0,length,.317,.354,.055,pearl,'white');
  const gap=.046,mid=length/2;
  for(const h of [.458,2.116])beam(mid-.074,mid+.074,h,.049,.027,edge);
  for(const [start,end] of [[.235,mid-gap],[mid+gap,length-.235]]){
    const count=flowers||coach?9:Math.round((end-start)/.176);
    for(const h of [.456,2.118])beam(start,end,h,.064,.061,black);
    for(const h of [.667,1.897])beam(start,end,h,.04,.033,iron);
    for(let j=0;j<=count;j++){
      const u=start+(end-start)*j/count,bar=j===0||j===count;
      picket(u,.425,1.724,bar?.058:.032,bar?black:iron);
      if((flowers||coach)&&j%2===1&&!bar){
        const p=point(u+(end-start)/(2*count),2.001);
        if(coach)coachWheel(W,p,(end-start)/(2*count)-.006);
        else rosette(W,p.x,p.y,p.z,iron);
      }else if(j%2===1&&!bar){
        for(const h of [.657,1.887])picket(u,h-.031,.083,.067,iron);
      }
    }
    for(const u of [start+.056,end-.056])picket(u,.345,.117,.046,black);
  }
}

function creeper(W,z,l){
  const line=(o,h)=>t=>{const v=z-l/2+t;return [X+o,W.ground(X,v)+h,v]};
  clippedHedge(W,()=>X,z-l/2+.12,z+l/2-.12,.5,2.5+.1*Math.sin(z*3),[.36,.5,.13],1.95);
  for(const s of W.compact?[-1]:[-1,1]){
    looseStrip(W,line(s*.2,2.3),l,[s,0],{h:.55,w:.3,tone:[.6,.66,.12],seed:Math.round(-z*10)});
    looseStrip(W,line(s*.22,2.34),l,[s,0],{h:.6,w:.26,tone:[.5,.58,.11],hang:true,seed:Math.round(-z*10)+4});
  }
}

export function schoolRail(W,lo,hi,flowers=false,{count=16,first=0,caps=false,ends=[lo,hi]}={}){
  const d=(hi-lo)/count;
  for(let i=0;i<=count;i++){
    const z=lo+d*i;
    if(i>=first)pier(W,X,z);
    // Creepers lie over about every second pier and the bars beside it.
    if(caps&&i>=first&&Math.sin(i*2.3+lo)>-.35)creeper(W,z+.55*Math.sin(i*3.1),1.5+.6*Math.abs(Math.sin(i*1.7)));
    if(i<count)span(W,X,z,0,d,flowers);
  }
  // Solid plinth follows the old collision line including both returns.
  W.solid(X,(lo+hi)/2,.344,hi-lo);
  for(const z of ends){
    pier(W,returnX,z);
    span(W,returnX,z,X-returnX,0);
    W.solid((returnX+X)/2,z,X-returnX,.344);
  }
  // A low clipped hedge hides the plinth behind the bays.
  if(caps)for(let z=lo;z<hi-.5;z+=(hi-lo)/4)clippedHedge(W,()=>252.35,z+.1,z+(hi-lo)/4-.1,.8,.62,[.42,.58,.16]);
  clippedHedge(W,()=>253.841,lo+.34,hi-.34,.574,.68,[.464,.715,.382]);
}

function bicycle(W){
  // The small wheels and white mudguards can be seen from two directions.
  const x=248.76,z=-239.088,yaw=2.225,s=Math.sin(yaw),c=Math.cos(yaw);
  const r=.224,axle=.389,paint='#2a4c9a',tyre='#24272c',vinyl='#34343c';
  const floor=v=>W.ground(x+s*v,z+c*v)+.143;
  const y=(floor(axle)+floor(-axle))/2,slope=(floor(axle)-floor(-axle))/(2*axle);
  const p=(u,h,v)=>[x+c*u+s*v,y+h+slope*v,z-s*u+c*v];
  const rod=(a,b,w,col,H=w)=>W.beam('metal',W.V(...p(...a)),W.V(...p(...b)),w,H,col);
  const hub=(h,v,r,w,col)=>W.put('metal',new CylinderGeometry(r,r,w,12),
    W.at(...p(0,h,v),yaw,0,pi/2),col);
  const ball=new SphereGeometry(1,12,6);
  const oval=(u,h,v,w,H,d,col)=>W.put('metal',ball,W.at(...p(u,h,v),yaw,0,0,[w,H,d]),col);
  const wheel=new TorusGeometry(r-.024,.024,6,24),rim=new TorusGeometry(r-.047,.012,5,24);
  for(const side of [-1,1]){
    const v=side*axle;
    for(const [g,col] of [[wheel,tyre],[rim,steel]])
      W.put('metal',g,W.at(...p(0,r,v),yaw+pi/2),col);
    for(let j=0;j<10;j++){
      const a=j*pi/10,A=(r-.047)*Math.cos(a),B=(r-.047)*Math.sin(a);
      rod([0,r+A,v+B],[0,r-A,v-B],.005,steel);
    }
    hub(r,v,.032,.134,steel);
    const guard=a=>[0,r+(r+.033)*Math.cos(a),v+(r+.033)*Math.sin(a)];
    for(let j=-4;j<5;j++)rod(guard(j*.256),guard((j+1)*.256),.075,pearl,.013);
    for(const d of [-1,1]){
      const u=d*.049;
      rod([u,r,v],[u*.54,.514,side*.294],.026,paint);
      rod([u,r,v],[u*.72,r+.134,v+.219*side],.009,steel);
    }
  }
  // Short frame, pale chain guard, kickstand, saddle and reflector.
  rod([0,.201,-.041],[0,.579,-.156],.038,paint);
  rod([0,.201,-.041],[0,.522,.243],.049,paint);
  rod([0,.522,.243],[0,.537,.295],.042,paint);
  rod([0,.445,-.115],[0,.524,.251],.029,paint);
  rod([0,.537,.294],[0,.763,.218],.027,steel);
  rod([0,.565,-.151],[0,.619,-.172],.023,steel);
  oval(0,.628,-.176,.099,.041,.111,vinyl);
  oval(0,.622,-.101,.054,.032,.088,vinyl);
  oval(0,.525,-.481,.044,.023,.016,'#e43428');
  rod([-.057,.214,-.186],[-.184,.004,-.226],.014,iron);
  hub(.201,-.041,.081,.054,steel);
  rod([.065,.227,-.389],[.065,.209,-.041],.033,pearl,.081);
  oval(.065,.207,-.041,.022,.087,.085,paint);
  for(const d of [-1,1]){
    const u=d*.049;
    rod([u,r,-axle],[u,.201,-.041],.022,paint);
    rod([u,r,-axle],[u,.525,-.381],.017,steel);
    rod([u,.525,-.48],[u,.525,-.205],.018,paint);
    rod([u,.525,-.205],[0,.53,-.139],.017,steel);
    rod([.087*d,.201,-.041],[.087*d,.201+d*.105,-.041],.017,steel);
    W.box('metal',...p(.125*d,.186+d*.105,-.041),.089,.031,.056,vinyl,yaw);
    rod([0,.758,.219],[d*.16,.806,.216],.024,steel);
    rod([d*.16,.806,.216],[d*.231,.813,.173],.033,vinyl);
    rod([d*.14,.804,.216],[d*.211,.784,.232],.012,steel);
    W.box('metal',...p(.125*d,.196+d*.105,-.072),.062,.012,.006,'#e79433',yaw);
  }
  for(let i=0;i<4;i++)rod([-.049,.525,-.47+i*.084],[.049,.525,-.47+i*.084],.013,paint);
  oval(-.132,.817,.217,.028,.024,.029,steel);
  // Brake cable bows out ahead of the head tube.
  const cable=t=>[.14*(1-t)-.037*t,.799-.287*t,.224+.081*t+.111*Math.sin(t*pi)];
  for(let i=0;i<7;i++)rod(cable(i/7),cable((i+1)/7),.006,black);
  rod([-.037,.508,.305],[.037,.508,.305],.022,steel);
  W.solid(x,z,1.059,.893);
}

// Dark red leaves interrupt the lighter clipped edge under several trees.
// Bend the outer leaves lower and roll each side away from its midrib.
function treeBeds(W){
  for(const [x,z,k] of [[247.22,-255.17,.79],[248.59,-245.04,1],[247.09,-237.08,.86],
    [248.39,-236.91,1],[248.62,-236.48,.64],[248.12,-226.36,.75],[247.14,-222.93,.92],
    [247.39,-223.42,.83],[248.46,-214.49,.79],[247.02,-205.49,.65]]){
    const out=W.buf('white',x,z),y=W.ground(x,z)+.441;
    for(const side of [-1,1])vergeSprays(W,x,z-.49,z+.49,.739,.603,side,[.332,.496,.076]);
    for(let j=0;j<15;j++){
      const a=j*2.4+z,s=Math.sin(a),c=Math.cos(a);
      const H=k*(.26+j*.019),r=k*(.453-j*.021);
      const p=(d,h,u)=>[x+c*d*r-s*u,y+h*H,z+s*d*r+c*u];
      const col=W.lin(['#732638','#902645','#932e47','#5d2436'][j%4]);
      for(const side of [-1,1]){
        const uv=[[0,0],[1,0],[1,1],[0,1]];
        const base=p(0,0,0),tip=p(1,.72+j*.032,0);
        const stem=p(.57,.976,0),lip=p(.57,.855,side*.052*k);
        for(const corners of [[base,p(.046,.01,side*.009),lip,stem],[stem,lip,p(.99,.71+j*.032,side*.003),tip]]){
          const [a,b,,d]=corners;
          const n=W.V(...b).sub(W.V(...a)).cross(W.V(...d).sub(W.V(...a))).normalize();
          out.quad(...corners,n.toArray(),uv,col,undefined,[.55,.42,.79,1]);
          out.quad(...corners.reverse(),n.negate().toArray(),uv,col,undefined,[1,.79,.42,.55]);
        }
      }
    }
  }
}

function twenty(W){
  const x=246.967,z=-215.448,y=W.ground(x,z),yaw=-.302;
  W.cyl('metal',x,y-.058,z,.041,2.427,'#28503d',10);
  const face=d=>[x+d*Math.sin(yaw),y+2.169,z+d*Math.cos(yaw)];
  W.put('metal',new CylinderGeometry(.334,.334,.04,24),W.at(...face(.057),yaw,pi/2),edge);
  W.sign('',...face(.08),yaw,.664,.664,{draw:speed20,streetPlate:true,pixelsPerMetre:191,glow:.074});
}

export function westRail(W,lo,hi){
  // The row of bays north of −265 was seen from three stops.
  const split=-265;
  const more=lo<split;
  schoolRail(W,split,hi,false,{caps:true,ends:more?[]:[lo],first:more?1:0,count:19});
  // A last short panel joins the gatehouse.
  span(W,X,hi,2.85,0);
  W.solid(X+1.42,hi,2.85,.344);
  if(more)schoolRail(W,lo,split,false,{caps:true,ends:[lo],count:Math.round((split-lo)/4.25)});
  bicycle(W);
  treeBeds(W);
  // The bin sits on the grass blocks at the south edge of the next bed.
  kerbBin({...W,ground:(x,z)=>W.ground(x,z)+.143},247.01,-221.976,false);
  twenty(W);
}
