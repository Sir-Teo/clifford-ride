// The row beside Upper Elementary on 学院路. See docs/xueyuan-road.md
// for the paired grilles, round pier fittings and the little blue bike.
import {CylinderGeometry,SphereGeometry,TorusGeometry} from './lib/three.module.min.js';
import {speed20} from './aqu-corner.js';
import {kerbBin} from './cuihu-gates.js';
import {clippedHedge} from './street-hedge.js';
import {vergeSprays} from './xueyuan-planting.js';

const iron='#23272a',black='#171b1c',pearl='#eeeee6',trim='#d7d7cc',
  steel='#b3b9b8',edge='#90968e',bronze='#887752',pi=Math.PI;
const X=253.25,returnX=250.5;

function pier(W,x,z){
  const y=W.ground(x,z);
  const course=(h,w,H,col)=>W.box('white',x,y+h,z,w,H,w,col);
  course(-.125,.492,.47,trim);
  course(.345,.52,.057,pearl);
  course(.402,.445,1.837,pearl);
  course(2.239,.472,.054,trim);
  course(2.293,.548,.05,edge);
  course(2.343,.641,.103,pearl);
  course(2.446,.568,.036,trim);
  // A dark circle stands out high on each light pier. Its internal
  // design is unresolved in the panoramas. Use a simple cast rosette.
  const h=y+1.933;
  const circle=(r,d,col)=>W.put('metal',new CylinderGeometry(r,r,.018,20),
    W.at(x-d,h,z,-pi/2,pi/2),col);
  circle(.14,.23,iron);
  circle(.121,.242,bronze);
  circle(.104,.252,black);
  circle(.039,.265,bronze);
  for(let j=0;j<8;j++){
    const a=j*pi/4;
    W.box('metal',x-.265,h+.068*Math.cos(a)-.024,z+.068*Math.sin(a),
      .015,.048,.018,bronze,0,a);
  }
}

function span(W,x,z,dx,dz){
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
    const count=Math.round((end-start)/.176);
    for(const h of [.456,2.118])beam(start,end,h,.064,.061,black);
    for(const h of [.667,1.897])beam(start,end,h,.04,.033,iron);
    for(let j=0;j<=count;j++){
      const u=start+(end-start)*j/count,bar=j===0||j===count;
      picket(u,.425,1.724,bar?.058:.032,bar?black:iron);
      if(j%2===1&&!bar){
        for(const h of [.657,1.887])picket(u,h-.031,.083,.067,iron);
      }
    }
    for(const u of [start+.056,end-.056])picket(u,.345,.117,.046,black);
  }
}

function rail(W,lo,hi){
  const count=16,d=(hi-lo)/count;
  for(let i=0;i<=count;i++){
    const z=lo+d*i;
    pier(W,X,z);
    if(i<count)span(W,X,z,0,d);
  }
  // Solid plinth follows the old collision line including both returns.
  W.solid(X,(lo+hi)/2,.344,hi-lo);
  for(const z of [lo,hi]){
    pier(W,returnX,z);
    span(W,returnX,z,X-returnX,0);
    W.solid((returnX+X)/2,z,X-returnX,.344);
  }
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
  rail(W,lo,hi);
  bicycle(W);
  treeBeds(W);
  // The bin sits on the grass blocks at the south edge of the next bed.
  kerbBin({...W,ground:(x,z)=>W.ground(x,z)+.143},247.01,-221.976,false);
  twenty(W);
}
