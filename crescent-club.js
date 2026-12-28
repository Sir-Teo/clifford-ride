// 半山会所. Heights in absolute metres retain the existing hillside.
import {returnLift} from './crescent-door.js';
import {clubShops,shopRoof,shopRise} from './crescent-shops.js';
import {ShapeUtils,Vector2} from './lib/three.module.min.js';

const PI=Math.PI,seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)),
  ellipse=(x,z,a,b=a,t=0,n=32)=>seq(n,i=>{
    const u=a*Math.cos(2*i*PI/n),v=b*Math.sin(2*i*PI/n);
    return [x+u*Math.cos(t)-v*Math.sin(t),z+v*Math.cos(t)+u*Math.sin(t)];
  }),
  arc=(x,z,r,start,end,n)=>seq(n+1,i=>{
    const a=(start+(end-start)*i/n)*PI/180;
    return [x+r*Math.cos(a),z+r*Math.sin(a)];
  }),
  snap=p=>p.map(q=>q.map(v=>Math.round(v*10)/10)),
  mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t),
  strip=(x,z,w,h)=>[[x,z],[x+w,z],[x+w,z+h],[x,z+h]],
  north=(r)=>arc(-1031,451,r,109,157,12),
  sweep=(r)=>arc(-1057,517,r,-65,30,22),
  wing=snap([...north(36),...north(47).reverse()]),
  bar=[[-1074,519],[-1056,513],[-1044,544],[-1062,551]],
  crescent=snap([...sweep(35),[-1041,534],[-1049.5,528.5],bar[1],[-1054,500],wing.at(-1)]),
  roofs=[wing,crescent,bar],
  glass=ellipse(-1050,524,8,4,-.75),
  rot=(u,v)=>[-1033+.7*u-.714*v,463+.714*u+.7*v],
  local=p=>p.map(q=>rot(...q)),
  basins=[[-.3,10.8,13.5,9.1],[.3,-10,14.4,8.38]],
  pools=basins.map(q=>local(ellipse(...q,0,64))),
  decks=[local([[-15,1],[15,1],[15,15],[9,21],[-10,21],[-15,16]]),local([[-16,-1],[-16,-14],[-9,-20],[9,-20],[16,-14],[16,-1]]),strip(-1088,442.5,30,16)],
  heights=[29.67,30.79,29.03],
  courts=[strip(-1086.8,443.5,27.6,14)],
  entry=[[-1089,494],[-1081,487],[-1074,478],...wing.slice(15),[-1054,500],[-1056,513],[-1074,519],[-1084,521]],
  drive=[[-1093,494.8],[-1087.6,493.4],[-1084.9,505.8],[-1090.1,506.6]],
  beds=[ellipse(-1074,506,3.75),ellipse(-1080,478,5,8),ellipse(-1022,541,6,5)],
  trees=[[-1083,469],[-1079,476],[-1082,482],[-1021,542],[-1018,536],
    [-1016,526],[-1016,515],[-1017,501],[-1022,493],[-1015,484],[-1053,557],
    [-1042,551],[-1033,545],[-1069,459],[-1057,451],[-1048,445]]
    .map(([x,z],i)=>({x,z,k:i%3?0:1,s:.74+i%4*.08}));

export const crescentMap={decks:[...decks,entry,drive],beds,trees,pools,courts};
const hash=a=>a?.reduce((h,v)=>Math.imul(h,31)+v|0,0);
export function crescentModel(data){
  if(data.crescent||hash(data.roads?.[14]?.[5])!==-1041765977||
    hash(data.roads?.[20]?.[5])!==-424115899)return data;
  return {...data,crescent:{plan:roofs.map((p,i)=>[5,[2,3,1][i],1,i===1?'半山会所':'',p.flat().map(x=>Math.round(10*x)),2])}};
}
export const crescentCuts=[[-10924,4978],[-10912,5028]];
export function crescentBlocked({x,z,k,yiyunBay,clubBay}){
  if(k===4&&clubBay)return false;
  // Three marked spaces across the street-side edge of the old
  // rectangular reservation, south of the low club wing.
  if(k===4&&yiyunBay&&x< -1069&&z>551)return false;
  // The source has parallel cars across the entrance. Keep the next car south.
  if(k===3&&x===-1090.5&&z===503.3)return true;
  if(k===4&&x>=-1095&&x<=-1090&&z>=494&&z<=505)return true;
  if(k<3&&x>=-1093&&x<=-1084&&z>=493&&z<=507&&inside(drive,x,z))return true;
  return z>=441&&z<=558&&x>=-1090+Math.max(0,(z-505)*.35)&&x<= (z<489?-1005:-1011);
}
function inside(p,x,z){
  let hit=false;
  for(let i=0,j=p.length-1;i<p.length;j=i++){
    const [a,b]=p[j],[c,d]=p[i];
    if((b>z)!==(d>z)&&x<a+(c-a)*(z-b)/(d-b))hit=!hit;
  }
  return hit;
}
export function crescentLift(x,z,ground){
  if(z>522)return returnLift(x,z,ground);
  if(x< -1094||x> -1004||z<442)return 0;
  if(inside(drive,x,z))return .127;
  if(inside(entry,x,z))return .09;
  const u=.7*(x+1033)+.714*(z-463),v=.7*(z-463)-.714*(x+1033);
  if(Math.abs(u)<=15&&Math.abs(v)<1)return 29.83+.16*Math.min(6,Math.floor((1-v)*3.5))-ground(x,z);
  for(let i=0;i<decks.length;i++)if(inside(decks[i],x,z))return Math.max(0,heights[i]-ground(x,z));
  return 0;
}

const chalk='#f2efdf',wall='#dcdad0',edge='#a0a496',metal='#879999',green='#416765',
  brick='#aa665a',stone='#d9c9ac',dark='#29444a',up=[0,1,0],uv=[[0,0],[1,0],[1,1],[0,1]];
function edges(p,f,close=true){
  for(let i=0;i<p.length-(close?0:1);i++)f(p[i],p[(i+1)%p.length],i);
}
function surface(W,p,h,color,mat='plain'){
  const B=W.buf(mat,...p[0]),c=W.lin(color),isY=typeof h==='function';
  const ids=p.map(([x,z],i)=>B.v(x,isY?h(x,z,i):h,z,...up,x*.33,z*.33,...c));
  for(const [a,b,c] of ShapeUtils.triangulateShape(p.map(q=>new Vector2(...q)),[]))B.tri(ids[c],ids[b],ids[a]);
}
function span(W,a,b,y,h,d,color,mat='plain'){
  const x=b[0]-a[0],z=b[1]-a[1];
  W.box(mat,a[0]+x/2,y,a[1]+z/2,Math.hypot(x,z)+.012,h,d,color,Math.atan2(-z,x));
}
function rim(W,p,y,h,d,c){
  edges(p,(a,b)=>span(W,a,b,y,h,d,c));
}
function rail(W,p,y,closed=true){
  edges(p,(a,b)=>{
    span(W,a,b,y+.99,.055,.065,metal,'metal');
    span(W,a,b,y+.36,.034,.04,metal,'metal');
    const n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/1.6);
    for(let i=0;i<n;i++){
      const [x,z]=mix(a,b,i/n);
      W.box('metal',x,y,z,.052,1,.052,metal);
    }
  },closed);
}
function film(W,p,q,h,k,color){
  for(let i=1;i<p.length;i++){
    const a=p[i-1],b=p[i],c=q[i],d=q[i-1];
    W.buf('plain',...a).quad([a[0],h,a[1]],[b[0],h,b[1]],[c[0],k,c[1]],[d[0],k,d[1]],up,uv,W.lin(color));
  }
}
// Positive shoelace winding, with the glazing slightly proud of the plaster.
function facade(W,a,b,y,Y,tall){
  const x=b[0]-a[0],z=b[1]-a[1],L=Math.hypot(x,z),nx=z/L,nz=-x/L;
  const Q=(u,t,v)=>[a[0]+u*x/L+v*nx,t,a[1]+u*z/L+v*nz];
  const face=(u,v,lo,hi,o,c,mat='plain')=>{
    W.buf(mat,...a).quad(Q(v,lo,o),Q(u,lo,o),Q(u,hi,o),Q(v,hi,o),[nx,0,nz],uv,W.lin(c));
  };
  face(0,L,Math.min(W.ground(...a),W.ground(...b),y)-1,Y,0,wall);
  const N=Math.max(1,Math.round(L/3.2)),w=L/N;
  for(let i=0;i<N;i++){
    const u=w*i,g=tall?.055:.21,j=u+g,k=u+w-g;
    const grade=W.ground(...mix(a,b,(i+.5)/N));
    for(let t=y;t<Y-2;t+=4.15){
      if(t+2<grade)continue;
      const l=Math.max(t+(tall?0:.82),grade+.06),h=Math.min(t+(tall?4.08:3.43),Y-.38);
      if(h-l<.5)continue;
      face(j-.04,k+.04,l-.05,h+.05,.03,edge);
      face(j,k,l,h,.046,tall?dark:green,'foyer');
      face(j,k,l+.12,l+(h-l)*.42,.05,tall?'#3c6367':'#6f9186','foyer');
      for(const f of [.25,.5,.75]){
        const m=j+(k-j)*f;
        face(m-.026,m+.026,l,h,.066,tall?metal:chalk);
      }
      face(j,k,h-.58,h-.52,.071,tall?metal:chalk);
    }
  }
  span(W,a,b,Y-.35,.36,.4,chalk);
}
function structure(W,p,i){
  const lo=[28.14,27.18,25.84][i],roof=[36.44,39.63,shopRoof][i],top=[40.21,42.14,shopRoof+shopRise+.57][i];
  edges(p,(a,b,j)=>{
    W.walls.push([...a,...b]);
    if(i===2||i===0&&j>=13&&j<25||i===1&&j===25)return;
    facade(W,i===0?b:a,i===0?a:b,lo,roof,i===1&&j<9);
  });
  if(i===2){
    const corners=p.map((_,j)=>roof+(j<2?0:shopRise));
    surface(W,p,(x,z,j)=>corners[j],'#797770');
    edges(p,([x,z],[X,Z],j)=>{
      const y=corners[j],Y=corners[(j+1)%4],a=Math.atan2(z-Z,X-x);
      const tilt=Math.atan2(Y-y,Math.hypot(X-x,Z-z));
      for(const [h,H,d,c] of [[-.062,.552,.202,wall],[.49,.08,.28,chalk]])
        W.box('plain',(x+X)/2,(y+Y)/2+h,(z+Z)/2,Math.hypot(X-x,Z-z,Y-y)+.042,H,d,c,a,0,tilt);
    });
  }else{
    surface(W,p,roof,brick);
    rim(W,p,roof,.49,.2,wall);
    rim(W,p,roof+.49,.08,.28,chalk);
  }
  W.tops.push({crescent:true,st:5,p,lo,top,floors:[2,3,1][i],name:i===1?'半山会所':''});
}
function roofscape(W){
  // Elliptic stair volume above the junction of the southern bar and the terrace.
  surface(W,glass,41.39,brick);
  edges(glass,(a,b)=>{
    span(W,a,b,33.63,6.02,.21,wall);
    span(W,a,b,39.65,1.74,.16,'#7bada0','foyer');
    W.box('metal',a[0],39.61,a[1],.104,1.8,.104,metal);
  });
  rim(W,glass,41.39,.21,.24,metal);
  // Ribbed barrel canopy, leaving the inner burgundy terrace exposed.
  const shell=i=>sweep(24+i*1.34),h=i=>40.68+1.46*Math.sin(PI*i/8);
  for(let i=0;i<8;i++){
    const p=shell(i),q=shell(i+1);
    film(W,p,q,h(i),h(i+1),i%2?'#e5e4d9':'#eeeee8');
    for(const j of [0,4,8,12,16,20,22]){
      const [x,z]=mix(p[j],q[j],.5),dy=h(i+1)-h(i);
      W.box('metal',x,(h(i)+h(i+1))/2-.06,z,Math.hypot(1.34,dy)+.02,.12,.1,chalk,
        Math.atan2(517-z,x+1057),0,Math.atan2(dy,1.34));
    }
  }
  for(const i of [0,8]){
    const p=shell(i);
    edges(p,(a,b,j)=>{
      span(W,a,b,40.56,.13,.17,chalk);
      if(!(j%2))W.box('metal',a[0],39.63,a[1],.11,1,.11,metal);
    },false);
  }
  // Curved northern sun deck and the white stretched fabric over it.
  const a=north(36),b=north(46.9);
  rail(W,a,36.95,false);
  for(const p of [a,b])for(let j=0;j<=12;j+=3)W.cyl('metal',p[j][0],36.44,p[j][1],.086,p===a?3.7:2.63,metal,8);
  for(let i=0;i<12;i++){
    const p=[a[i],b[i],b[i+1],a[i+1]],Y=j=>40.14-.82*Math.abs(Math.sin(PI*j/3));
    W.buf('plain',...a[i]).quad(...p.map(([x,z],j)=>[x,j===1||j===2?39.07:Y(i+(j===3)),z]).reverse(),up,uv,W.lin(chalk));
  }
}
function basin(W,i){
  const [u,v,a,b]=basins[i],y=heights[i],p=pools[i],B=W.buf('plain',...p[0]);
  // Warp the interior stripes while keeping the boundary exactly elliptical.
  const vertex=(x,t,c)=>{
    const f=t+.082*Math.sin(x*6+i)*(1-t*t),[X,Z]=rot(u+a*x,v+b*Math.sqrt(Math.max(0,1-x*x))*f);
    return B.v(X,y+.035,Z,...up,0,0,...W.lin(c));
  };
  for(let j=0;j<8;j++){
    const c=j%2?'#459ac1':'#78c1da',t=j*.25-1;
    let last;
    for(let k=0;k<=32;k++){
      const x=-Math.cos(k*PI/32),l=vertex(x,t,c),r=vertex(x,t+.25,c);
      if(k>1)B.tri(last[0],last[1],l);
      if(k&&k<32)B.tri(l,last[1],r);
      last=[l,r];
    }
  }
  rim(W,p,y,.115,.26,'#9e9381');
  rim(W,p,y+.114,.052,.29,'#e0cfb6');
  edges(p,(a,b)=>W.walls.push([...a,...b]));
  if(!i){
    const q=local(ellipse(-8.25,10.8,4.66));
    surface(W,q,y+.06,'#92dce5');
    rim(W,q,y+.06,.05,.29,'#48737b');
  }
}
function terraces(W){
  decks.forEach((p,i)=>{
    const h=heights[i];
    surface(W,p,h,stone,'pave');
    edges(p,(a,b,j)=>{
      span(W,a,b,26,h-26,.17,'#b6ab97');
      if(i===2||j!==(i===0?0:5))W.walls.push([...a,...b]);
    });
    if(i<2)basin(W,i);
  });
  for(let i=0;i<7;i++){
    const step=u=>rot(u,.86-i*2/7);
    span(W,step(-15),step(15),26,3.83+i*.16,.3,'#c5b59a');
  }
  for(let i=-15;i<=15;i+=5){
    const [x,z]=rot(i,0);
    W.box('plain',x,26,z,.67,5.23,1.94,'#ae9579',-.795);
    W.box('plain',x,31.23,z,.83,.11,2.1,stone,-.795);
    W.ball('plain',x,31.56,z,.25,chalk);
    W.walls.push([...rot(i,-1),...rot(i,1)]);
  }
  // White recliners on the wider, clipped corners of the high deck.
  for(const [u,v]of [[-12.8,-15.25],[-11.2,-16.44],[11.02,-16.47],[12.6,-15.17]]){
    const s=Math.sign(u),[x,z]=rot(u,v),a=-.795+s*.64,h=heights[1];
    const put=(w,y,d,L,b,D,c,t=0)=>W.box('white',x+Math.cos(a)*w+Math.sin(a)*d,
      h+y,z-Math.sin(a)*w+Math.cos(a)*d,L,b,D,c,a,t);
    put(0,.34,.34,.7,.088,1.32,chalk);
    put(0,.58,-.55,.7,.083,.81,chalk,.76);
    for(const q of [-1,1])for(const j of [-.21,.78])put(q*.289,0,j,.063,.37,.078,chalk);
    W.walls.push([x-.78*Math.sin(a),z-.78*Math.cos(a),x+.9*Math.sin(a),z+.9*Math.cos(a)]);
  }
  tennis(W,heights[2]);
}
function tennis(W,y){
  const wire='#1d433c',p=decks[2];
  surface(W,p,y+.013,'#a45548');
  surface(W,courts[0],y+.023,'#4b7964');
  const mesh=W.mats?.clubMesh?'clubMesh':W.mats?.cultureMesh?'cultureMesh':'rail';
  function net(a,b,h,H){
    const [x,z]=a,[X,Z]=b,L=Math.hypot(X-x,Z-z);
    W.buf(mesh,x,z).quad([x,y+.04,z],[X,y+.04,Z],[X,y+H,Z],[x,y+h,z],
      [(z-Z)/L,0,(X-x)/L],[[0,0],[3*L,0],[3*L,3*H],[0,3*h]],W.lin(wire));
  }
  rim(W,strip(-1084.89,445.01,23.78,10.98),y+.032,.014,.078,chalk);
  for(const s of [-1,1]){
    span(W,[-1084.89,450.5+s*4.115],[-1061.11,450.5+s*4.115],y+.032,.014,.058,chalk);
    span(W,[-1073+s*6.4,446.38],[-1073+s*6.4,454.62],y+.032,.014,.06,chalk);
    const z=450.5+s*6.1;
    net([-1073,450.5],[-1073,z],.94,1.1);
    W.cyl('metal',-1073,y,z,.05,1.18,wire,8);
    W.box('white',-1073,y+.999,450.5+s*3.05,.041,.049,6.11,chalk,0,-s*.026);
  }
  span(W,[-1079.4,450.5],[-1066.6,450.5],y+.032,.015,.065,chalk);
  edges(p,(a,b)=>{
    const n=Math.round(Math.hypot(a[0]-b[0],a[1]-b[1])/3.5);
    for(let i=0;i<n;i++){
      const [x,z]=mix(a,b,i/n);
      W.cyl('metal',x,y,z,.061,4.02,wire,7);
    }
    for(const h of [.23,1.92,3.95])span(W,a,b,y+h,.056,.05,wire,'metal');
    net(a,b,3.95,3.95);
  });
}
function garden(W){
  const G=(x,z)=>W.ground(x,z)+.09,plants=trees.map(t=>({...t}));
  // The planted screen around the pool perimeter leaves the central
  // steps and the narrow, ball-topped divider unobstructed.
  for(let i=-8;i<=8;i++){
    const [x,z]=rot(i*1.05,-20.77);
    plants.push({x,z,y:30.05,k:2,s:1.31,c:[.9,1,.71]});
    if(i%6===0&&W.roadGap(x+.98,z-.89)>3)plants.push({x:x+.98,z:z-.89,k:1,s:.94});
  }
  for(let i=0;i<9;i++){
    const [x,z]=rot(17.1,-12+i*2.6);
    plants.push({x,z,k:i%4?2:1,s:i%4?1.53:.92});
  }
  // Overlapping circular motifs in three colours of interlocking paving.
  // Draw one patch on the existing grade, including the dropped kerb.
  const paint=(p,x,z,X,Z,h)=>W.patch(x,z,X,Z,21,(g,w,d)=>{
    g.translate(-x,-z);
    g.beginPath();for(const pt of p)g.lineTo(...pt);g.closePath();g.clip();
    g.fillStyle='#bdb8a8';g.fillRect(x,z,w,d);
    g.lineWidth=.021;
    function wheel(a,b,radii){
      for(let i=0;i<radii.length;i++){
        const r=radii[i];
        g.beginPath();g.arc(a,b,r,0,PI*2);g.fillStyle=['#85898f','#ccc4af','#888e99','#c3bcaa','#9f8d79'][i];g.fill();
        g.strokeStyle='rgba(64,58,55,.58)';
        const stop=radii[i+1]||0;
        g.beginPath();
        for(let q=r;q>stop;q-=.183){
          const n=Math.ceil(2*PI*q/.31);
          g.moveTo(a+q,b);g.arc(a,b,q,0,2*PI);
          for(let j=0;j<n;j++){
            const t=2*PI*(j+q)/n,u=Math.cos(t),v=Math.sin(t);
            g.moveTo(a+q*u,b+q*v);g.lineTo(a+(q-.18)*u,b+(q-.18)*v);
          }
        }
        g.stroke();
      }
    }
    wheel(-1074,506,[16.8,14.8,12.7,10.6,8.6]);
    wheel(-1084.3,509.8,[5.86,4.74,3.34,2.34,1.15]);
    wheel(-1069.9,492.8,[6.1,4.75,3.42,2.58,1.27]);
    wheel(-1074,506,[8.84,7.77,6.54,5.32,4.18]);
    g.translate(x,z);W.speck(g,w,d,3600,.037);
  },h,.88,false);
  paint(entry,-1090,474,-1046,498,.09);
  paint(entry,-1090,498,-1046,522,.09);
  paint(drive,-1093,493,-1084,507,.127);
  beds.forEach((p,i)=>{
    const y=Math.max(...p.map(q=>G(...q)))+(i?.22:.04);
    surface(W,p,y,'#5a7841');
    for(const t of plants)if(inside(p,t.x,t.z))t.lift=y-W.ground(t.x,t.z);
    edges(p,(a,b,j)=>{
      span(W,a,b,25,y-24.94,.18,stone);
      W.walls.push([...a,...b]);
      if(!i||!(j%2)){
        const [x,z]=a;
        if(i)plants.push({x,z,k:2,s:.68,lift:y-W.ground(x,z)});
        else plants.push({x:x*.92-1074*.08,z:z*.92+506*.08,k:2,s:.53,y:y-.075,c:[.85,1.08,.81]});
      }
    });
  });
  const Y=Math.max(...beds[0].map(q=>G(...q)))+.05;
  W.cyl('hedge',-1074,Y,506,3.28,.37,[.83,.57,.57],32);
  W.cyl('hedge',-1074,Y+.34,506,2.89,.49,[.61,.86,.49],32,2.77);
  for(let j=0;j<42;j++){
    const a=2*PI*j/42;
    plants.push({x:-1074+3.04*Math.sin(a),z:506+3.04*Math.cos(a),y:Y+.07,k:2,s:.69,c:[1.01,.55,.58]});
  }
  for(let j=0;j<6;j++)plants.push({x:-1083.91+j*.85,z:492.21+j*.46,k:5,s:.18+j*.065});
  plants.push({x:-1085,z:490,k:0,s:1.08},{x:-1082.67,z:486,k:0,s:.99});
  return plants;
}
export function makeCrescent(W){
  if(!W.D.crescent)return [];
  roofs.forEach((p,i)=>structure(W,p,i));
  const shops=clubShops(W,wing,crescent,bar);
  roofscape(W);
  terraces(W);
  return [...garden(W),...shops];
}
