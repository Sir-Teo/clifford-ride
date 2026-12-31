// North-facing Baidu panoramas, 2 May 2017. See docs/funing-road.md.
// The red and black cars occupy the eastern shoulder, away from the
// kindergarten stairs. The southern arm continues to the newer school.
import {yardSurface} from './yuxian-yard.js';
const green='#177963',iron='#43494a',stone='#d7cfc0';
const blue=[.022,.036,.069],white=[.91,.895,.869],black=[.017,.019,.024];

export function funingItems(){
  const items=[];
  for(const [x,z,parkModel,s,c] of [
    [1175.02,197.96,0,-.018,black],[1175.02,191.75,0,.023,[.61,.043,.033]],
    [1174.99,180.4,2,Math.PI,white],[1167.15,176.75,0,.02,[.51,.52,.55]],
    [1187.54,212.19,0,.17,white],[1190.52,212.32,6,3.31,[.29,.32,.36]],
    [1193.57,212.21,1,.14,black],[1199.4,212.24,2,.12,white],
    [1202.32,212.31,0,3.23,blue]
  ])items.push({x,z,k:4,s,c,parkModel});
  for(const [z,s,c] of [[196.74,2.12,black],[197.81,2.02,blue],[198.99,1.93,black],
    [200.18,2.11,[.065,.062,.071]]])items.push({x:1167.18,z,k:5,s:s-Math.PI,c});
  // Crown heights and colours are estimated. Leave the centre of the
  // portal clear from the other side of the street in both modes.
  for(const [i,[x,z,s]] of [[1163.65,176.52,.79],[1163.94,196.5,.76],[1163.79,201.6,.78],
    [1163.49,208.88,.76],[1183.01,216.23,.97],[1189.18,216.38,1.08],
    [1196.37,216.59,1.13],[1204.26,216.75,.91],[1161.7,235.7,.98],
    [1159.4,247.8,1.1],[1152.55,253.77,.86],[1151.78,285.82,1.07],
    [1146.02,287.57,.93],[1140.6,289.11,1.14]].entries())
    items.push({x,z,k:0,s,crown:i%3===0?0:1,azimuth:i*1.264,stretch:1.03,c:[.81,.98,.71]});
  for(const [x,z,n,dx,dz] of [[1163.01,195.9,17,0,.62],[1163.25,173.83,8,0,.65],
    [1178.46,205.3,7,.56,0],[1159.3,249.9,11,-.49,.47],[1154.42,283.4,22,-.68,.09]])
    for(let i=0;i<n;i++)items.push({x:x+i*dx,z:z+i*dz,k:2,s:.72+.052*Math.cos(1.8*i),
      c:[.81,1.02,.64],stretch:1.15,azimuth:i*1.79,lift:.03});
  return items;
}

export function funingCut(x,z){
  return x>=1161.96&&x<=1164&&z>=263&&z<=267.2||
    x>=1175.35&&x<=1206&&z>=205.7&&z<=215.45;
}

// The verge narrows into the existing raised sidewalk as 705 bends west.
// Stop the infill just inside the bend, below its higher surface.
const west=1163.92,east=1164.92,lip=.14;
export function funingLip(x,z){
  return x>=west&&x<=east&&z>=170&&z<=230?lip:0;
}

// Alternating rubber sections between the covers and the first parked car.
const humpX=1185.18,humpZ=208.8;
function rubber(x,z){
  return Math.max(0,Math.min(.04,(.2-Math.abs(x-humpX))*.4,(z-humpZ)*.125,(215.2-z)*.125));
}

export function funingLift(x,z){
  if(yardSurface(x,z))return .092;
  if(x<955||x>1206||z<164||z>282.55)return 0;
  if(funingCut(x,z))return .158+rubber(x,z);
  if(x>=1161.96&&x<=1164.85&&z>=184.1&&z<=192.68)return .251;
  if(x>=1162&&x<=1172&&z>=267.2&&z<=272.92)return .156;
  if(x>=1143.6&&x<=1163.62&&z>=255.8)return .084;
  if(x>=1087.6&&x<1143.6&&z>=256.72&&z<=266.22||
     x>=1080.45&&x<1095.5&&z>=266.22&&z<=276.07)return .08;
  if(x>=996&&x<=1080&&z>=225&&z<=243||
     x<=1095&&z<=225&&Math.hypot(Math.max(0,Math.abs(x-1025)-39.5),z-194.5)<30.3)return .075;
  return 0;
}

export function funingVerge({ground,box,cyl,sign,solid,buf,lin,patch}){
  // Recess the asphalt across the footway at the parking lane. Follow
  // the fall across the hill instead of perching a flat slab above it.
  function asphalt(x,z,X,Z,h){
    const b=buf('lane',x,z),rgb=lin('#c4c1bc'),nx=Math.ceil(X-x),nz=Math.ceil(Z-z);
    const point=(i,j)=>{
      const u=x+i*(X-x)/nx,v=z+j*(Z-z)/nz;
      return [u,ground(u,v)+h,v];
    };
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
      const p=[point(i,j),point(i,j+1),point(i+1,j+1),point(i+1,j)];
      b.quad(...p,[0,1,0],p.map(([u,,v])=>[u*.216,v*.216]),rgb);
    }
  }
  // Fill the gap beside the gate without bridging over the tiled landing.
  const B=buf('pave',west,170),face=lin('#dfd7cb'),side=lin('#ada699');
  for(const [a,b] of [[170,184.1],[192.68,230]]){
    const n=Math.ceil((b-a)/1.5);
    const row=z=>[west,east].map(x=>[x,ground(x,z)+lip,z]);
    let [l,r]=row(a);
    for(let i=1;i<=n;i++){
      const [L,R]=row(a+(b-a)*i/n);
      B.quad(l,L,R,r,[0,1,0],[l,L,R,r].map(([x,,z])=>[x*.45,z*.45]),face);
      B.quad(l,[west,l[1]-.21,l[2]],[west,L[1]-.21,L[2]],L,[-1,0,0],
        [[0,0],[0,.1],[.7,.1],[.7,0]],side);
      l=L;r=R;
    }
  }
  // Close the exposed ends of the raised landing at the two approaches.
  for(const [z,s] of [[184.1,-1],[192.68,1]]){
    const l=s>0?1161.96:1164.85,r=s>0?1164.85:1161.96;
    const y=ground(l,z)+.251,h=ground(r,z)+.251;
    buf('plain',l,z).quad([l,y-.31,z],[r,h-.31,z],[r,h,z],[l,y,z],
      [0,0,s],[[0,0],[1,0],[1,1],[0,1]],side);
  }
  patch(1161.96,184.1,1164.85,192.68,32,(g,w,d)=>{
    g.fillStyle='#9d8975';g.fillRect(0,0,w,d);
    for(let i=0;i<5;i++)for(let j=0;j<14;j++){
      g.fillStyle=['#c2ad93','#ceb99e','#cebea7'][(i*5+j*7)%3];
      g.fillRect(i*w/5+.016,j*d/14+.016,w/5-.03,d/14-.03);
    }
  },.251);
  asphalt(1175.35,205.7,1206,215.45,.158);
  asphalt(1162,267.2,1172,272.92,.156);
  // The original green cantilever reads 福宁路 / SERENITY ROAD.
  const x=1178.16,z=205.21,y=ground(x,z);
  cyl('metal',x,y-.09,z,.042,2.83,green,12);
  box('metal',x-.581,y+2.68,z,1.23,.064,.074,green);
  for(const u of [.19,1.06])box('metal',x-u,y+2.59,z,.024,.12,.032,iron);
  box('metal',x-.628,y+2.14,z,1.108,.45,.038,green);
  sign('',x-.628,y+2.365,z+.023,0,1.108,.45,{bg:'#17664e',streetPlate:true,glow:.2,draw(g,w,h){
    g.scale(w/312,h/128);
    g.strokeStyle='#e8fae9';g.lineWidth=3;g.strokeRect(2,2,308,124);
    g.fillStyle='#daeae1';g.fillRect(70,1,2,126);
    g.font='bold 51px "PingFang SC","Noto Sans SC",sans-serif';
    [...'福宁路'].forEach((t,i)=>g.fillText(t,117+74*i,43));
    g.font='bold 24px Georgia,serif';g.fillText('SERENITY ROAD',191,95,215);
    g.font='bold 58px Georgia,serif';g.fillText('◈',36,53);
  }});
  solid(x,z,.095,.095);
  const hx=1181.09,hz=205.44,hy=ground(hx,hz);
  for(const [d,r,h] of [[0,.144,.092],[.09,.094,.39],[.48,.137,.055],[.534,.11,.079],[.613,.042,.052]])
    cyl('metal',hx,hy+d,hz,r,h,'#ab2921',12);
  box('metal',hx,hy+.295,hz,.34,.13,.124,'#b82b25');
  solid(hx,hz,.31,.25);
  // Two lidded bins and the pale slab bench across from the hydrant.
  for(const [x,c] of [[1178.2,'#495258'],[1178.86,'#376493']]){
    const z=216.07,y=ground(x,z);
    box('plain',x,y,z,.53,.88,.55,c);
    box('plain',x,y+.88,z,.57,.08,.603,c);
    box('metal',x,y+.74,z-.277,.32,.082,.015,'#212625');
    solid(x,z,.56,.59);
  }
  const u=1181.02,v=215.86,H=ground(u,v)+.435;
  for(const X of [u-.68,u+.68])box('white',X,H-.65,v,.154,.65,.475,stone);
  box('white',u,H,v,2.02,.124,.536,'#e4e2da');
  solid(u,v,2.02,.536);
  // Follow the cross slope and share the existing metal batch.
  const trim=buf('metal',humpX,humpZ),uv=[[0,0],[0,1],[1,1],[1,0]];
  function panel(x,z,w,d,h,c,n=0){
    const p=(x,z)=>[x,ground(x,z)+.158+h+rubber(x,z),z];
    trim.quad(p(x,z),p(x,z+d),p(x+w,z+d),p(x+w,z),[n,Math.sqrt(1-n*n),0],uv,lin(c));
  }
  for(let i=0;i<20;i++){
    const z=humpZ+i*.32,c=i%2?'#dca94b':'#423f3b';
    panel(humpX-.2,z,.1,.32,.004,c,-.37);
    panel(humpX-.1,z,.2,.32,.004,c);
    panel(humpX+.1,z,.1,.32,.004,c,.37);
  }
  // Paired drain at the kerb below the plate.
  panel(1179.26,205.81,1.06,.52,.01,iron);
  for(const x of [1179.3,1179.81])for(let j=0;j<6;j++)
    panel(x,205.85+j*.075,.47,.048,.016,'#242627');
  // The lane falls 44 mm across each cover. Follow it with shallow
  // faces so the uphill rim doesn't sink and the downhill edge sits flat.
  for(const [x,z] of [[1182.7,208.15],[1184.05,208.25]]){
    for(const [r,h,c] of [[.312,.005,iron],[.28,.009,'#737573']]){
      const k=trim.nv,rgb=lin(c);
      for(let i=0;i<16;i++){
        const a=i*Math.PI/8,u=x+r*Math.cos(a),v=z-r*Math.sin(a);
        trim.v(u,ground(u,v)+.158+h,v,0,1,0,0,0,...rgb);
        if(i>1)trim.tri(k,k+i-1,k+i);
      }
    }
    for(let i=-3;i<=3;i++){
      const d=i*.065,l=Math.sqrt(.268**2-d*d);
      panel(x-l,z+d-.006,l*2,.012,.013,iron);
      panel(x+d-.006,z-l,.012,l*2,.016,iron);
    }
  }
  return funingItems();
}

// The two west end walls at the bend have small paired service windows.
// Restrict this relief to the two matching four-storey survey outlines.
export function funingEnd(t,i,B,normal,bottom,lin){
  const [[x,z],[X,Z]]=t.p;
  if(i!==0||!t.flat||t.floors!==4||x!==1182.6||
    !(z===180&&X===1182.6&&Z===190.6||z===194.3&&X===1182.7&&Z===204.9))return false;
  const uv=[[.15,.15],[.15,.15],[.15,.15],[.15,.15]];
  const p=(u,y,d)=>[x+(X-x)*u/(Z-z)-d,y,z+u];
  function face(a,b,h,H,d,c){
    B.quad(p(a,h,d),p(b,h,d),p(b,H,d),p(a,H,d),normal,uv,lin(c));
  }
  function lip(a,b,y,c){
    face(a,b,y-.078,y,.32,c);
    B.quad(p(a,y,0),p(a,y,.32),p(b,y,.32),p(b,y,0),[0,1,0],uv,lin(c));
    B.quad(p(a,y-.078,0),p(b,y-.078,0),p(b,y-.078,.32),p(a,y-.078,.32),
      [0,-1,0],uv,lin('#8f9189'));
  }
  face(0,Z-z,bottom,t.top,0,'#ecece3');
  for(let floor=0;floor<4;floor++){
    const y=t.lo+floor*3.13;
    face(0,Z-z,y+.22,y+.249,.009,'#999a91');
    for(const a of [2.17,4.51]){
      face(a,a+1.31,y+1.17,y+1.93,.027,'#747c78');
      face(a+.07,a+1.24,y+1.28,y+1.88,.04,'#2b3b3b');
      face(a+.52,a+.56,y+1.28,y+1.88,.06,'#515856');
      lip(a-.16,a+1.44,y+1.25,'#acaaa0');
      lip(a-.18,a+1.46,y+2.04,'#d8d6c9');
    }
  }
  return true;
}
