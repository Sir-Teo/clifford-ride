// 祈福大道 × 鸿福路. The survey has a single traffic line around the
// entire island. The aerial and December 2022 panoramas show much more
// paved turning space between that line and the inside kerb.
import * as T from './lib/three.module.min.js';
import {roadProfile} from './road-wear.js';

const X=-143,Z=-607,R=16.74,brow=-166,level=.165,top=.297,tau=Math.PI*2;
const polar=(t,r)=>[X+r*Math.cos(t),Z+r*Math.sin(t)];
const upward=[0,1,0];
export function gateCircle(x,z){
  if(x<X-31||x>X+31||z<Z-31||z>Z+31)return 0;
  const d=(x-X)**2+(z-Z)**2;
  return d<=R*R?top:d<31*31?level:0;
}

const palms=[[-146.43,-609.58,.677],[-141.01,-610.62,.81],
  [-144.37,-604.17,.768],[-139.36,-605.61,.644]];
// Trees automatically placed along the inner pavement belong on the
// shaded drives either side of the gate. Reuse each existing instance.
const groves=[
  [-181,-579],[-176,-579],[-171,-578],[-180,-572],[-174,-574],[-168,-575],
  [-165,-569],[-172,-568],[-178,-567],[-165,-563],[-174,-561],
  [-113,-579],[-108,-579],[-103,-579],[-117,-574],[-112,-574],[-106,-574],
  [-121,-569],[-115,-568],[-109,-568],[-103,-569],[-117,-562]
];
export function circlePlants(items){
  let tree=0,bush=0;
  for(const t of items){
    if(t.k>3||Math.abs(t.x-X)>28||Math.abs(t.z-Z)>28)continue;
    const r=Math.hypot(t.x-X,t.z-Z);
    if(r<22||r>28)continue;
    if(t.k===0){
      if(tree<palms.length){
        [t.x,t.z,t.s]=palms[tree];t.k=1;t.lift=top;
      }else{
        const q=groves[tree-palms.length];
        if(q)[t.x,t.z]=q;
      }
      tree++;
    }else if(t.k===2){
      const a=bush++*2.4;
      [t.x,t.z]=polar(a,1.4+3.66*Math.abs(Math.cos(a*1.46)));
      t.s=.86+.39*Math.sin(a)**2;t.lift=top;
    }else if(t.k===3){
      // The two existing lamps face the traffic from the opposite kerb.
      if(t.x<X){t.x=-177.2;t.z=-620.6;t.s-=Math.PI}
      else {t.x=-105.32;t.z=-608.4;t.s-=Math.PI}
    }
  }
}

// One small repeating texture for the mown lawn and the red flowering
// beds. The vertex tints also provide soft shadows at the clipped edges.
function blades(rng){
  const n=128,random=rng(8783),data=new Uint8Array(n*n*4);
  for(let i=0;i<n*n;i++){
    const c=112+102*random();
    data.set([c,c,c,255],4*i);
  }
  for(let i=0;i<7600;i++){
    const x=random()*n,y=random()*n,a=random()*tau,l=2+random()*3;
    for(let j=0;j<l;j++){
      const k=((x+Math.cos(a)*j&127)+n*(y+Math.sin(a)*j&127))*4;
      const c=112+79*j/l+63*random();
      data.set([c,c,c,255],k);
    }
  }
  const map=new T.DataTexture(data,n,n);
  map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=true;
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.needsUpdate=true;
  const material=new T.MeshStandardMaterial({map,roughness:.95,vertexColors:true});
  material.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      vec2 p=vMapUv;
      float r=length(p);
      float v=texture2D(map,p*.056).r-.39;
      float w=texture2D(map,p*.19).r-.39;
      float dirt=texture2D(map,p*.029).r-.39;
      float grassShade=smoothstep(5.7,8.7,r+v);
      float corner=abs(p.x*p.y)/max(.1,r*r);
      float edge=1.-smoothstep(.62,1.42,abs(r-13.33)+.3*w);
      float contact=1.-.3*edge*smoothstep(.08,.2,corner);
      diffuseColor.rgb*=contact*(.68+.33*grassShade)*max(.25,1.+v*.37+w*.47+dirt*.23);
    `);
  };
  material.customProgramCacheKey=()=>'gate-roundabout-grass';
  return material;
}

export function gateRoundabout({ground,buf,mats,lin,rng,cyl,box,walls,sign},plants){
  const pavement=buf('road',X,Z),stone=buf('kerb',X,Z),hedge=buf('hedge',X,Z);
  mats.gateGrass=blades(rng);
  const grass=buf('gateGrass',X,Z),random=rng(8194);
  const seed=roadProfile({w:64},0,true);
  const point=(t,r,h)=>{
    const [x,z]=polar(t,r);
    return [x,ground(x,z)+h,z];
  };
  const uv=q=>q.map(([x,,z])=>[x-X,z-Z]);
  const ring=(b,a,c,r,s,h,k,color,n=upward)=>{
    const q=[point(a,r,h),point(c,r,h),point(c,s,k),point(a,s,k)];
    if(b===pavement&&q.some(p=>p[0]<brow)&&q.some(p=>p[0]>brow)){
      for(const side of [-1,1])browHalf(q,[h,h,k,k],side,color);
      return;
    }
    b.quad(...q,n,uv(q),color,b===pavement?seed:undefined);
  };
  // The bank levels off along this terrain line on the west side. A slab
  // laid straight across it left a trough up to 10 cm deep beside road 120.
  function browHalf(q,lifts,side,color){
    const part=[];
    for(let i=0;i<4;i++){
      const j=(i+1)%4,a=q[i],b=q[j],t=(brow-a[0])/(b[0]-a[0]);
      if((a[0]-brow)*side>=0)part.push(a);
      if((a[0]-brow)*(b[0]-brow)<0){
        const z=a[2]+t*(b[2]-a[2]);
        part.push([brow,ground(brow,z)+lifts[i]+t*(lifts[j]-lifts[i]),z]);
      }
    }
    // Repeat the last corner of a triangle to keep the batch in quads.
    for(let i=1;i<part.length-1;i+=2){
      const face=[part[0],part[i],part[i+1],part[Math.min(i+2,part.length-1)]];
      pavement.quad(...face,upward,uv(face),color,seed);
    }
  }
  const grey=lin('#84857f'),lip=lin('#a8a79d');
  const N=120;
  for(let i=0;i<N;i++){
    const a=i*tau/N,c=(i+1)*tau/N,t=(a+c)/2;
    const out=[Math.cos(t),0,Math.sin(t)];
    if(i%2===0)walls.push([...polar(a,R),...polar(a+tau*2/N,R)]);
    let r=R-.045;
    for(const s of [16.94,19.6,21.8,24,26.2,28.6,30.54]){
      const d=s===16.94?.672:.964;
      ring(pavement,a,c,r,s,level-.009,s>29?.069:level-.009,[d,d,d*.97]);
      r=s;
    }
    ring(stone,a,c,R,R,level-.04,top-.017,grey,out);
    ring(stone,a,c,R,R-.018,top-.017,top,lip,[out[0]*.7,.714,out[2]*.7]);
    ring(stone,a,c,R-.018,R-.146,top,top,lip);
    let prev=R-.14;
    for(const radius of [16,14.71,13.02,11.63,9.4,7.68,6.3,4.7,2.6,.6]){
      const d=.52+.14*random();
      ring(grass,a,c,prev,radius,top-.003,top-.003,[.693*d,.768*d,.264*d]);
      prev=radius;
    }
    const g=grass.nv;
    for(const p of [point(a,.6,top-.003),point(c,.6,top-.003),point(0,0,top-.003)])
      grass.v(...p,0,1,0,p[0],p[2],.276,.311,.224);
    grass.tri(g,g+1,g+2);
    // Low lime border around the separate dark wine-coloured bed.
    const edge=t=>6.38+.57*Math.cos(4*t+.45);
    const q=[[a,.262],[c,.262],[c,.634],[a,.634]].map(([t,h])=>point(t,edge(t),h));
    hedge.quad(...q,out,[[0,0],[.38,0],[.38,.44],[0,.44]],[1.42,1.08,.54]);
    const topLeaf=[q[3],q[2],point(c,edge(c)-.61,.635),point(a,edge(a)-.61,.635)];
    hedge.quad(...topLeaf,upward,uv(topLeaf),[1.93,1.7,.77]);
  }
  // Four separate belts. Narrow soil lips and a changing clipped height
  // keep the flowers from reading as equal, free-standing red balls.
  for(let i=0;i<4;i++){
    const angle=t=>i*tau/4+.135+t*(Math.PI/2-.27);
    const section=j=>{
      const a=angle(j/46),r=13.33-.343*Math.cos(4*a),b=.766-.56*Math.exp(-Math.min(j,46-j));
      const h=.53+.088*random();
      return [[r-b-.16,.309],[r+b+.16,.309],[r+b,.317],[r+b-.12,h-.05],
        [r,h],[r-b+.12,h-.046],[r-b,.317]].map(([v,y])=>point(a,v,y));
    };
    let prev=section(0);
    for(let j=1;j<=46;j++){
      const row=section(j),a=angle((j-.5)/46);
      for(const k of [0,2,3,4,5]){
        const q=[prev[k],row[k],row[k+1],prev[k+1]];
        const slope=k===2?.87:k===5?-.87:0;
        const n=[slope*Math.cos(a),Math.sqrt(1-slope*slope),slope*Math.sin(a)];
        const color=k===0?[.18,.096,.055]:slope?[.267,.106,.064]:[.872,.074,.08];
        grass.quad(...q,n,uv(q),color);
      }
      prev=row;
    }
    for(let j=0;j<44;j++){
      const t=angle((j+.5)/44),r=13.34-.343*Math.cos(4*t)+.28*(j%2?1:-1);
      const [x,z]=polar(t,r);
      plants.push([x,z,ground(x,z)+.348,.366+.128*random(),[3.7+random(),.263,.374]]);
    }
  }
  for(let j=0;j<65;j++){
    const t=tau*j/65,[x,z]=polar(t,5.71+.57*Math.cos(4*t+.45));
    plants.push([x,z,ground(x,z)+.42,.726+.15*random(),[1.89,.255,.599]]);
  }
  for(let j=0;j<12;j++){
    const [x,z]=polar(j===0?.30:(j+.34)*tau/12,15.71),y=ground(x,z)+top-.015;
    cyl('metal',x,y,z,.076,.381,'#333936',9,.06);
    cyl('metal',x,y+.381,z,.066,.056,'#232a27',9,.023);
  }
  // The white chevrons point right as seen from each approaching lane.
  for(const t of [.16,1.51,2.94,4.51]){
    const yaw=Math.PI/2-t;
    const [x,z]=polar(t,15.54),y=ground(x,z)+top;
    for(const s of [-1,1])
      cyl('metal',x+s*.57*Math.sin(t),y-.14,z-s*.57*Math.cos(t),.033,.68,'#5d605e',8);
    box('white',x,y+.167,z,1.96,.608,.057,'#eae9e5',yaw);
    box('metal',x+.03*Math.cos(t),y+.186,z+.03*Math.sin(t),1.92,.57,.02,'#195baf',yaw);
    const p=(u,h)=>[x+u*Math.sin(t)+.044*Math.cos(t),y+.471+h,z-u*Math.cos(t)+.044*Math.sin(t)];
    for(const u of [-.637,0,.637])for(const s of [-1,1]){
      const q=[p(u-.245,s*.264),p(u-.019,s*.264),p(u+.254,0),p(u+.028,0)];
      stone.quad(...q,[Math.cos(t),0,Math.sin(t)],uv(q),[1.32,1.35,1.41]);
    }
  }
  circleBoards({box,cyl,ground,sign});
}

// The December 2022 hospital wayfinding board faces incoming traffic
// on 鸿福路. The blue roundabout sign is on the side facing the gate.
function circleBoards({box,cyl,ground,sign}){
  const [x,z]=polar(.442,15.65),y=ground(x,z)+top,yaw=1.35;
  box('plain',x,y-.123,z,1.376,3.44,.13,'#ced4cc',yaw);
  sign('',x+Math.sin(yaw)*.069,y+1.656,z+Math.cos(yaw)*.069,yaw,1.34,3.305,
    {bg:'#a34240',streetPlate:true,pixelsPerMetre:164,glow:.245,draw(g,w,h){
      g.textAlign='left';
      g.fillStyle='#f4f1e9';g.fillRect(0,0,w,h*.056);
      g.fillStyle='#0c526a';g.font='bold '+w*.108+'px sans-serif';
      g.fillText('祈福医院',w*.12,h*.031);
      g.fillStyle='#ac3552';g.fillRect(0,h*.214,w,h*.651);
      g.fillStyle='#f9f6f3';g.beginPath();g.arc(w*.273,h*.135,w*.151,0,tau);g.fill();
      g.strokeStyle='#a34240';g.lineWidth=.031*w;
      g.beginPath();g.moveTo(w*.273,h*.176);g.lineTo(w*.273,h*.099);
      g.lineTo(w*.18,h*.14);g.moveTo(w*.273,h*.099);g.lineTo(w*.364,h*.14);g.stroke();
      for(const [i,[cn,en]] of [['急诊科','EMERGENCY'],['胸痛中心','CHEST PAIN CENTER'],
        ['卒中中心','STROKE CENTER'],['发热门诊','FEVER CLINIC']].entries()){
        g.font='bold '+w*.187+'px sans-serif';
        g.fillText(cn,w*.094,h*(.293+.157*i));
        g.font='bold '+w*.067+'px sans-serif';
        g.fillText(en,w*.094,h*(.358+.157*i));
      }
    }});
  const [X,Z]=polar(1.88,15.4),h=ground(X,Z)+top;
  cyl('metal',X,h-.1,Z,.048,2.46,'#a8adaa',10);
  sign('',X,h+2.23,Z+.052,0,.79,.79,{streetPlate:true,pixelsPerMetre:164,glow:.124,
    draw(g,w,h){
      g.translate(w*.5,h*.5);
      g.fillStyle='#205eb0';g.beginPath();g.arc(0,0,w*.496,0,tau);g.fill();
      for(let j=0;j<3;j++){
        g.rotate(tau/3);g.strokeStyle='#faf9ee';g.lineWidth=.082*w;
        g.beginPath();g.arc(0,0,w*.303,.56,1.94);g.stroke();
        g.fillStyle='#faf9ee';g.beginPath();g.moveTo(w*.218,w*.056);
        g.lineTo(w*.389,w*.146);g.lineTo(w*.182,w*.244);g.fill();
      }
    }});
}
