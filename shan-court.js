import {southBlocked,southLift} from './shan-south-plan.js';
// 山泉居. The western star court and the planted walk follow the aerial.
// The number and shapes of the shallow stepped pools are estimates from
// street photographs. The long axis falls east, towards the gate drive.
import * as T from './lib/three.module.min.js';
import {seventhMaterials,seventhShade,seventhMarker,shellBack} from './shan-seventh.js';

const circle=[-1313,120.7],bridgeX=-1246.764442,courtX=-1330.29125;
const ivory='#eeeae2',stone='#b4ab9a',iron='#41433f',tau=2*Math.PI;
// Cross sections at weirs [east, north bank, south bank].
const reaches=[[-1276,154.6,158.5],[-1270,152.8,159.7],[-1263,152.2,159.7],
  [-1256,153.3,159.7],[-1251,153,159.7],[-1242,153.5,158.7],
  [-1233,152.2,159.7],[-1225,152.6,159.7],[-1219,153.5,159.7],[-1215,155,157.5]];
export function courtPools(){
  return reaches.slice(1).map(([X,N,S],i)=>{
    const [x,n,s]=reaches[i];
    return [[x,n],[x,s],[X,S],[X,N]];
  });
}

export function courtBanks(){
  const plants=[{x:circle[0],z:circle[1],k:1,s:1.18}];
  for(let i=0;i<10;i++){
    const t=tau*i/10;
    plants.push({x:circle[0]+1.38*Math.cos(t),z:circle[1]+1.38*Math.sin(t),k:2,s:.76,
      c:i%3?[1.32,1.48,.72]:[2.68,.75,1.07]});
  }
  for(const [x,z] of [[-1273,150.2],[-1256.8,149.7],[-1235.2,149.3],[-1220,150.2],
    [-1293,156.1],[-1198,155.9],[-1302,169.5],[-1232,169.8]]){
    plants.push({x,z,k:1,s:.86});
    for(const d of [-1,1])plants.push({x:x+d*1.48,z:z+.75,k:2,s:1.18,c:[1.23,1.31,.78]});
  }
  seventhShade(plants);
  return plants;
}
const banks=courtBanks();
const benches=[-1292,-1199];
// Follow road 15's western kerb through its shallow bend. Only the
// entrance apron reaches this far east, and stops at the road surface.
const kerb=z=>Math.max(-1176.45,-1175.68-(z-160.5)*1.1/6.5);

export function shanCourtBlocked({x,z,k,s=1}){
  if(southBlocked(x,z,k,s))return true;
  if(x< -1345||x> -1169||z<97||z>183)return false;
  // Keep mature crowns over the paving, but leave the walk clear at
  // trunk height. Do not cut through to parking on the outer drive.
  const m=k===4?3.4:k===2?s:k===0||k===1?.46*s:.42;
  if(Math.hypot(x-circle[0],z-circle[1])<10.86+m||
    (z>107-m&&z<114&&Math.abs(x-circle[0])<2+m)||
    (z>128-m&&z<161+m&&Math.abs(x+1308)<2.25+m)||
    (z>160.5-m&&z<165.5+m&&x> -1310-m&&x<kerb(Math.max(z,160.5))+m)||
    (z>151-m&&z<161&&x> -1277-m&&x< -1214+m)||
    (Math.abs(z-159.7)<.34+m&&benches.some(a=>Math.abs(x-a)<1.25+m))||
    (z>125-m&&z<140+m&&Math.abs(x-courtX-Math.max(0,138-z)*.97)<2+m))return true;
  return banks.some(p=>Math.hypot(x-p.x,z-p.z)<m+p.s*(p.k===0?3.8:p.k===1?2.2:1));
}

function kit(env){
  const {ground,box,buf,lin,mats,waterMat}=env;
  // Reuse the shallow water shader if both neighbourhoods are loaded.
  mats.yueWater??=new T.MeshStandardMaterial({normalMap:waterMat?.normalMap??null,
    normalScale:new T.Vector2(.14,.14),roughness:.11,metalness:.14,vertexColors:true});
  seventhMaterials(env,bridgeX);
  const at=(x,z,rise=.16)=>[x,ground(x,z)+rise,z];
  function quad(mat,p,c,n=[0,1,0],scale=.42){
    if((mat==='pave'||mat==='shanWeave')&&n[1]===1){
      const [a,b,,d]=p;
      const normal=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2])
        .cross(new T.Vector3(d[0]-a[0],d[1]-a[1],d[2]-a[2])).normalize();
      if(normal.y<0)normal.negate();
      n=normal.toArray();
    }
    buf(mat,p[0][0],p[0][2]).quad(...p,n,p.map(([x,,z])=>[x*scale,z*scale]),lin(c));
  }
  function mesh(g,x,y,z,c){
    const b=buf('white',x,z),k=b.nv,col=lin(c),{position:p,normal:n}=g.attributes;
    for(let i=0;i<p.count;i++){
      b.v(x+p.getX(i),y+p.getY(i),z+p.getZ(i),n.getX(i),n.getY(i),n.getZ(i),0,0,...col);
    }
    if(g.index)for(const i of g.index.array)b.tri(k+i);
    else for(let i=0;i<p.count;i++)b.tri(k+i);
  }
  function bar(a,b,w,h,c,m='white'){
    const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
    box(m,(a[0]+b[0])/2,(a[1]+b[1]-h)/2,(a[2]+b[2])/2,
      Math.hypot(dx,dy,dz)+.008,h,w,c,Math.atan2(-dz,dx),0,Math.atan2(dy,Math.hypot(dx,dz)));
  }
  return {...env,quad,mesh,bar,at};
}

// Narrow pale edges and transverse bands break up the brown block paving.
// The second coordinate of each cross-section follows the ground exactly,
// including on the slope rising to the single apartment above the circle.
function walk({at,quad,mats},from,to,width,offset=.16){
  const [x,z]=from,dx=to[0]-x,dz=to[1]-z,len=Math.hypot(dx,dz);
  const n=Math.max(1,Math.round(len/6)),a=width/2;
  const pt=(t,u)=>at(x+(dx*t-dz*u)/len,z+(dz*t+dx*u)/len,offset);
  for(let j=0;j<n;j++){
    const d=j*len/n,e=(j+1)*len/n;
    const steps=Math.ceil((e-d)/2);
    for(let i=0;i<=steps;i++){
      const l=i?d+.34+(e-d-.34)*(i-1)/steps:d,r=d+.34+(e-d-.34)*i/steps;
      for(const [u,v,border] of [[-a,.39-a,true],[.39-a,a-.39,false],[a-.39,a,true]]){
        const brick=!border&&i>0&&mats.shanWeave;
        quad(brick?'shanWeave':'pave',[pt(l,u),pt(l,v),pt(r,v),pt(r,u)],
          border||!i?'#c2cfdf':'#c1bdb9',[0,1,0],brick?.54:.42);
      }
      for(const side of [-1,1]){
        const A=pt(l,a*side),B=pt(r,a*side),foot=([x,y,z])=>[x,y-.35,z];
        quad('white',[A,B,foot(B),foot(A)],stone,[-dz*side/len,0,dx*side/len]);
      }
    }
  }
}

function star({at,quad,bar,walls}){
  const [x,z]=circle;
  const point=(r,t,h=.19)=>at(x+r*Math.cos(t),z+r*Math.sin(t),h);
  // Alternating dark and light wedges form the points of the inlaid
  // compass. Subdivide rings to keep them close to the hillside.
  const n=64;
  for(let j=0;j<n;j++){
    const a=j*tau/n,b=(j+1)*tau/n;
    const radius=i=>[8.95,6.7,5.45,6.7][i%4];
    const path=i=>[2.16,2.45,3.95,5.4,radius(i),9.06,9.3,10.38,10.7];
    const colours=['#866e58','#f7ead3','#eed3b3','#534e43',
      j%4<2?'#dac09c':'#faf0d9','#977854','#f7e7d1','#ae9583'];
    const l=path(j),r=path(j+1);
    for(let i=0;i<colours.length;i++)
      quad('pave',[point(l[i],a),point(r[i],b),point(r[i+1],b),point(l[i+1],a)],colours[i]);
    const A=point(2.16,a,.34),B=point(2.16,b,.34);
    bar(A,B,.27,.37,stone);
    bar(point(2.16,a,.55),point(2.16,b,.55),.32,.078,ivory);
    const p=point(10.7,a),q=point(10.7,b);
    quad('white',[p,q,point(10.7,b,-.1),point(10.7,a,-.1)],stone,[Math.cos(a),0,Math.sin(a)]);
    if(j%8===0){
      const C=point(2.16,a+tau/8);
      walls.push([A[0],A[2],C[0],C[2]]);
    }
  }
}

function crossing({at,quad,bar,box,walls}){
  // White arched footbridge. A continuous parabolic deck meets both
  // landings at ground + 0.16 m, with a 68 cm rise above local grade.
  const point=(t,u,h=0)=>at(bridgeX+u,151.5+t*9,.16+2.72*t*(1-t)+h);
  for(let j=0;j<18;j++){
    const p=(u,h)=>point(j/18,u,h),q=(u,h)=>point((j+1)/18,u,h);
    quad('pave',[p(-1.37),q(-1.37),q(1.37),p(1.37)],'#f2e7d3');
    quad('white',[q(-1.37,-.2),p(-1.37,-.2),p(1.37,-.2),q(1.37,-.2)],stone,[0,-1,0]);
    for(const d of [-1,1]){
      const u=1.37*d;
      quad('white',[p(u),q(u),q(u,-.2),p(u,-.2)],stone,[d,0,0]);
      bar(p(u),q(u),.17,.12,ivory);
      for(const h of [.32,.58,.84])bar(p(u,h),q(u,h),.065,h===.84?.076:.047,ivory,'metal');
    }
  }
  for(const d of [-1,1]){
    walls.push([bridgeX+d*1.37,151.5,bridgeX+d*1.37,160.5]);
    for(let i=0;i<=8;i++){
      const [x,y,z]=point(i/8,1.37*d);
      box('metal',x,y,z,.084,.94,.084,ivory);
      box('metal',x,y+.93,z,.11,.042,.11,ivory);
    }
  }
}

const bend=z=>Math.max(0,138-z)*.97;
// Keep the rider on the same elevation as the visible promenade.
export function courtLift(x,z){
  const south=southLift(x,z);
  if(south)return south;
  if(x< -1333||x> -1175.6||z<107||z>166)return 0;
  if(Math.abs(x-bridgeX)<=1.37&&z>=151.5&&z<=160.5){
    const t=(z-151.5)/9;
    return .16+2.72*t*(1-t);
  }
  if(Math.hypot(x-circle[0],z-circle[1])<=10.7)return .19;
  if(z>=160.5&&z<=165.5&&x>=-1310&&x<=kerb(z)||
    z>=128&&z<=160.5&&Math.abs(x+1308)<=2||
    z>=107.55&&z<=111&&Math.abs(x+1313)<=1.75||
    z>=126&&z<=140&&Math.abs(x-courtX-bend(z))<=1.37)return .16;
  return 0;
}

export function makeShanCourt(env,sites){
  if(!sites.length)return [];
  const k=kit(env);
  const apron=(x,z)=>k.at(x+Math.max(0,x+1180)/3.55*(kerb(z)+1176.45),z);
  walk({...k,at:apron},[-1310,163],[-1176.45,163],5);
  walk(k,[-1308,128],[-1308,160.5],4);
  walk(k,[-1313,107.55],[-1313,111],3.5);
  walk({...k,at:(x,z)=>k.at(x+bend(z),z)},[courtX,140],[courtX,126],2.74);
  star(k);
  brook(k);
  crossing(k);
  seventhMarker(k);
  return courtBanks();
}

// Rounded granite posts have two narrow turned grooves below the cap.
// Alternating loops lie on a shallow sagging curve between each pair.
function chain({ground,mesh,quad,walls},left,right){
  const profile=[[.142,-.17],[.142,.51],[.129,.517],[.142,.53],
    [.142,.57],[.129,.58],[.142,.59],[.138,.633],[.108,.687],[.06,.72],[0,.735]];
  const post=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),10);
  const z=160.16,count=Math.ceil((right-left)/2.64),dx=(right-left)/count;
  const y=x=>ground(x,z)+.17;
  walls.push([left,z,right,z]);
  for(let i=0;i<=count;i++){
    const x=left+i*dx;
    mesh(post,x,y(x),z,'#c9c6bb');
    if(i===count)break;
    const links=19,step=dx/links;
    const centre=t=>y(x+t*dx)+.45-.70*t*(1-t);
    for(let j=0;j<links;j++){
      const t=(j+.5)/links;
      const loop=(a,b)=>{
        const u=t+Math.cos(a)*(.636*step-b)/dx,v=Math.sin(a)*(.041-b);
        return [x+u*dx,centre(u)+(j%2?v:0),z+(j%2?0:v)];
      };
      for(let l=0;l<8;l++){
        const a=l*tau/8,b=(l+1)*tau/8;
        quad('metal',[loop(a,0),loop(b,0),loop(b,.015),loop(a,.015)],iron,j%2?[0,0,1]:[0,1,0]);
      }
    }
  }
}

function brook(k){
  const {ground,quad,bar,box,mesh,walls}=k;
  const pools=courtPools(),colours=['#ded8bd','#cec7a5','#d0d3be'];
  const rock=new T.IcosahedronGeometry(.38,1).scale(1.36,.78,1);
  const large=new T.IcosahedronGeometry(.51,1).scale(1.33,.73,.91);
  for(const form of [rock,large]){
    const v=form.attributes.position;
    for(let i=0;i<v.count;i++){
      const x=v.getX(i),y=v.getY(i),z=v.getZ(i);
      v.setY(i,y+.036*Math.sin(z*22+x*9)+.027*Math.cos(x*16-y*12));
    }
    form.computeVertexNormals();
  }
  const levels=pools.map(p=>Math.max(...p.map(a=>ground(...a)))+.071);
  for(const [i,p] of pools.entries()){
    const y=levels[i];
    // Water remains horizontal within each walled reach. The shallow
    // pebble-coloured bottom gives way to a darker line at the bank.
    quad(k.mats.shanPebbles?'shanPebbles':'yueWater',p.map(([x,z])=>[x,y,z]),colours[i%3],[0,1,0],.33);
    for(const north of [true,false]){
      const [x,z]=p[north?0:1],[X,Z]=p[north?3:2],d=north?-1:1;
      const A=[x,y+.019,z],B=[X,y+.019,Z];
      quad('white',[A,B,[X,y+.004,Z-d*.09],[x,y+.004,z-d*.09]],'#574934');
      const C=[x,y+.156,z+d*.34],D=[X,y+.156,Z+d*.34];
      quad('pave',[A,B,D,C],north?'#b29a74':'#a89983',[0,.92,-d*.39]);
      quad('white',[C,D,[X,ground(X,D[2])-.16,D[2]],[x,ground(x,C[2])-.16,C[2]]],
        '#908371',[0,0,d]);
      bar(C,D,.18,.083,'#998e7d');
      if(!north){
        // Broad coping beneath the granite posts. Meet the promenade at
        // grade, without running a lip across the footbridge approach.
        const sections=x<bridgeX&&X>bridgeX?[[x,bridgeX-1.37],[bridgeX+1.37,X]]:[[x,X]];
        for(const [l,r] of sections){
          const foot=u=>[u,y+.15,z+.34+(Z-z)*(u-x)/(X-x)];
          quad('pave',[foot(l),k.at(l,160.5),k.at(r,160.5),foot(r)],'#b7bdc6');
          const drop=([x,y,z])=>[x,y-.23,z];
          for(const u of [l,r]){
            const a=foot(u),b=k.at(u,160.5);
            quad('white',[a,b,drop(b),drop(a)],'#7e756c',[u===l?-1:1,0,0]);
          }
        }
      }
      // Split the bank collider at the bridge. Its rails guide the
      // rider across the water, rather than blocking the path beneath.
      if(x<bridgeX&&X>bridgeX){
        const line=u=>z+(Z-z)*(u-x)/(X-x);
        for(const sign of [-1,1]){
          const end=bridgeX+1.37*sign;
          walls.push([sign<0?x:X,sign<0?z:Z,end,line(end)]);
        }
      }else walls.push([x,z,X,Z]);
      const count=Math.ceil((X-x)/.84);
      for(let j=0;j<count;j++){
        const t=(j+.49)/count,u=x+(X-x)*t;
        if(Math.abs(u-bridgeX)<2.15||(!north&&i%3!==1))continue;
        const wave=Math.sin(u*7);
        const g=(j%3===1?large:rock).clone().rotateY(u).scale(1.12,.92+.37*wave,1.03);
        mesh(g,u,y+.115+.07*wave,z+(Z-z)*t+d*(north?.06:-.22),
          ['#827968','#696762','#87847a','#665f54'][(j+i)%4]);
      }
    }
  }

  for(const [i,[x,n,s]] of reaches.entries()){
    const top=Math.max(levels[i-1]??0,levels[i]??0),z=(n+s)/2;
    const bottom=Math.min(ground(x,n),ground(x,s))-.25;
    const end=i===0||i===reaches.length-1;
    box('pave',x,bottom,z,.29,top+.048-bottom,s-n+.59,'#847560');
    const count=Math.ceil((s-n+.72)/.82),span=(s-n+.72)/count;
    for(let j=0;j<count;j++)box('pave',x,top+.046,n-.36+span*(j+.5),.36,end?.125:.038,span-.012,
      ['#a29a8b','#a89f8d','#93897b'][(i+j)%3]);
    if(end){
      walls.push([x,n,x,s]);
      for(let j=0;j<count;j++){
        const Z=n-.36+span*(j+.5);
        mesh((j%2?rock:large).clone().rotateY(Z),x+(i?.31:-.31),top+.16+.085*Math.cos(j*4),Z,
          j%3?'#847d73':'#786d5e');
      }
    }
    else{
      // A thin sheet over the downhill lip of the transverse weir.
      const y=top+.084,Y=levels[i]+.009;
      quad('yueWater',[[x+.18,y,n+.18],[x+.18,y,s-.18],[x+.31,Y,s-.18],[x+.31,Y,n+.18]],
        '#565748',[.68,.733,0],.29);
    }
  }
  chain(k,-1275.5,bridgeX-2.05);
  chain(k,bridgeX+2.05,-1215.5);
  for(const x of benches){
    const y=ground(x,159.7);
    for(const d of [-1,1])box('plain',x+d*.88,y-.19,159.7,.28,.61,.52,stone);
    box('pave',x,y+.39,159.7,2.39,.16,.62,ivory);
    shellBack(k,x,y,159.7);
  }
}
