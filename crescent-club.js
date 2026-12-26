// Unnamed west crescent. Heights in absolute metres retain the existing hillside.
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
  entry=[[-1089,494],[-1078,489],[-1065,492],[-1053,500],[-1055,513],[-1084,521]],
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
  return {...data,crescent:{plan:roofs.map((p,i)=>[5,i?3:2,1,'',p.flat().map(x=>Math.round(10*x)),2])}};
}
export const crescentCuts=[[-10924,4978],[-10912,5028]];
export function crescentBlocked({x,z,k}){
  // The source has parallel cars across the entrance. Keep the next car south.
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
  if(x< -1094||x> -1004||z<442||z>522)return 0;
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
  const ids=p.map(([x,z])=>B.v(x,isY?h(x,z):h,z,...up,x*.33,z*.33,...c));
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
function facade(W,a,b,y,Y,tall,entrance){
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
      const l=Math.max(t+((entrance&&t===y)||tall?0:.82),grade+.06),h=Math.min(t+(tall?4.08:3.43),Y-.38);
      if(h-l<.5)continue;
      face(j-.04,k+.04,l-.05,h+.05,.03,edge);
      face(j,k,l,h,.046,tall?dark:green,'foyer');
      face(j,k,l+.12,l+(h-l)*.42,.05,tall?'#3c6367':'#6f9186','foyer');
      for(const f of [.25,.5,.75]){
        const m=j+(k-j)*f;
        face(m-.026,m+.026,l,h,.066,tall?metal:chalk);
      }
      face(j,k,h-.58,h-.52,.071,tall?metal:chalk);
      if(entrance&&t===y)face(u+w*.5-.05,u+w*.5+.05,l+.78,l+1.2,.08,stone);
    }
  }
  span(W,a,b,Y-.35,.36,.4,chalk);
}
function structure(W,p,i){
  const lo=[28.14,27.18,28.12][i],roof=[36.44,39.63,40.57][i],top=[40.21,42.14,45.1][i];
  edges(p,(a,b,j)=>{
    W.walls.push([...a,...b]);
    facade(W,i===0?b:a,i===0?a:b,lo,roof,i===1&&j<9,i===1&&j===25);
  });
  surface(W,p,roof,i===2?'#797770':brick);
  rim(W,p,roof,.49,.2,wall);
  rim(W,p,roof+.49,.08,.28,chalk);
  W.tops.push({crescent:true,st:5,p,lo,top,floors:i?3:2,name:''});
}
// The triangular lattice sits just outside the dark faceted glass.
function dome(W){
  const x=-1065,z=516.8,y=28.8,r=6.7,n=24;
  W.cyl('plain',x,26,z,r,2.81,green,n);
  const base=ellipse(x,z,r,r,0,n);
  edges(base,(a,b)=>W.walls.push([...a,...b]));
  for(let i=0;i<7;i++){
    const ring=j=>seq(n,k=>{
      const phi=j*PI/14,t=PI*2*(k+j*.5)/n;
      return [x+r*Math.cos(phi)*Math.cos(t),y+r*Math.sin(phi),z+r*Math.cos(phi)*Math.sin(t)];
    });
    const a=ring(i),b=ring(i+1),M=W.buf('foyer',x,z);
    const idx=p=>M.v(...p,(p[0]-x)/r,(p[1]-y)/r,(p[2]-z)/r,0,0,...W.lin('#25474a'));
    for(let k=0;k<n;k++){
      const j=(k+1)%n;
      M.tri(idx(a[k]),idx(b[k]),idx(a[j]));
      if(i<6)M.tri(idx(a[j]),idx(b[k]),idx(b[j]));
      for(const q of i===6?[a[j],b[k]]:[a[j],b[k],b[(k+n-1)%n]]){
        const p=a[k],dx=q[0]-p[0],dz=q[2]-p[2],dy=q[1]-p[1],L=Math.hypot(dx,dz,dy);
        W.box('metal',p[0]+dx/2,p[1]+dy/2-.035,p[2]+dz/2,.07,.07,L,metal,Math.atan2(dx,dz),-Math.asin(dy/L));
      }
    }
  }
}
function roofscape(W){
  // Elliptic stair volume above the junction of the southern bar and the terrace.
  surface(W,glass,44.89,brick);
  edges(glass,(a,b)=>{
    span(W,a,b,39.5,3.65,.21,wall);
    span(W,a,b,43.15,1.74,.16,green,'foyer');
    W.box('metal',a[0],43.1,a[1],.104,1.8,.104,metal);
  });
  rim(W,glass,44.89,.21,.24,metal);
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
  // Shallow glazed fan on white radial ribs over the recessed doorway.
  const q=arc(-1050,507,14.7,159,210,12),o=[-1054,506.8];
  surface(W,[o,...q],31.64,'#96b1af','foyer');
  edges(q,(a,b,i)=>{
    span(W,a,b,31.55,.18,.17,chalk);
    span(W,o,a,31.58,.16,.095,chalk);
    if(i===1||i===10){
      W.cyl('metal',a[0],26,a[1],.12,5.6,chalk);
      W.walls.push([a[0]-.15,a[1],a[0]+.15,a[1]]);
    }
  },false);
  span(W,o,q.at(-1),31.58,.16,.095,chalk);
}
function basin(W,i){
  const [u,v,a,b]=basins[i],y=heights[i],p=pools[i],B=W.buf('plain',...p[0]);
  // Warp the interior stripes while keeping the boundary exactly elliptical.
  const vertex=(x,t,c)=>{
    const f=t+.082*Math.sin(x*6+i)*(1-t*t),[X,Z]=rot(u+a*x,v+b*Math.sqrt(Math.max(0,1-x*x))*f);
    return B.v(X,y+.035,Z,...up,0,0,...W.lin(c));
  };
  for(let j=0;j<8;j++){
    const c=j%2?'#65bbcf':'#93d4df',t=j*.25-1;
    let last;
    for(let k=0;k<=32;k++){
      const x=-Math.cos(k*PI/32),l=vertex(x,t,c),r=vertex(x,t+.25,c);
      if(k>1)B.tri(last[0],last[1],l);
      if(k&&k<32)B.tri(l,last[1],r);
      last=[l,r];
    }
  }
  rim(W,p,y,.15,.26,chalk);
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
    W.box('plain',x,26,z,.72,5.34,1.97,stone,-.795);
    W.ball('plain',x,31.56,z,.25,chalk);
    W.walls.push([...rot(i,-1),...rot(i,1)]);
  }
  const p=courts[0],y=heights[2];
  surface(W,p,y+.025,'#66866d');
  rim(W,p,y+.03,.015,.082,chalk);
  for(const x of [-1086.8,-1063.8]){
    const end=strip(x,448,4.6,5);
    surface(W,end,y+.05,'#ab674c');
    rim(W,end,y+.055,.012,.08,chalk);
  }
  span(W,[-1073,443.5],[-1073,457.5],y+.03,.015,.08,chalk);
  rim(W,ellipse(-1073,450.5,1.8),y+.05,.015,.08,chalk);
  rail(W,decks[2],y);
}
function garden(W){
  const G=(x,z)=>W.ground(x,z)+.09,plants=trees.map(t=>({...t}));
  // Densely sample the grade at the drop-off, keeping the western edge flush.
  const fan=(p,h,color)=>{
    const centre=p.reduce(([x,z],[u,v])=>[x+u/p.length,z+v/p.length],[0,0]);
    edges(p,(a,b)=>{
      const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/2.4);
      for(let j=0;j<n;j++){
        const u=mix(a,b,j/n),v=mix(a,b,(j+1)/n);
        for(let k=1;k<=8;k++){
          const q=[mix(centre,u,k/8),mix(centre,v,k/8),mix(centre,v,(k-1)/8)];
          if(k>1)q.push(mix(centre,u,(k-1)/8));
          surface(W,q,(x,z)=>G(x,z)+h,color,'pave');
        }
      }
    });
  };
  fan(entry,0,'#dfd3be');
  fan(drive,.037,'#d3c5af');
  for(let r=4;r<=10;r+=1.4){
    edges(ellipse(-1074,506,r,r,0,56),(a,b)=>{
      span(W,a,b,G(...mix(a,b,.5))+.018,.022,.16,'#a6927f');
    });
  }
  beds.forEach((p,i)=>{
    const y=Math.max(...p.map(q=>G(...q)))+.22;
    surface(W,p,y,'#5a7841');
    for(const t of plants)if(inside(p,t.x,t.z))t.lift=y-W.ground(t.x,t.z);
    edges(p,(a,b,j)=>{
      span(W,a,b,25,y-24.94,.18,stone);
      W.walls.push([...a,...b]);
      if(!(j%2)){
        const [x,z]=a;
        plants.push({x,z,k:2,s:i?.68:.58,lift:y-W.ground(x,z)});
      }
    });
  });
  W.ball('plain',-1074,27.65,506,2.69,'#487239',.39);
  return plants;
}
export function makeCrescent(W){
  if(!W.D.crescent)return [];
  roofs.forEach((p,i)=>structure(W,p,i));
  dome(W);
  roofscape(W);
  terraces(W);
  return garden(W);
}
