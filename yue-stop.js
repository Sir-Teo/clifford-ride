// 月明轩 shuttle stop on the estate loop. Distances run northwest from
// the centre of the split drive. See docs/yue-stop.md for registration.
import {at} from './road-surface.js';

export const yueLoop=r=>r?.i===20&&r.c===5&&r.w===7.6&&r.s&&
  r.p[13]?.join()==='-963.8,724.1'&&r.p[15]?.join()==='-996.1,692'&&
  r.p[16]?.join()==='-1009.6,673.6';
export const yueCrossing=503.7;

// Straight runs are kept separate at the bends. Positive lateral
// offsets face the apartment gate, negative ones the grassy bank.
function frame(r,d){
  const [x,z,u,v]=at(r,r.L[15]+d);
  return {x,z,u,v,d,angle:Math.atan2(-v,u),
    point:(s,t)=>[x+u*(s-d)-v*t,z+v*(s-d)+u*t]};
}
const stalls=[
  // first centre, side, colours in road order
  [-44.66,1,[1,4,0]],
  [-20.49,-1,[0,3]],
  [-7.35,-1,[1,2,3]],
  [3.45,-1,[6,0,1,2,4,0]],
  [27.8,-1,[0,7,1,1,2,3]]
];
const colours=[[.81,.815,.79],[.36,.38,.39],[.016,.022,.03],[.04,.049,.062],
  [.43,.023,.024],[.21,.16,.15],[.024,.082,.34],[.55,.529,.493]];
const half=1.43;
const rows=stalls.map(([s,side,paint])=>({...frameFor(s),s,side,paint,
  a:s-half,b:s+half*(2*paint.length-1)}));
function frameFor(s){
  const [x,z,X,Z,d]=s< -22.8?[-980.7,708.8,-963.8,724.1,-Math.hypot(15.4,16.8)]:
    s<0?[-996.1,692,-980.7,708.8,0]:
    s<22.8?[-996.1,692,-1009.6,673.6,0]:[-1009.6,673.6,-1058.9,594.3,Math.hypot(13.5,18.4)];
  const L=Math.hypot(X-x,Z-z)*(s<0?-1:1),u=(X-x)/L,v=(Z-z)/L;
  return {x,z,u,v,d,point:(a,b)=>[x+u*(a-d)-v*b,z+v*(a-d)+u*b]};
}
const local=(f,x,z)=>[(x-f.x)*f.u+(z-f.z)*f.v+f.d,(z-f.z)*f.u-(x-f.x)*f.v];
const near=(x,z)=>x> -1037&&x< -950&&z>642&&z<736;
export function yueParking(x,z,pad=0){
  if(!near(x,z))return false;
  for(const f of rows){
    const [s,t]=local(f,x,z);
    if(s>=f.a-pad&&s<=f.b+pad&&t*f.side>=3.62-pad&&t*f.side<=9.06+pad)return true;
  }
  return false;
}
export function yueStopClear({x,z,k}){
  if(!near(x,z))return false;
  // Keep the split drive and the shuttle box clear of through-lane cars.
  if(k===4)return [[-975.6,709.7],[-979.9,705.6],[-971,713.8],[-966.4,717.9],
    [-999.8,682.2],[-1003.5,677.2]].some(([a,b])=>x===a&&z===b);
  if(k>3)return false;
  if(yueParking(x,z,k===2?.85:.48))return true;
  const [s,t]=local(frameFor(-12),x,z);
  if(s> -28&&s< -8&&t>3.4&&t<7.64)return true;
  const [q,b]=local(frameFor(-35),x,z);
  return Math.abs(q+34.927)<2.85&&Math.abs(b)<7.84;
}

export function yueStopCars(){
  const cars=[];
  for(const f of rows)for(const [j,k] of f.paint.entries()){
    const [x,z]=f.point(f.s+j*2*half,6.39*f.side);
    cars.push({x,z,k:4,s:Math.atan2(f.v*f.side,-f.u*f.side),
      parkModel:k===6?1:k===0&&f.side===1?4:[0,2,1,4][j%4],c:colours[k]});
  }
  return cars;
}
export function yueAprons({ground,buf,lin}){
  for(const f of rows){
    const pos=(s,t,H)=>{
      const [x,z]=f.point(s,t*f.side);
      return [x,ground(x,z)+H,z];
    };
    const pave=(a,b,l,r,h,c,m)=>{
      const p=[pos(a,l,h),pos(a,r,h),pos(b,r,h),pos(b,l,h)];
      if(f.side<0)p.reverse();
      buf(m,f.x,f.z).quad(...p,[0,1,0],p.map(([x,,z])=>[x*.21,z*.21]),lin(c));
    };
    for(let i=0;i<f.paint.length;i++){
      const a=f.a+i*half*2;
      for(let j=0;j<2;j++)for(let t=3.62;t<9;t+=1.36)
        pave(a+j*half,a+(j+1)*half,t,t+1.36,.126,'#d3cfc7','lane');
    }
    for(let i=0;i<=f.paint.length;i++){
      const a=f.a+i*half*2;
      for(let t=3.94;t<8.7;t+=1.2)
        pave(a-.045,a+.045,t,t+1.2,.143,'#e0dccd','plain');
    }
  }
}

// Take the 3D point directly from the two triangles spanning this
// station. The cross-hatching must follow both the climb and the camber.
export function yueHatch({buf,lin},r,{cols,batch,first,stations}){
  const n=cols.length,B=buf('plain',-982,704),tint=lin('#e9af32');
  const sample=(s,t)=>{
    const d=r.L[15]+s,i=stations.findIndex(x=>x>d)-1,j=cols.findIndex(c=>c[0]>t)-1;
    const a=(d-stations[i])/(stations[i+1]-stations[i]),b=(t-cols[j][0])/(cols[j+1][0]-cols[j][0]);
    const k=(first+i*n+j)*3,P=batch.P;
    const at=q=>(1-Math.max(a,b))*P[k+q]+Math.min(a,b)*P[k+q+(n+1)*3]+
      (a>b?(a-b)*P[k+q+n*3]:(b-a)*P[k+q+3]);
    return [at(0),at(1)+.012,at(2)];
  };
  const line=(a,b,c,d)=>{
    const n=Math.ceil(Math.hypot(c-a,d-b)*2),u=(d-b)*.045/(n/2),v=(a-c)*.045/(n/2);
    for(let j=0;j<n;j++){
      const p=(i,k)=>sample(a+(c-a)*i/n+u*k,b+(d-b)*i/n+v*k);
      B.quad(p(j,-1),p(j+1,-1),p(j+1,1),p(j,1),[0,1,0],[[0,0],[1,0],[1,1],[0,1]],tint);
    }
  };
  const s=-25.11,l=1.57,h=3.64;
  for(const v of [l,h])line(s,v,s+14,v);
  for(let j=0;j<6;j++){
    const d=s+j*14/6;
    line(d,l,d+14/6,h);line(d,h,d+14/6,l);
  }
  for(const d of [s,s+14])line(d,l,d,h);
}

// Shared white frame with a shallow arched green canopy and two
// poster cases. The path continues through the open rear.
function shelter({roads,ground,box,solid,cyl}){
  const r=roads[20],centre=-20.65,F=frame(r,centre),white='#dfdfd8';
  const point=(s,t)=>F.point(s+centre,t+5.43);
  const pos=(s,t)=>ground(...point(s,t));
  const top=pos(0,0)+2.81;
  function block(s,t,y,w,h,d,c,tilt=0){
    const [x,z]=point(s,t);
    box('metal',x,y,z,w,h,d,c,F.angle,tilt);
  }
  for(const side of [-1,1]){
    const s=side*1.58;
    for(const v of [-.42,.42]){
      const y=pos(s,v);
      block(s,v,y-.05,.067,top-y+.06,.079,white);
      block(s,v,y+.195,.124,.108,.135,'#8a928d');
    }
    const [x,z]=point(s,0);
    solid(x,z,.09,.923,F.angle);
    for(const y of [top-1.83,top-.64])block(s,0,y,.066,.063,.91,white);
    block(s,0,top-1.77,.048,1.13,.793,'#34423f');
    for(const front of [-1,1]){
      const u=s+front*.027;
      block(u,0,top-1.57,.01,.746,.574,side<0?'#89aa77':'#a06954');
      block(u,0,top-1.074,.014,.185,.57,'#e0d9bc');
      for(let i=0;i<5;i++)block(u,0,top-1.42+i*.066,.016,.019,.4-.064*(i%3),'#e5d9ad');
    }
  }
  function curve(j){return [1.07*(j/6-1),top+.29*Math.sin(j*Math.PI/12)]}
  for(let j=0;j<12;j++){
    const [a,y]=curve(j),[b,Y]=curve(j+1),d=Math.hypot(b-a,Y-y),t=(a+b)/2;
    const tilt=-Math.atan2(Y-y,b-a);
    block(0,t,(Y+y)/2-.058,3.54,.062,d+.01,'#357673',tilt);
    for(const s of [-1.74,-.58,.58,1.74])
      block(s,t,(Y+y)/2-.078,.079,.104,d+.012,white,tilt);
  }
  for(const t of [-1.06,1.06])block(0,t,top-.097,3.54,.11,.057,white);

  // Two wheeled blue bins by the approach end.
  for(const s of [2.31,2.93]){
    const t=-.83,[x,z]=point(s,t),y=pos(s,t)+.25;
    block(s,t,y+.075,.51,.79,.555,'#235489');
    block(s,t,y+.86,.575,.061,.64,'#2168a2');
    block(s,t-.29,y+.832,.44,.025,.106,'#1b4165');
    for(const u of [-.2,.2])block(s+u,t+.183,y,.084,.153,.155,'#2a3030');
    solid(x,z,.51,.56,F.angle);
  }
  // Paint and bumpers share the bus-side edge of the speed table.
  const f=frame(r,-25);
  for(const v of [3.04,3.63]){
    const [x,z]=f.point(-25.08,v),y=ground(x,z)+.147;
    for(let i=0;i<4;i++)box('plain',x,y+i*.1,z,.243,.1,.251,i%2?'#e6a822':'#2e2d2b',f.angle);
    solid(x,z,.22,.228,f.angle);
  }
  const [x,z]=f.point(-24.99,3.34),y=ground(x,z)+.16;
  cyl('metal',x,y,z,.181,.037,white,14);
  cyl('metal',x,y,z,.025,.812,white,8);
  box('metal',x,y+.508,z,.037,.308,.394,white,f.angle);
  box('metal',x+.022*f.u,y+.52,z+.022*f.v,.012,.286,.375,'#28588d',f.angle);
  for(let i=0;i<2;i++)box('white',x+.03*f.u,y+.585+i*.096,z+.03*f.v,.01,.023,.25+.07*i,white,f.angle);
}

// The round 20 and inverted 让 share a single stem on the planted nose.
function priority({ground,cyl,sign,solid}){
  const angle=2.324,x=-987.35-3.09*Math.sin(angle),z=682.85-3.09*Math.cos(angle);
  const y=ground(x,z),yaw=angle-Math.PI;
  cyl('metal',x,y,z,.037,2.64,'#434b47',9);
  solid(x,z,.09,.09);
  const backing='#727d79';
  for(const back of [false,true]){
    const a=back?angle:yaw,u=x+(back?.022:.072)*Math.sin(yaw),v=z+(back?.022:.072)*Math.cos(yaw);
    sign('',u,y+1.983,v,a,.86,1.55,{glow:.017,draw(g,w,h){
      g.scale(w/86,h/155);
      for(const [d,c] of [[0,'#ae3026'],[6,'#f3eee1']]){
        g.fillStyle=back?backing:c;
        g.beginPath();g.arc(43,37,36-d,0,2*Math.PI);g.fill();
        g.beginPath();g.moveTo(2+d*1.7,79+d);g.lineTo(84-d*1.7,79+d);
        g.lineTo(43,151-2*d);g.closePath();g.fill();
      }
      if(!back){
        g.fillStyle='#272628';g.font='bold 39px sans-serif';g.fillText('20',43,38);
        g.font='bold 27px sans-serif';g.fillText('让',43,104);
      }else for(const j of [25,50,91,113]){
        g.fillStyle='#909792';g.fillRect(24,j,38,3);
      }
    }});
  }
}

// Fill the remaining tapered strip between the divided road ribbons.
// End the concrete under the rounded nose of the splitter.
const turn=2.324,C=Math.cos(turn),S=Math.sin(turn);
export function yueThroat(x,z){
  if(x< -1006||x> -980||z<675||z>700)return false;
  const dx=x+987.35,dz=z-682.85,u=dx*C-dz*S,v=dx*S+dz*C;
  return Math.abs(u)<3.65&&v> -9.3&&v< -4.34;
}
function approach({ground,box,buf,lin,solid}){
  const point=(u,v)=>[-987.35+C*u+S*v,682.85-S*u+C*v];
  const road=buf('lane',-994,689);
  const p=(u,v)=>{
    const [x,z]=point(u,v);
    return [x,ground(x,z)+.126,z];
  };
  for(let i=0;i<5;i++)for(let j=0;j<4;j++){
    const u=1.825*(j-2),v=-9.3+.992*i;
    const q=[p(u,v),p(u,v+.992),p(u+1.825,v+.992),p(u+1.825,v)];
    road.quad(...q,[0,1,0],q.map(([x,,z])=>[x*.21,z*.21]),lin('#d4d1c9'));
  }
  for(let j=0;j<12;j++){
    const a=(j+.5)*Math.PI/12;
    for(const [r,m,d,h,c] of [[1.133,'plain',.14,.36,'#c1b5a0'],[.872,'hedge',.43,.59,'#98a851'],
        [.497,'hedge',.43,.63,'#734441']]){
      const [x,z]=point(r*Math.cos(a),-4.55-r*Math.sin(a));
      box(m,x,ground(x,z)-.12,z,.016+r*.268,h,d,c,turn+a+Math.PI/2);
    }
  }
  const [x,z]=point(0,-4.99);
  solid(x,z,1.73,.9,turn);
}

// Clipped lime edging continues around the open ends of the shelter.
// Leave a break in the rear bed opposite the gate path.
function border({ground,box,roads}){
  const {point,angle}=frame(roads[20],-20);
  for(const [a,b,t,col] of [[-22.96,-18.95,7.16,'#76363b'],[-18.94,-13,7.06,'#664134'],
      [-25.8,-22.63,5.07,'#93af54'],[-17.06,-13.65,5.34,'#839e45']]){
    const count=Math.ceil((b-a)/.48),pitch=(b-a)/count;
    for(let i=0;i<count;i++){
      const [x,z]=point(a+(i+.5)*pitch,t);
      box('hedge',x,ground(x,z)+.039,z,pitch+.053,.56+.048*Math.cos(i),.7,col,angle);
    }
  }
}

export function yueStop(env){
  approach(env);
  border(env);
  yueAprons(env);
  shelter(env);
  priority(env);
}
